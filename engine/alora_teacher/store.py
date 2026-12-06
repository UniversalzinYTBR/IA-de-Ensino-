"""Persistência local (SQLite) — progresso, tentativas, configurações."""
import sqlite3, json, os, time, datetime

DEFAULTS = {"nome": "", "idioma": "en-US", "nivel": "A1", "meta_diaria": 25, "mascote_posicao": "topo-direita",
            "mascote_ativa": True, "voz_ativa": True, "sync_consentido": False, "configurado": False}
SCHEMA = """CREATE TABLE IF NOT EXISTS settings(k TEXT PRIMARY KEY, v TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS progress(word_id INTEGER PRIMARY KEY, lang TEXT NOT NULL, step INTEGER NOT NULL DEFAULT 0, due REAL NOT NULL DEFAULT 0,
  seen INTEGER NOT NULL DEFAULT 0, correct INTEGER NOT NULL DEFAULT 0, wrong INTEGER NOT NULL DEFAULT 0, last_type TEXT);
CREATE TABLE IF NOT EXISTS attempts(id INTEGER PRIMARY KEY AUTOINCREMENT, ts REAL NOT NULL, day TEXT NOT NULL, lang TEXT NOT NULL, level TEXT NOT NULL,
  kind TEXT NOT NULL, correct INTEGER NOT NULL, topic TEXT NOT NULL, word_id INTEGER);
CREATE INDEX IF NOT EXISTS ix_att_day ON attempts(day, lang);
CREATE TABLE IF NOT EXISTS lessons(id INTEGER PRIMARY KEY AUTOINCREMENT, ts REAL NOT NULL, day TEXT NOT NULL, lang TEXT NOT NULL, level TEXT NOT NULL, total INTEGER NOT NULL, correct INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY, v TEXT NOT NULL);"""

def today(): return datetime.date.today().isoformat()

class Store:
    def __init__(self, path):
        os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
        self.path = path
        self.c = sqlite3.connect(path, check_same_thread=False, isolation_level=None)
        self.c.row_factory = sqlite3.Row
        self.c.execute("PRAGMA journal_mode=WAL"); self.c.executescript(SCHEMA)
    def close(self): self.c.close()
    # configurações
    def settings(self):
        s = dict(DEFAULTS)
        for r in self.c.execute("SELECT k,v FROM settings"): s[r["k"]] = json.loads(r["v"])
        return s
    def set(self, **kw):
        for k, v in kw.items():
            if k not in DEFAULTS: raise ValueError(f"configuração desconhecida: {k}")
            self.c.execute("INSERT OR REPLACE INTO settings VALUES(?,?)", (k, json.dumps(v)))
    # progresso
    def prog(self, wid): return self.c.execute("SELECT * FROM progress WHERE word_id=?", (wid,)).fetchone()
    def put_prog(self, wid, lang, step, due, seen, correct, wrong, last_type):
        self.c.execute("INSERT OR REPLACE INTO progress VALUES(?,?,?,?,?,?,?,?)", (wid, lang, step, due, seen, correct, wrong, last_type))
    def attempt(self, lang, level, kind, correct, topic, word_id=None):
        self.c.execute("INSERT INTO attempts(ts,day,lang,level,kind,correct,topic,word_id) VALUES(?,?,?,?,?,?,?,?)",
                       (time.time(), today(), lang, level, kind, 1 if correct else 0, topic, word_id))
    def lesson(self, lang, level, total, correct):
        self.c.execute("INSERT INTO lessons(ts,day,lang,level,total,correct) VALUES(?,?,?,?,?,?)", (time.time(), today(), lang, level, total, correct))
    def reset(self):
        for t in ("settings", "progress", "attempts", "lessons"): self.c.execute(f"DELETE FROM {t}")
