"""Atualização do banco central e sincronização. Só HTTPS (ou localhost/arquivo quando explicitamente permitido em testes). Tokens nunca são gravados."""
import hashlib, json, os, urllib.request, urllib.parse

def _check(url, allow_local):
    u = urllib.parse.urlparse(url)
    if u.scheme == "https": return
    if allow_local and (u.scheme == "file" or (u.scheme == "http" and u.hostname in ("127.0.0.1", "localhost"))): return
    raise ValueError("Somente URLs HTTPS são permitidas.")
def _get(url, allow_local, timeout=15):
    _check(url, allow_local)
    with urllib.request.urlopen(url, timeout=timeout) as r: return r.read()
def update_bank(manifest_url, updates_dir, current_total_version, allow_local=False):
    """Baixa manifest.json e os arquivos listados, confere SHA-256 e grava em updates_dir/<pasta>/<lista>.json."""
    man = json.loads(_get(manifest_url, allow_local).decode("utf-8"))
    base = manifest_url.rsplit("/", 1)[0] + "/"; novos = 0
    if man.get("versao", 0) <= current_total_version: return {"atualizado": False, "versao": man.get("versao"), "arquivos": 0}
    staged = []
    for info in (a for m in man["idiomas"].values() for a in m["arquivos"]):
        raw = _get(base + info["arquivo"], allow_local)
        if hashlib.sha256(raw).hexdigest() != info["sha256"]: raise ValueError(f"SHA-256 inválido em {info['arquivo']}")
        data = json.loads(raw.decode("utf-8")); assert isinstance(data.get("palavras"), list) and data["palavras"], "lista vazia ou inválida"
        staged.append((info["arquivo"], raw))
    for rel, raw in staged:
        dest = os.path.join(updates_dir, rel); os.makedirs(os.path.dirname(dest), exist_ok=True)
        tmp = dest + ".tmp"; open(tmp, "wb").write(raw); os.replace(tmp, dest); novos += 1
    json.dump({"versao": man["versao"]}, open(os.path.join(updates_dir, "versao.json"), "w"))
    return {"atualizado": True, "versao": man["versao"], "arquivos": novos}
def push(url, payload, token, allow_local=False):
    _check(url, allow_local)
    req = urllib.request.Request(url, data=json.dumps(payload).encode(), method="POST", headers={"Content-Type": "application/json", "Authorization": "Bearer " + token})
    with urllib.request.urlopen(req, timeout=15) as r: return {"status": r.status}
