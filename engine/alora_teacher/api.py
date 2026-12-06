"""API do motor: tudo que a interface (JS) chama passa por App.dispatch(metodo, json_args) -> json."""
import json, os, random, time, math, datetime
from . import srs, sync, conj, __version__
from .store import Store, today, DEFAULTS
from .vocab import Bank, LANGS, LEVELS
from .exercises import Maker, grade
from .tutor import explain, mascot

DATA = os.path.join(os.path.dirname(__file__), "data")
def _load(n):
    with open(os.path.join(DATA, n), encoding="utf-8") as f: return json.load(f)
PUBLIC = {"init", "get_settings", "set_settings", "languages", "next_session", "answer", "finish_lesson", "dashboard", "report", "library", "search", "word",
          "grammar_list", "grammar_lesson", "grammar_exercises", "conjugate", "update_bank", "export_data", "import_data", "push_sync", "reset_data", "mascot", "about"}

class App:
    def __init__(self, data_dir, bank_dir, allow_local_urls=False):
        self.data_dir, self.allow_local = data_dir, allow_local_urls
        self.updates = os.path.join(data_dir, "banco_updates")
        self.store = Store(os.path.join(data_dir, "progresso.db"))
        self.bank = Bank(bank_dir, self.updates)
        self.bank_dir = bank_dir
        self.grammar, self.readings = _load("gramatica.json"), _load("leituras.json")
        self.pending, self.maker = {}, None
        self.maker = Maker(self.bank, self.pending)
        self.session = {"total": 0, "correct": 0}
    # ---- utilitários ----
    def _now(self): return time.time()
    def _s(self): return self.store.settings()
    def bank_version(self):
        for d in (self.updates, self.bank_dir):
            try: return json.load(open(os.path.join(d, "versao.json" if d == self.updates else "manifest.json")))["versao"]
            except (OSError, KeyError, ValueError): pass
        return 0
    # ---- configurações ----
    def init(self):
        s = self._s()
        return {"versao_motor": __version__, "configurado": s["configurado"], "settings": s, "idiomas": self.languages(), "niveis": LEVELS, "total_palavras": self.bank.total(), "versao_banco": self.bank_version()}
    def get_settings(self): return self._s()
    def set_settings(self, **kw):
        v = {}
        if "idioma" in kw and kw["idioma"] not in LANGS: raise ValueError("Idioma inválido.")
        if "nivel" in kw and kw["nivel"] not in LEVELS: raise ValueError("Nível inválido.")
        if "meta_diaria" in kw:
            m = int(kw["meta_diaria"])
            if not 1 <= m <= 200: raise ValueError("A meta deve estar entre 1 e 200.")
            kw["meta_diaria"] = m
        if "nome" in kw: kw["nome"] = str(kw["nome"]).strip()[:40]
        if "mascote_posicao" in kw and kw["mascote_posicao"] not in ("topo-esquerda", "topo-centro", "topo-direita"): raise ValueError("Posição inválida.")
        self.store.set(**kw); return self._s()
    def languages(self):
        return [{"codigo": c, "nome": n, "voz": voz, "contagem": self.bank.counts(c), "total": len(self.bank.words(c))} for c, (_, n, _, voz) in LANGS.items()]
    # ---- sessão de estudo ----
    def _status(self, wid):
        p = self.store.prog(wid)
        if not p: return "nova"
        return "dominada" if srs.mastered(p["step"]) else ("aprendendo" if srs.is_learning(p["step"]) else "revisão")
    def _kinds(self, step):
        if step <= 1: return ["mc_ida"]
        if step == 2: return ["mc_volta"]
        if step == 3: return ["lacuna", "ordenar", "construir", "erro"]
        if step == 4: return ["traducao", "audicao"] if self._s()["voz_ativa"] else ["traducao"]
        return ["traducao_pt", "traducao", "lacuna", "ordenar", "construir", "erro", "mc_ida", "mc_volta"] + (["audicao"] if self._s()["voz_ativa"] else [])
    def _exercise_for(self, w, lang, nivel, step, last):
        ks = self._kinds(step); random.shuffle(ks)
        if last in ks and len(ks) > 1: ks.remove(last); ks.append(last)
        for k in ks + ["mc_ida"]:
            ex = self.maker.make(w, lang, nivel, k)
            if ex: return ex
    def next_session(self, lang=None, nivel=None, n=5):
        s = self._s(); lang, nivel = lang or s["idioma"], nivel or s["nivel"]; n = max(1, min(int(n), 20))
        if lang not in LANGS or nivel not in LEVELS: raise ValueError("Idioma ou nível inválido.")
        now = self._now(); self.session = {"total": 0, "correct": 0}
        due = [r for r in self.store.c.execute("SELECT * FROM progress WHERE lang=? AND due<=? ORDER BY due", (lang, now)) if r["word_id"] in self.bank.by_id]
        new = [w for w in self.bank.words(lang, nivel) if not self.store.prog(w["id"])]; random.shuffle(new)
        gram = [l for l in self.grammar.get(lang, []) if l["nivel"] == nivel]; reads = [r for r in self.readings.get(lang, []) if r["nivel"] == nivel]
        if not due and not new and not gram and not reads:
            have = {l: c for l, c in self.bank.counts(lang).items() if c}
            return {"erro": "sem_conteudo", "mensagem": f"Ainda não há conteúdo de {LANGS[lang][1]} no nível {nivel} ({LEVELS[nivel]}). O app não vai substituir por conteúdo de outro nível. Níveis com conteúdo hoje: {', '.join(f'{k} ({v} palavras)' for k, v in have.items()) or 'nenhum'}."}
        items, used = [], 0
        for r in due[:max(1, math.ceil(n * 0.4))]:
            w = self.bank.by_id[r["word_id"]]; ex = self._exercise_for(w, lang, w["cefr"], r["step"], r["last_type"])
            if ex: items.append(ex); used += 1
        for w in new:
            if used >= n: break
            items.append(self.maker.teach(w, lang, nivel)); ex = self.maker.make(w, lang, nivel, "mc_ida")
            self.pending[ex["id"]]["from_new"] = True; items.append(ex); used += 1
        if used < n and gram:
            l = random.choice(gram); ex_items = l["exercicios"][:]; random.shuffle(ex_items)
            for it in ex_items[:max(1, n - used)]: items.append(self.maker.from_item(it, lang, nivel, "gramática: " + l["titulo"], "gramatica")); used += 1
        if used < n and reads:
            r = random.choice(reads)
            for q in r["perguntas"][:n - used]: items.append(self.maker.from_item(dict(q, texto=r["texto"]), lang, nivel, "leitura: " + r["titulo"], "leitura")); used += 1
        pool = [self.bank.by_id[r["word_id"]] for r in due] + [w for w in self.bank.words(lang, nivel) if self.store.prog(w["id"])]
        uniq = list({w["id"]: w for w in pool}.values())
        if len(uniq) >= 4 and used < n and random.random() < 0.5: items.append(self.maker.matching(random.sample(uniq, 4), lang, nivel)); used += 1
        return {"exercicios": items, "lang": lang, "nivel": nivel, "aviso": "Aula curta: conteúdo limitado ao banco disponível." if len(items) < n else ""}
    def answer(self, id, resposta=None):
        p = self.pending.pop(id, None)
        if not p: raise ValueError("Exercício expirado. Gere uma nova aula.")
        now = self._now(); lang, nivel = p["lang"], p["nivel"]
        if p["kind"] == "ensinar":
            w = p["word"]; self.store.put_prog(w["id"], lang, 1, now, 1, 0, 0, "ensinar")
            return {"ok": True}
        res = grade(p, resposta); self.session["total"] += 1; self.session["correct"] += 1 if res["correct"] else 0
        ws = p.get("words") or ([p["word"]] if p.get("word") else [])
        self.store.attempt(lang, nivel, p["kind"], res["correct"], p["topic"], ws[0]["id"] if ws else None)
        for w in ws:
            r = self.store.prog(w["id"]); step, seen, c, wr = (r["step"], r["seen"], r["correct"], r["wrong"]) if r else (0, 0, 0, 0)
            step, due = srs.after_answer(step, res["correct"], now)
            self.store.put_prog(w["id"], lang, step, due, seen + 1, c + (1 if res["correct"] else 0), wr + (0 if res["correct"] else 1), p["kind"])
        res["explicacao"] = explain(p, res)
        return res
    def finish_lesson(self, lang=None, nivel=None):
        s = self._s(); t = self.session
        if t["total"] == 0: return {"erro": "Nenhum exercício respondido nesta aula."}
        self.store.lesson(lang or s["idioma"], nivel or s["nivel"], t["total"], t["correct"])
        nota = round(10 * t["correct"] / t["total"], 1); self.session = {"total": 0, "correct": 0}
        return {"nota_aula": nota, "dashboard": self.dashboard()}
    # ---- painel e relatórios ----
    def dashboard(self, lang=None):
        s = self._s(); lang = lang or s["idioma"]; now = self._now(); d = today(); q = self.store.c.execute
        lessons = q("SELECT COUNT(*) FROM lessons WHERE day=?", (d,)).fetchone()[0]
        a = q("SELECT COUNT(*) t, COALESCE(SUM(correct),0) c FROM attempts WHERE day=?", (d,)).fetchone()
        due = q("SELECT COUNT(*) FROM progress WHERE lang=? AND due<=?", (lang, now)).fetchone()[0]
        days = {r[0] for r in q("SELECT DISTINCT day FROM lessons")}; streak, cur = 0, datetime.date.today()
        if cur.isoformat() not in days: cur -= datetime.timedelta(days=1)
        while cur.isoformat() in days: streak += 1; cur -= datetime.timedelta(days=1)
        per_lang = []
        for c, (_, nome, _, _) in LANGS.items():
            st = q("SELECT COUNT(*) n, COALESCE(SUM(step>=7),0) m, COALESCE(SUM(step<5),0) l FROM progress WHERE lang=?", (c,)).fetchone()
            at = q("SELECT COUNT(*) t, COALESCE(SUM(correct),0) c FROM attempts WHERE lang=?", (c,)).fetchone()
            per_lang.append({"codigo": c, "nome": nome, "palavras_vistas": st["n"], "dominadas": st["m"], "aprendendo": st["l"], "tentativas": at["t"], "acerto": round(at["c"] / at["t"], 3) if at["t"] else None})
        per_level = [{"nivel": r["level"], "tentativas": r["t"], "acerto": round(r["c"] / r["t"], 3)} for r in q("SELECT level, COUNT(*) t, SUM(correct) c FROM attempts WHERE lang=? GROUP BY level ORDER BY level", (lang,))]
        since = (datetime.date.today() - datetime.timedelta(days=30)).isoformat()
        weak = [{"assunto": r["topic"], "tentativas": r["t"], "acerto": round(r["c"] / r["t"], 2)} for r in q("SELECT topic, COUNT(*) t, SUM(correct) c FROM attempts WHERE lang=? AND day>=? GROUP BY topic HAVING t>=3 AND 1.0*c/t<0.6 ORDER BY 1.0*c/t", (lang, since))]
        return {"lessons_today": lessons, "goal": s["meta_diaria"], "score_today": round(10 * a["c"] / a["t"], 1) if a["t"] else None, "due": due, "streak": streak,
                "por_idioma": per_lang, "por_nivel": per_level, "revisar": weak}
    def report(self, dias=7):
        dias = max(1, min(int(dias), 365)); since = (datetime.date.today() - datetime.timedelta(days=dias - 1)).isoformat(); q = self.store.c.execute
        hist = [{"dia": r["day"], "tentativas": r["t"], "acertos": r["c"], "erros": r["t"] - r["c"], "nota": round(10 * r["c"] / r["t"], 1)} for r in q("SELECT day, COUNT(*) t, SUM(correct) c FROM attempts WHERE day>=? GROUP BY day ORDER BY day", (since,))]
        les = {r["day"]: r["n"] for r in q("SELECT day, COUNT(*) n FROM lessons WHERE day>=? GROUP BY day", (since,))}
        for h in hist: h["aulas"] = les.get(h["dia"], 0)
        evo = [{"idioma": r["lang"], "dia": r["day"], "acerto": round(r["c"] / r["t"], 3)} for r in q("SELECT lang, day, COUNT(*) t, SUM(correct) c FROM attempts WHERE day>=? GROUP BY lang, day ORDER BY lang, day", (since,))]
        errs = [{"assunto": r["topic"], "tipo": r["kind"], "idioma": r["lang"], "nivel": r["level"]} for r in q("SELECT * FROM attempts WHERE correct=0 ORDER BY id DESC LIMIT 20")]
        return {"historico": hist, "evolucao_por_idioma": evo, "ultimos_erros": errs, "dashboard": self.dashboard()}
    # ---- biblioteca, busca, gramática ----
    def library(self, lang=None, nivel=None, pagina=0, tamanho=50):
        lang = lang or self._s()["idioma"]; ws = self.bank.words(lang, nivel); tamanho = max(1, min(int(tamanho), 200)); pagina = max(0, int(pagina))
        page = ws[pagina * tamanho:(pagina + 1) * tamanho]
        return {"total": len(ws), "pagina": pagina, "palavras": [dict(self.bank.view(w, lang), estado=self._status(w["id"])) for w in page]}
    def search(self, lang=None, q=""): lang = lang or self._s()["idioma"]; return {"resultados": [self.bank.view(w, lang) for w in self.bank.search(lang, q)]}
    def word(self, id): 
        w = self.bank.by_id.get(int(id)); 
        if not w: raise ValueError("Palavra não encontrada.")
        return w
    def grammar_list(self, lang=None):
        lang = lang or self._s()["idioma"]; return {"licoes": [{"id": l["id"], "titulo": l["titulo"], "nivel": l["nivel"]} for l in self.grammar.get(lang, [])]}
    def _gl(self, lang, id):
        for l in self.grammar.get(lang, []):
            if l["id"] == id: return l
        raise ValueError("Lição não encontrada.")
    def grammar_lesson(self, lang, id): l = self._gl(lang, id); return {k: l[k] for k in ("id", "titulo", "nivel", "explicacao", "exemplos")}
    def grammar_exercises(self, lang, id):
        l = self._gl(lang, id); self.session = {"total": 0, "correct": 0}
        return {"exercicios": [self.maker.from_item(it, lang, l["nivel"], "gramática: " + l["titulo"], "gramatica") for it in l["exercicios"]]}
    def conjugate(self, lang, verbo): return conj.conjugate(lang, verbo)
    def mascot(self):
        s = self._s()
        if not s["mascote_ativa"]: return {"msg": None}
        return mascot(self.dashboard(), s["nome"])
    # ---- dados, atualização e sincronização ----
    def update_bank(self, url):
        r = sync.update_bank(url, self.updates, self.bank_version(), self.allow_local)
        if r["atualizado"]: self.bank.load()
        return r
    def export_data(self):
        q = self.store.c.execute
        return {"formato": "alora-teacher-backup", "versao": 1, "settings": self._s(), "progress": [dict(r) for r in q("SELECT * FROM progress")],
                "attempts": [dict(r) for r in q("SELECT ts,day,lang,level,kind,correct,topic,word_id FROM attempts")], "lessons": [dict(r) for r in q("SELECT ts,day,lang,level,total,correct FROM lessons")]}
    def import_data(self, dados):
        if not isinstance(dados, dict) or dados.get("formato") != "alora-teacher-backup": raise ValueError("Arquivo de backup inválido.")
        n = 0
        for p in dados.get("progress", []):
            cur = self.store.prog(p["word_id"])
            if not cur or p["seen"] > cur["seen"]:
                self.store.put_prog(p["word_id"], p["lang"], p["step"], p["due"], p["seen"], p["correct"], p["wrong"], p.get("last_type")); n += 1
        for a in dados.get("attempts", []):
            if not self.store.c.execute("SELECT 1 FROM attempts WHERE ts=? AND kind=? AND topic=?", (a["ts"], a["kind"], a["topic"])).fetchone():
                self.store.c.execute("INSERT INTO attempts(ts,day,lang,level,kind,correct,topic,word_id) VALUES(?,?,?,?,?,?,?,?)", (a["ts"], a["day"], a["lang"], a["level"], a["kind"], a["correct"], a["topic"], a["word_id"]))
        for l in dados.get("lessons", []):
            if not self.store.c.execute("SELECT 1 FROM lessons WHERE ts=?", (l["ts"],)).fetchone():
                self.store.c.execute("INSERT INTO lessons(ts,day,lang,level,total,correct) VALUES(?,?,?,?,?,?)", (l["ts"], l["day"], l["lang"], l["level"], l["total"], l["correct"]))
        if not self._s()["configurado"] and dados.get("settings"):
            self.store.set(**{k: v for k, v in dados["settings"].items() if k in DEFAULTS})
        return {"palavras_mescladas": n}
    def push_sync(self, url, token):
        if not self._s()["sync_consentido"]: raise ValueError("Sincronização não autorizada. Ative nas configurações.")
        if not token: raise ValueError("Informe o token (ele não é salvo).")
        return sync.push(url, self.export_data(), token, self.allow_local)
    def reset_data(self, confirmar=False):
        if confirmar is not True: raise ValueError("Confirmação necessária.")
        self.store.reset(); return {"ok": True}
    def about(self): return {"app": "AI Language Teacher", "organizacao": "ALORA STUDIO", "versao": __version__, "total_palavras": self.bank.total(),
                             "limitacao": "Motor educacional baseado em regras, não é IA generativa. Voz depende do mecanismo de voz do Android."}
    # ---- ponte ----
    def dispatch(self, method, args_json="{}"):
        try:
            if method not in PUBLIC: raise ValueError("Método desconhecido.")
            args = json.loads(args_json or "{}")
            if not isinstance(args, dict): raise ValueError("Argumentos inválidos.")
            return json.dumps(getattr(self, method)(**args), ensure_ascii=False)
        except (ValueError, TypeError, KeyError) as e: return json.dumps({"erro": str(e)}, ensure_ascii=False)

_app = None
def start(data_dir, bank_dir):
    global _app; _app = App(data_dir, bank_dir); return True
def dispatch(method, args_json="{}"):
    return _app.dispatch(method, args_json) if _app else json.dumps({"erro": "Motor não iniciado."})
