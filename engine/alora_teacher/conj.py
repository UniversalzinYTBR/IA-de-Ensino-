"""Conjugação por regras reais (verbos regulares + tabelas de irregulares conhecidas). Retorna erro claro quando não sabe."""
ES = {"ar": ["o", "as", "a", "amos", "áis", "an"], "er": ["o", "es", "e", "emos", "éis", "en"], "ir": ["o", "es", "e", "imos", "ís", "en"]}
ES_P = ["yo", "tú", "él/ella/usted", "nosotros", "vosotros", "ellos/ellas/ustedes"]
ES_IRR = {"ser": ["soy", "eres", "es", "somos", "sois", "son"], "estar": ["estoy", "estás", "está", "estamos", "estáis", "están"],
          "ir": ["voy", "vas", "va", "vamos", "vais", "van"], "tener": ["tengo", "tienes", "tiene", "tenemos", "tenéis", "tienen"]}
IT = {"are": ["o", "i", "a", "iamo", "ate", "ano"], "ere": ["o", "i", "e", "iamo", "ete", "ono"], "ire": ["o", "i", "e", "iamo", "ite", "ono"]}
IT_P = ["io", "tu", "lui/lei", "noi", "voi", "loro"]
IT_IRR = {"essere": ["sono", "sei", "è", "siamo", "siete", "sono"], "avere": ["ho", "hai", "ha", "abbiamo", "avete", "hanno"],
          "andare": ["vado", "vai", "va", "andiamo", "andate", "vanno"]}
EN_P = ["I", "you", "he/she/it", "we", "you (pl.)", "they"]
EN_IRR_PAST = {"be": "was/were", "go": "went", "have": "had", "eat": "ate", "drink": "drank", "see": "saw", "do": "did", "say": "said", "make": "made",
               "take": "took", "come": "came", "get": "got", "give": "gave", "know": "knew", "think": "thought", "write": "wrote", "read": "read", "buy": "bought", "speak": "spoke"}
ICHIDAN = {"食べる", "見る", "寝る", "起きる", "着る"}
GODAN = {"う": "い", "く": "き", "ぐ": "ぎ", "す": "し", "つ": "ち", "ぬ": "に", "ぶ": "び", "む": "み", "る": "り"}
GODAN_NAI = {"う": "わ", "く": "か", "ぐ": "が", "す": "さ", "つ": "た", "ぬ": "な", "ぶ": "ば", "む": "ま", "る": "ら"}

def _es(v):
    v = v.lower()
    if v in ES_IRR: return {"tempo": "presente do indicativo", "formas": dict(zip(ES_P, ES_IRR[v])), "irregular": True}
    if v[-2:] not in ("ar", "er", "ir") or len(v) < 3: return {"erro": "Não é um infinitivo regular em -ar/-er/-ir."}
    return {"tempo": "presente do indicativo", "formas": {p: v[:-2] + e for p, e in zip(ES_P, ES[v[-2:]])}, "aviso": "Regra regular; verbos com mudança de radical (ex.: poder → puedo) não são cobertos."}
def _it(v):
    v = v.lower()
    if v in IT_IRR: return {"tempo": "presente do indicativo", "formas": dict(zip(IT_P, IT_IRR[v])), "irregular": True}
    if v[-3:] not in IT or len(v) < 4: return {"erro": "Não é um infinitivo regular em -are/-ere/-ire."}
    st = v[:-3]; f = list(IT[v[-3:]])
    return {"tempo": "presente do indicativo", "formas": {p: st + (e[1:] if st.endswith("i") and e.startswith("i") else e) for p, e in zip(IT_P, f)}, "aviso": "Regra regular de -are/-ere/-ire; verbos em -ire com -isc- e irregulares não são cobertos."}
