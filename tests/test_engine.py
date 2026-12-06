import os, sys, json, tempfile, unittest, threading, hashlib, shutil, http.server, time, glob
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "engine"))
from alora_teacher.api import App
from alora_teacher import srs, conj
from alora_teacher.vocab import LANGS, LEVELS
BANCO = os.path.join(ROOT, "banco")

def mk(): return App(tempfile.mkdtemp(), BANCO, allow_local_urls=True)
def call(app, m, **kw):
    r = json.loads(app.dispatch(m, json.dumps(kw))); return r

def solve(app, ex):
    """Responde corretamente lendo o gabarito do servidor (só em teste)."""
    p = app.pending[ex["id"]]; t = p.get("type")
    if t == "mc": return p["correct"]
    if t == "text": return p["show"]
    if t == "order": return p["expected"]
    if t == "match": return p["pairs"]
    return "ok"

class Banco(unittest.TestCase):
    def test_integridade(self):
        ids, per = [], {}
        for f in sorted(glob.glob(os.path.join(BANCO, "*", "lista_*.json"))):
            d = json.load(open(f, encoding="utf-8")); self.assertTrue(d["palavras"], f)
            for w in d["palavras"]:
                for k in ("id", "numero", "palavra", "traducao", "classe", "cefr", "exemplo", "exemplo_traducao", "categoria", "revisado"): self.assertIn(k, w)
                self.assertIn(w["cefr"], LEVELS); ids.append(w["id"]); per.setdefault(d["idioma"], []).append(w["id"])
        self.assertEqual(len(ids), len(set(ids)))
        for lang, l in per.items(): self.assertEqual(l, list(range(l[0], l[0] + len(l))), f"IDs não sequenciais em {lang}")
    def test_manifest_sha(self):
        m = json.load(open(os.path.join(BANCO, "manifest.json")))
        for pasta, info in m["idiomas"].items():
            for a in info["arquivos"]: self.assertEqual(hashlib.sha256(open(os.path.join(BANCO, a["arquivo"]), "rb").read()).hexdigest(), a["sha256"])
    def test_sem_mistura_de_idiomas(self):
        app = mk()
        for c in LANGS:
            for w in app.bank.words(c): self.assertTrue(w["id"] // 100000 == {"ingles": 1, "espanhol": 2, "italiano": 3, "japones": 4, "coreano": 5}[LANGS[c][0]])
    def test_variantes_ingles(self):
        app = mk(); us = {w["palavra"] for w in app.bank.words("en-US")}; uk = {w["palavra"] for w in app.bank.words("en-GB")}
        self.assertIn("apartment", us); self.assertNotIn("flat", us); self.assertIn("flat", uk); self.assertNotIn("apartment", uk)
        self.assertIn("water", us & uk)
        self.assertEqual(app.bank.view(app.bank.search("en-GB", "water")[0], "en-GB")["ipa"], "ˈwɔːtə")

class Motor(unittest.TestCase):
    def test_inicializacao_e_config(self):
        app = mk(); i = call(app, "init"); self.assertFalse(i["configurado"]); self.assertEqual(i["settings"]["meta_diaria"], 25)
        self.assertEqual(len(i["idiomas"]), 6); self.assertEqual(list(i["niveis"]), ["A1", "A2", "B1", "B2", "C1", "C2"])
        s = call(app, "set_settings", idioma="ja", nivel="A2", meta_diaria=30, nome="Fredy", configurado=True)
        self.assertEqual((s["idioma"], s["nivel"], s["meta_diaria"]), ("ja", "A2", 30))
        for bad in ({"idioma": "xx"}, {"nivel": "Z9"}, {"meta_diaria": 0}, {"mascote_posicao": "baixo"}): self.assertIn("erro", call(app, "set_settings", **bad))
        self.assertIn("erro", call(app, "metodo_inexistente"))
    def test_seis_idiomas_seis_niveis_sem_fallback(self):
        app = mk()
        for lang in LANGS:
            for nv in LEVELS:
                r = call(app, "next_session", lang=lang, nivel=nv)
                have = app.bank.counts(lang)[nv] > 0 or any(l["nivel"] == nv for l in app.grammar.get(lang, [])) or any(x["nivel"] == nv for x in app.readings.get(lang, []))
                if have:
                    self.assertIn("exercicios", r, (lang, nv))
                    for ex in r["exercicios"]:
                        if ex["tipo"] == "ensinar": self.assertEqual(ex["palavra"]["cefr"], nv)
                else: self.assertEqual(r["erro"], "sem_conteudo", (lang, nv))
        self.assertEqual(call(app, "next_session", lang="es", nivel="C1")["erro"], "sem_conteudo")  # C1 nunca recebe A1
    def test_busca_e_biblioteca(self):
        app = mk(); self.assertTrue(call(app, "search", lang="es", q="agua")["resultados"])
        self.assertTrue(call(app, "search", lang="ja", q="mizu")["resultados"]); self.assertEqual(call(app, "search", lang="it", q="zzzz")["resultados"], [])
        lib = call(app, "library", lang="ko", nivel="A1"); self.assertEqual(lib["total"], 30); self.assertEqual(lib["palavras"][0]["estado"], "nova")
    def test_correcao_nota_historico(self):
        app = mk(); call(app, "set_settings", idioma="es", nivel="A1"); r = call(app, "next_session", lang="es", nivel="A1", n=4)
        errados = 0
        for ex in r["exercicios"]:
            if ex["tipo"] == "ensinar": call(app, "answer", id=ex["id"], resposta="ok"); continue
            if errados < 1: res = call(app, "answer", id=ex["id"], resposta="__errada__"); self.assertFalse(res["correct"]); self.assertIn("Resposta correta", res["explicacao"]); errados += 1
            else: self.assertTrue(call(app, "answer", id=ex["id"], resposta=None if False else solve(app, ex))["correct"])
        f = call(app, "finish_lesson", lang="es", nivel="A1"); self.assertEqual(f["nota_aula"], 7.5)  # 3 de 4
        d = f["dashboard"]; self.assertEqual(d["lessons_today"], 1); self.assertEqual(d["score_today"], 7.5); self.assertEqual(d["streak"], 1)
        self.assertEqual(call(app, "report", dias=7)["historico"][0]["erros"], 1)
        self.assertIn("erro", call(app, "answer", id="inexistente", resposta="x"))
    def test_resposta_nao_vem_do_cliente(self):
        app = mk(); r = call(app, "next_session", lang="it", nivel="A1")
        for ex in r["exercicios"]:
            s = json.dumps(ex, ensure_ascii=False); self.assertNotIn("correct", ex); self.assertNotIn("accepted", ex)
    def test_srs_cinco_exposicoes(self):
        st = 0; n = 1  # 1 = cartão de apresentação
        st = 1
        while srs.is_learning(st): st, _ = srs.after_answer(st, True); n += 1
        self.assertEqual(n, 5)
        st2, due = srs.after_answer(4, False, now=100); self.assertEqual((st2, due), (2, 160))
        d = [srs.STEPS[i] for i in range(len(srs.STEPS))]; self.assertEqual(d, sorted(d))
    def test_srs_integrado_e_variedade(self):
        app = mk(); w = app.bank.words("es", "A1")[0]; app.store.put_prog(w["id"], "es", 5, time.time() - 10, 5, 4, 1, "mc_ida")
        tipos = set()
        for _ in range(25):
            ex = app._exercise_for(w, "es", "A1", 5, "mc_ida"); tipos.add(ex["tipo"])
        self.assertGreater(len(tipos), 2)
    def test_gramatica_conjugacao(self):
        app = mk(); l = call(app, "grammar_list", lang="es")["licoes"]; self.assertGreaterEqual(len(l), 5)
        self.assertIn("ser", call(app, "grammar_lesson", lang="es", id="es-serestar")["explicacao"].lower())
        ye = call(app, "grammar_exercises", lang="es", id="es-ye")["exercicios"]; self.assertEqual(len(ye), 2)
        for ex in ye: self.assertTrue(call(app, "answer", id=ex["id"], resposta=solve(app, ex))["correct"])
        self.assertEqual(call(app, "conjugate", lang="es", verbo="hablar")["formas"]["nosotros"], "hablamos")
        self.assertEqual(call(app, "conjugate", lang="it", verbo="mangiare")["formas"]["tu"], "mangi")
        self.assertEqual(call(app, "conjugate", lang="en-US", verbo="go")["passado"], "went")
        self.assertEqual(call(app, "conjugate", lang="ko", verbo="마시다")["formas"]["해요체"], "마셔요")
        self.assertIn("erro", call(app, "conjugate", lang="es", verbo="xyz"))
    def test_salvamento_offline(self):
        d = tempfile.mkdtemp(); a = App(d, BANCO); call(a, "set_settings", nome="Fredy", idioma="ko", configurado=True)
        r = call(a, "next_session", lang="ko", nivel="A1", n=2)
        for ex in r["exercicios"]: call(a, "answer", id=ex["id"], resposta=solve(a, ex))
        call(a, "finish_lesson", lang="ko", nivel="A1"); a.store.close()
        b = App(d, BANCO); self.assertEqual(call(b, "get_settings")["nome"], "Fredy"); self.assertEqual(call(b, "dashboard")["lessons_today"], 1)
        self.assertGreater(len(b.store.c.execute("SELECT * FROM progress").fetchall()), 0)
    def test_backup_export_import_reset(self):
        a = mk(); r = call(a, "next_session", lang="it", nivel="A1", n=2)
        for ex in r["exercicios"]: call(a, "answer", id=ex["id"], resposta=solve(a, ex))
        call(a, "finish_lesson", lang="it", nivel="A1"); dump = call(a, "export_data"); b = mk(); self.assertGreater(call(b, "import_data", dados=dump)["palavras_mescladas"], 0)
        self.assertEqual(call(b, "dashboard")["lessons_today"], 1); self.assertIn("erro", call(b, "import_data", dados={"x": 1}))
        self.assertIn("erro", call(b, "reset_data")); call(b, "reset_data", confirmar=True); self.assertEqual(call(b, "dashboard")["lessons_today"], 0)
    def test_mascote(self):
        a = mk(); self.assertEqual(call(a, "mascot")["tipo"], "incentivo"); call(a, "set_settings", mascote_ativa=False); self.assertIsNone(call(a, "mascot")["msg"])

class Atualizacao(unittest.TestCase):
    def _serve(self, root):
        h = lambda *a, **k: http.server.SimpleHTTPRequestHandler(*a, directory=root, **k)
        srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), h); threading.Thread(target=srv.serve_forever, daemon=True).start(); return srv
    def test_atualizar_banco(self):
        srcdir = tempfile.mkdtemp(); shutil.copytree(BANCO, os.path.join(srcdir, "b")); b = os.path.join(srcdir, "b")
        f = os.path.join(b, "italiano", "lista_01.json"); d = json.load(open(f, encoding="utf-8")); n0 = len(d["palavras"])
        d["palavras"].append(dict(d["palavras"][0], id=d["palavras"][-1]["id"] + 1, numero="IT-9999", palavra="giorno", traducao="dia", ipa="ˈdʒorno", exemplo="Che bel giorno!", exemplo_traducao="Que belo dia!"))
        txt = json.dumps(d, ensure_ascii=False, indent=1); open(f, "w", encoding="utf-8").write(txt)
        m = json.load(open(os.path.join(b, "manifest.json"))); m["versao"] = 2
        m["idiomas"]["italiano"]["arquivos"][0]["sha256"] = hashlib.sha256(txt.encode()).hexdigest(); open(os.path.join(b, "manifest.json"), "w").write(json.dumps(m))
        srv = self._serve(b); url = f"http://127.0.0.1:{srv.server_address[1]}/manifest.json"
        try:
            app = mk(); self.assertEqual(len(app.bank.words("it")), n0)
            r = call(app, "update_bank", url=url); self.assertTrue(r["atualizado"]); self.assertEqual(len(app.bank.words("it")), n0 + 1); self.assertEqual(app.bank_version(), 2)
            self.assertFalse(call(app, "update_bank", url=url)["atualizado"])
            m["idiomas"]["italiano"]["arquivos"][0]["sha256"] = "0" * 64; m["versao"] = 3; open(os.path.join(b, "manifest.json"), "w").write(json.dumps(m))
            self.assertIn("SHA-256", call(app, "update_bank", url=url)["erro"]); self.assertEqual(len(app.bank.words("it")), n0 + 1)  # nada muda se a verificação falha
        finally: srv.shutdown()
        self.assertIn("HTTPS", call(App(tempfile.mkdtemp(), BANCO), "update_bank", url="http://example.com/m.json")["erro"])
    def test_sincronizacao(self):
        got = {}
        class H(http.server.BaseHTTPRequestHandler):
            def do_POST(s):
                got["auth"] = s.headers["Authorization"]; got["body"] = json.loads(s.rfile.read(int(s.headers["Content-Length"]))); s.send_response(200); s.end_headers()
            def log_message(*a): pass
        srv = http.server.HTTPServer(("127.0.0.1", 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start(); url = f"http://127.0.0.1:{srv.server_address[1]}/sync"
        try:
            a = mk(); self.assertIn("não autorizada", call(a, "push_sync", url=url, token="t")["erro"])
            call(a, "set_settings", sync_consentido=True); self.assertIn("token", call(a, "push_sync", url=url, token="")["erro"])
            self.assertEqual(call(a, "push_sync", url=url, token="segredo")["status"], 200)
            self.assertEqual(got["auth"], "Bearer segredo"); self.assertEqual(got["body"]["formato"], "alora-teacher-backup")
            self.assertNotIn("segredo", open(os.path.join(a.data_dir, "progresso.db"), "rb").read().decode("latin1"))  # token não é gravado
        finally: srv.shutdown()
if __name__ == "__main__": unittest.main(verbosity=2)
