#!/usr/bin/env python3
"""Servidor de desenvolvimento: abre a interface no navegador do computador, usando o mesmo motor Python. Uso: python tools/dev_server.py"""
import http.server, os, sys, tempfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(ROOT, "engine"))
from alora_teacher.api import App
app = App(os.environ.get("ALORA_DATA", tempfile.mkdtemp()), os.path.join(ROOT, "banco"))
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=os.path.join(ROOT, "web"), **k)
    def do_POST(s):
        if not s.path.startswith("/api/"): return s.send_error(404)
        out = app.dispatch(s.path[5:], s.rfile.read(int(s.headers.get("Content-Length", 0))).decode()).encode()
        s.send_response(200); s.send_header("Content-Type", "application/json"); s.send_header("Content-Length", str(len(out))); s.end_headers(); s.wfile.write(out)
if __name__ == "__main__": print("http://127.0.0.1:8080"); http.server.ThreadingHTTPServer(("127.0.0.1", 8080), H).serve_forever()
