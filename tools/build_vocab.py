#!/usr/bin/env python3
"""Converte tools/fontes/<idioma>.psv em banco/<idioma>/lista_NN.json (lotes de 500) com IDs sequenciais e valida tudo.
Uso: python tools/build_vocab.py   (falha se houver duplicata, campo faltando ou CEFR inválido)."""
import json, os, sys, hashlib
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LANGS = {  # pasta: (código, base do ID global, idioma exibido)
    "ingles": ("EN", 100000, "Inglês"), "espanhol": ("ES", 200000, "Espanhol"), "italiano": ("IT", 300000, "Italiano"),
    "japones": ("JA", 400000, "Japonês"), "coreano": ("KO", 500000, "Coreano"), "mandarim": ("ZH", 600000, "Mandarim")}
CEFR = {"A1", "A2", "B1", "B2", "C1", "C2"}; BATCH = 500
def build():
    manifest = {"versao": 1, "idiomas": {}}
    for pasta, (cod, base, nome) in LANGS.items():
        src = os.path.join(ROOT, "tools", "fontes", pasta + ".psv")
        if not os.path.exists(src): continue
        rows, seen = [], set()
        for ln, line in enumerate(open(src, encoding="utf-8"), 1):
            if not line.strip(): continue
            p = line.rstrip("\n").split("|")
            if len(p) != 10: sys.exit(f"{pasta}:{ln}: esperado 10 colunas, veio {len(p)}")
            pal, tr, ipa, cl, cefr, cat, ex, extr, c9, c10 = p
            for nm, v in (("palavra", pal), ("traducao", tr), ("classe", cl), ("cefr", cefr), ("categoria", cat), ("exemplo", ex), ("exemplo_traducao", extr)):
                if not v.strip(): sys.exit(f"{pasta}:{ln}: campo vazio: {nm}")
            if cefr not in CEFR: sys.exit(f"{pasta}:{ln}: CEFR inválido {cefr}")
            key = (pal, c9 if pasta == "ingles" else "")
            if key in seen: sys.exit(f"{pasta}:{ln}: duplicata {pal}")
            seen.add(key); n = len(rows) + 1
            r = {"id": base + n, "numero": f"{cod}-{n:04d}", "idioma": nome, "palavra": pal, "traducao": tr, "ipa": ipa, "classe": cl, "cefr": cefr,
                 "exemplo": ex, "exemplo_traducao": extr, "categoria": cat, "revisado": False}
            if pasta == "ingles": r["variante"], r["ipa_uk"] = c9, c10
            elif pasta in ("japones", "mandarim", "coreano"): r["leitura"], r["romanizacao"] = c9, c10
            rows.append(r)
        outdir = os.path.join(ROOT, "banco", pasta); os.makedirs(outdir, exist_ok=True)
        for f in os.listdir(outdir):
            if f.startswith("lista_"): os.remove(os.path.join(outdir, f))
        files = []
        for i in range(0, len(rows), BATCH):
            lote = i // BATCH + 1; name = f"lista_{lote:02d}.json"
            data = {"idioma": nome, "codigo": cod, "lote": lote, "palavras": rows[i:i + BATCH]}
            txt = json.dumps(data, ensure_ascii=False, indent=1); open(os.path.join(outdir, name), "w", encoding="utf-8").write(txt)
            files.append({"arquivo": f"{pasta}/{name}", "registros": len(data["palavras"]), "sha256": hashlib.sha256(txt.encode()).hexdigest()})
        manifest["idiomas"][pasta] = {"idioma": nome, "total": len(rows), "arquivos": files}
    ids = [w["id"] for p in manifest["idiomas"] for f in manifest["idiomas"][p]["arquivos"] for w in json.load(open(os.path.join(ROOT, "banco", f["arquivo"]), encoding="utf-8"))["palavras"]]
    assert len(ids) == len(set(ids)), "IDs duplicados"

    # Preserva e registra o banco de frases, que e independente do banco de vocabulario.
    frases = {}
    ids_frases = set()
    for pasta, nome in (("ingles", "Inglês"), ("espanhol", "Espanhol")):
        diretorio = os.path.join(ROOT, "banco", pasta)
        arquivos = []
        total = 0
        if os.path.isdir(diretorio):
            for nome_arq in sorted(os.listdir(diretorio)):
                if not (nome_arq.startswith("frases_") and nome_arq.endswith(".json")):
                    continue
                caminho = os.path.join(diretorio, nome_arq)
                with open(caminho, encoding="utf-8") as fh:
                    dados = json.load(fh)
                registros = dados.get("frases", [])
                for frase in registros:
                    obrigatorios = ("id", "frase", "traducao_pt", "nivel")
                    if any(not frase.get(campo) for campo in obrigatorios):
                        sys.exit(f"{pasta}/{nome_arq}: frase com campo obrigatório vazio")
                    if frase["id"] in ids_frases:
                        sys.exit(f"ID de frase duplicado: {frase['id']}")
                    ids_frases.add(frase["id"])
                total += len(registros)
                with open(caminho, "rb") as fh:
                    digest = hashlib.sha256(fh.read()).hexdigest()
                arquivos.append({"arquivo": f"{pasta}/{nome_arq}", "registros": len(registros), "sha256": digest})
        frases[pasta] = {"idioma": nome, "total": total, "arquivos": arquivos}
    manifest["frases"] = {
        "idioma_traducao": "Português brasileiro",
        "revisao_humana": False,
        "idiomas": frases,
        "total": sum(x["total"] for x in frases.values())
    }
    json.dump(manifest, open(os.path.join(ROOT, "banco", "manifest.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    for p, m in manifest["idiomas"].items(): print(f"{p}: {m['total']} registros")
    print("TOTAL:", len(ids))
if __name__ == "__main__": build()
