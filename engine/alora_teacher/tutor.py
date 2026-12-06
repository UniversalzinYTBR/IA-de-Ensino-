"""Professor digital baseado em regras: explicações, correção comentada e mensagens da mascote. Não é IA generativa."""
def explain(p, res):
    k = p.get("kind"); w = p.get("word"); out = []
    if res["correct"]: return "Correto!" + (f" {p['note']}" if p.get("note") and p["kind"] in ("gramatica", "leitura") else "")
    if res["almost"]: out.append("Quase! Atenção aos acentos e sinais: eles mudam a palavra.")
    out.append(f"Resposta correta: {res['esperado']}.")
    if p.get("full"): out.append(f"Frase completa: {p['full']}")
    if p.get("note"): out.append(p["note"])
    if w:
        extra = f"“{w['palavra']}” = {w['traducao']}"
        if w.get("ipa"): extra += f" /{w['ipa']}/"
        out.append(extra + f". Exemplo: {w['exemplo']} — {w['exemplo_traducao']}")
    return " ".join(out)
def mascot(dash, nome=""):
    n = f", {nome}" if nome else ""
    if dash["lessons_today"] >= dash["goal"]: return {"msg": f"Meta de hoje concluída{n}! Bom trabalho.", "tipo": "parabens"}
    if dash["due"] > 0: return {"msg": f"Você tem {dash['due']} revisão(ões) esperando{n}.", "tipo": "pendente"}
    if dash["lessons_today"] == 0: return {"msg": f"Que tal começar uma aula{n}?", "tipo": "incentivo"}
    return {"msg": f"Faltam {dash['goal'] - dash['lessons_today']} aula(s) para a meta de hoje.", "tipo": "progresso"}