def _en(v):
    v = v.lower()
    if v == "be": return {"tempo": "present simple", "formas": {"I": "am", "you": "are", "he/she/it": "is", "we": "are", "you (pl.)": "are", "they": "are"}, "passado": "was/were", "irregular": True}
    if v == "have": third = "has"
    elif v.endswith(("s", "sh", "ch", "x", "z", "o")): third = v + "es"
    elif v.endswith("y") and v[-2:-1] not in "aeiou": third = v[:-1] + "ies"
    else: third = v + "s"
    past = EN_IRR_PAST.get(v) or (v + "d" if v.endswith("e") else v[:-1] + "ied" if v.endswith("y") and v[-2:-1] not in "aeiou" else v + "ed")
    return {"tempo": "present simple", "formas": {p: (third if p == "he/she/it" else v) for p in EN_P}, "passado": past, "irregular": v in EN_IRR_PAST,
            "aviso": "Regras gerais; consoante dobrada (stop → stopped) não é coberta." if v not in EN_IRR_PAST else ""}
def _ja(v):
    if v in ("する", "来る"): return {"erro": "Verbo irregular não coberto."}
    if v in ICHIDAN: st = v[:-1]; masu, nai = st + "ます", st + "ない"
    elif v and v[-1] in GODAN:
        st, k = v[:-1], v[-1]
        k = v[-1]; masu, nai = st + GODAN[k] + "ます", st + GODAN_NAI[k] + "ない"
    else: return {"erro": "Não é uma forma de dicionário reconhecida."}
    return {"tempo": "formas básicas", "formas": {"dicionário": v, "educada (ます)": masu, "negativa (ない)": nai}, "aviso": "Kanji sem furigana: a leitura não é gerada. Verbos terminados em る são tratados como godan, salvo a lista interna de ichidan."}
def _hangul(ch):
    c = ord(ch) - 0xAC00
    if not 0 <= c < 11172: return None
    return c // 588, (c % 588) // 28, c % 28
def _mk(l, v, t): return chr(0xAC00 + l * 588 + v * 28 + t)
V = {"ㅏ": 0, "ㅐ": 1, "ㅓ": 4, "ㅔ": 5, "ㅗ": 8, "ㅜ": 13, "ㅡ": 18, "ㅣ": 20}; VN = {v: k for k, v in V.items()}
def _ko(v):
    if not v.endswith("다") or len(v) < 2: return {"erro": "Use a forma de dicionário terminada em 다."}
    st = v[:-1]
    if st == "하": return {"tempo": "informal educado (해요체)", "formas": {"해요체": "해요"}}
    l, vo, t = _hangul(st[-1]) or (None, None, None)
    if l is None: return {"erro": "Radical não reconhecido."}
    if t != 0: yo = st + ("아요" if vo in (0, 8) else "어요")
    elif vo == 18:                                   # ㅡ irregular
        prev = _hangul(st[-2]) if len(st) > 1 else None
        nv = 0 if prev and prev[1] in (0, 8) else 4
        yo = st[:-1] + _mk(l, nv, 0) + "요"
    elif vo in (0, 4, 1, 5): yo = st + "요"
    elif vo == 8: yo = st[:-1] + _mk(l, 9, 0) + "요"      # ㅗ → ㅘ
    elif vo == 13: yo = st[:-1] + _mk(l, 14, 0) + "요"    # ㅜ → ㅝ
    elif vo == 20: yo = st[:-1] + _mk(l, 6, 0) + "요"     # ㅣ → ㅕ
    else: return {"erro": "Padrão vocálico não coberto."}
    return {"tempo": "informal educado (해요체)", "formas": {"해요체": yo, "합쇼체 (formal)": (st + "습니다") if t != 0 else (st[:-1] + _mk(l, vo, 17) + "니다")}}
def conjugate(lang, verb):
    verb = (verb or "").strip()
    f = {"en-US": _en, "en-GB": _en, "es": _es, "it": _it, "ja": _ja, "ko": _ko}.get(lang)
    return f(verb) if f and verb else {"erro": "Informe um verbo."}
