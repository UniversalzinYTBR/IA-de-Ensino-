"""Carrega o banco de vocabulário (banco/<idioma>/lista_NN.json). Atualizações baixadas sobrepõem arquivos de mesmo nome."""
import json, os, re, unicodedata

LANGS = {  # código do app -> (pasta, nome, filtro de variante, código de voz BCP-47)
    "en-US": ("ingles", "Inglês americano", "us", "en-US"), "en-GB": ("ingles", "Inglês britânico", "uk", "en-GB"),
    "es": ("espanhol", "Espanhol", None, "es-ES"), "it": ("italiano", "Italiano", None, "it-IT"),
    "ja": ("japones", "Japonês", None, "ja-JP"), "ko": ("coreano", "Coreano", None, "ko-KR")}
LEVELS = {"A1": "Iniciante", "A2": "Básico", "B1": "Intermediário", "B2": "Intermediário avançado", "C1": "Avançado", "C2": "Proficiência"}

def norm(s):
    s = unicodedata.normalize("NFKC", s).casefold().strip()
    return re.sub(r"[^\w\s]", "", s, flags=re.UNICODE).strip()
def strip_accents(s): return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")

class Bank:
    def __init__(self, *dirs):
        self.dirs, self.by_folder, self.by_id = [d for d in dirs if d], {}, {}
        self.load()
    def load(self):
        files = {}
        for d in self.dirs:                      # diretórios posteriores sobrepõem os anteriores
            if not os.path.isdir(d): continue
            for pasta in sorted(os.listdir(d)):
                p = os.path.join(d, pasta)
                if os.path.isdir(p):
                    for f in sorted(os.listdir(p)):
                        if f.startswith("lista_") and f.endswith(".json"): files[(pasta, f)] = os.path.join(p, f)
        self.by_folder, self.by_id = {}, {}
        for (pasta, f), path in sorted(files.items()):
            with open(path, encoding="utf-8") as fh: data = json.load(fh)
            for w in data["palavras"]:
                if w["id"] in self.by_id: raise ValueError(f"ID duplicado {w['id']} em {path}")
                self.by_id[w["id"]] = w; self.by_folder.setdefault(pasta, []).append(w)
    def words(self, lang, level=None):
        pasta, _, var, _ = LANGS[lang]
        out = [w for w in self.by_folder.get(pasta, []) if var is None or w.get("variante", "both") in ("both", var)]
        return [w for w in out if level is None or w["cefr"] == level]
    def counts(self, lang): 
        c = {l: 0 for l in LEVELS}
        for w in self.words(lang): c[w["cefr"]] += 1
        return c
    def search(self, lang, q, limit=30):
        q = norm(q)
        if not q: return []
        res = []
        for w in self.words(lang):
            hay = [norm(w["palavra"]), norm(w["traducao"]), norm(w.get("romanizacao", "")), norm(w.get("leitura", ""))]
            if any(q in h for h in hay if h) or q == str(w["id"]) or q == norm(w["numero"]): res.append(w)
            if len(res) >= limit: break
        return res
    def total(self): return len(self.by_id)
    def view(self, w, lang):
        """Registro como o aluno vê (aplica IPA da variante)."""
        v = dict(w); var = LANGS[lang][2]
        if var == "uk" and w.get("variante") == "both" and w.get("ipa_uk"): v["ipa"] = w["ipa_uk"]
        v.pop("ipa_uk", None); return v
