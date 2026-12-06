"""Geração e correção de exercícios. Respostas corretas ficam só no servidor (dict pendente)."""
import random, re, uuid
from .vocab import norm, strip_accents, LANGS

def _alts(w):
    out = {norm(w["palavra"])}
    for k in ("leitura", "romanizacao"):
        if w.get(k): out.add(norm(w[k]))
    return out
def _pt_alts(w): return {norm(x) for x in re.split(r"[;,]", re.sub(r"\(.*?\)", "", w["traducao"])) if x.strip()} | {norm(w["traducao"])}
def _distract(bank, lang, w, key, n=3):
    pool = [x for x in bank.words(lang) if x["id"] != w["id"] and x[key] != w[key]]
    same = [x for x in pool if x["classe"] == w["classe"]]
    random.shuffle(same); random.shuffle(pool)
    out, seen = [], {w[key]}
    for x in same + pool:
        if x[key] not in seen: out.append(x[key]); seen.add(x[key])
        if len(out) >= n: break
    return out
def _label(w, lang): return w["palavra"] + (f"  ({w['leitura']})" if w.get("leitura") and w["leitura"] != w["palavra"] else "")
def _tokens(ex): return ex.split()
def _blank(w, ex):
    m = re.search(r"(?<!\w)" + re.escape(w["palavra"]) + r"(?!\w)", ex, flags=re.I) if re.match(r"^[\w' ]+$", w["palavra"]) and not re.search(r"[\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7a3]", w["palavra"]) else \
        (re.search(re.escape(w["palavra"]), ex) if w["palavra"] in ex and len(w["palavra"]) < len(ex) else None)
    return (ex[:m.start()] + "___" + ex[m.end():], m.group(0)) if m else None

class Maker:
    def __init__(self, bank, pending):
        self.bank, self.pending = bank, pending
    def _reg(self, ex, ans): ex["id"] = uuid.uuid4().hex; self.pending[ex["id"]] = ans; self._trim(); return ex
    def _trim(self):
        while len(self.pending) > 500: self.pending.pop(next(iter(self.pending)))
    def teach(self, w, lang, nivel):
        ex = {"tipo": "ensinar", "lang": lang, "nivel": nivel, "palavra": self.bank.view(w, lang), "speak": w["palavra"], "voz": LANGS[lang][3]}
        return self._reg(ex, {"kind": "ensinar", "word": w, "lang": lang, "nivel": nivel, "topic": w["categoria"]})
    def make(self, w, lang, nivel, kind):
        v = self.bank.view(w, lang); base = {"lang": lang, "nivel": nivel, "word_id": w["id"]}
        meta = lambda **k: dict({"word": w, "lang": lang, "nivel": nivel, "topic": w["categoria"], "kind": kind}, **k)
        if kind == "mc_ida":      # palavra → tradução
            opts = [w["traducao"]] + _distract(self.bank, lang, w, "traducao"); random.shuffle(opts)
            ex = dict(base, tipo="mc", pergunta=f"O que significa “{_label(v, lang)}”?", opcoes=opts, speak=w["palavra"], voz=LANGS[lang][3])
            return self._reg(ex, meta(type="mc", correct=w["traducao"]))
        if kind == "mc_volta":    # tradução → palavra
            opts = [w["palavra"]] + _distract(self.bank, lang, w, "palavra"); random.shuffle(opts)
            ex = dict(base, tipo="mc", pergunta=f"Como se diz “{w['traducao']}”?", opcoes=opts)
            return self._reg(ex, meta(type="mc", correct=w["palavra"]))
        if kind == "traducao":
            ex = dict(base, tipo="traducao", pergunta=f"Escreva em {LANGS[lang][1]}: “{w['traducao']}”", dica=("Pode digitar a romanização." if w.get("romanizacao") else ""))
            return self._reg(ex, meta(type="text", accepted=_alts(w), show=w["palavra"]))
        if kind == "traducao_pt":
            ex = dict(base, tipo="traducao", pergunta=f"Traduza para o português: “{_label(v, lang)}”", speak=w["palavra"], voz=LANGS[lang][3])
            return self._reg(ex, meta(type="text", accepted=_pt_alts(w), show=w["traducao"]))
        if kind == "lacuna":
            b = _blank(w, w["exemplo"])
            if not b: return None
            ex = dict(base, tipo="lacuna", pergunta="Complete a lacuna:", frase=b[0], dica=w["exemplo_traducao"])
            return self._reg(ex, meta(type="text", accepted={norm(b[1])}, show=b[1], full=w["exemplo"]))
        if kind in ("ordenar", "construir"):
            tk = _tokens(w["exemplo"])
            if len(tk) < 3 or lang == "ja": return None
            sh = tk[:]; 
            for _ in range(10):
                random.shuffle(sh)
                if sh != tk: break
            ex = dict(base, tipo="ordenar", pergunta=("Monte a frase: " + w["exemplo_traducao"]) if kind == "construir" else "Coloque as palavras em ordem:", tokens=sh)
            return self._reg(ex, meta(type="order", expected=tk, show=w["exemplo"], full=w["exemplo_traducao"]))
        if kind == "erro":
            tk = _tokens(w["exemplo"])
            if len(tk) < 3 or lang == "ja": return None
            i = random.randrange(len(tk) - 1); bad = tk[:]; bad[i], bad[i+1] = bad[i+1], bad[i]
            if bad == tk: return None
            opts = [w["exemplo"], " ".join(bad)]; random.shuffle(opts)
            ex = dict(base, tipo="mc", pergunta="Qual frase está correta?", opcoes=opts)
            return self._reg(ex, meta(type="mc", correct=w["exemplo"], full=w["exemplo_traducao"], note="A outra frase tem duas palavras trocadas de lugar."))
        if kind == "audicao":
            ex = dict(base, tipo="audicao", pergunta="Ouça e escreva o que ouviu.", speak=w["palavra"], voz=LANGS[lang][3])
            return self._reg(ex, meta(type="text", accepted=_alts(w), show=w["palavra"]))
        return None
    def matching(self, ws, lang, nivel):
        left = [w["palavra"] for w in ws]; right = [w["traducao"] for w in ws]; sh = right[:]; random.shuffle(sh)
        ex = {"tipo": "correspondencia", "lang": lang, "nivel": nivel, "pergunta": "Relacione cada palavra à tradução.", "esquerda": left, "direita": sh}
        return self._reg(ex, {"kind": "correspondencia", "type": "match", "lang": lang, "nivel": nivel, "topic": ws[0]["categoria"], "words": ws, "pairs": dict(zip(left, right))})
    def from_item(self, item, lang, nivel, topic, kind):
        """Exercício de gramática ou leitura (mc/fill) vindo dos dados."""
        if item["tipo"] == "mc":
            opts = item["opcoes"][:]; random.shuffle(opts)
            ex = {"tipo": "mc", "lang": lang, "nivel": nivel, "pergunta": item["pergunta"], "opcoes": opts}
            if item.get("texto"): ex["texto"] = item["texto"]
            return self._reg(ex, {"kind": kind, "type": "mc", "correct": item["correta"], "lang": lang, "nivel": nivel, "topic": topic, "note": item["explicacao"]})
        ex = {"tipo": "lacuna", "lang": lang, "nivel": nivel, "pergunta": item["pergunta"], "frase": ""}
        return self._reg(ex, {"kind": kind, "type": "text", "accepted": {norm(a) for a in item["respostas"]}, "show": item["respostas"][0], "lang": lang, "nivel": nivel, "topic": topic, "note": item["explicacao"]})

def grade(p, resposta):
    """Retorna dict(correct, almost, esperado, explicacao). Não depende do cliente para o gabarito."""
    t = p.get("type"); ok = False; almost = False; exp = ""
    if t == "mc": ok = resposta == p["correct"]; exp = p["correct"]
    elif t == "text":
        r = norm(str(resposta)); ok = r in p["accepted"]; exp = p["show"]
        if not ok and r and strip_accents(r) in {strip_accents(a) for a in p["accepted"]}: almost = True
    elif t == "order": ok = [str(x).casefold() for x in resposta] == [x.casefold() for x in p["expected"]]; exp = p["show"]
    elif t == "match":
        pairs = resposta if isinstance(resposta, dict) else {}; ok = pairs == p["pairs"]; exp = "; ".join(f"{a} = {b}" for a, b in p["pairs"].items())
    return {"correct": ok, "almost": almost, "esperado": exp}
