"""SQLite storage. Rows hold a JSON document; small and easy to change during the hackathon.

When STORE_URL is set (on Cloudflare, see worker/index.js) the local disk is temporary: init() loads all rows from
that service, and every change is sent there before it is saved locally. Without it, everything stays in data/app.db.
"""
from __future__ import annotations

import json
import os
import sqlite3
import threading
import time
import urllib.error
import urllib.request
import uuid
from pathlib import Path

DB = Path(os.environ.get("TIDEWISE_DB") or Path(__file__).parent.parent / "data" / "app.db")
_lock = threading.Lock()
TABLES = ["projects", "plots", "feedback", "credit_events", "settings", "field_visits", "attachments", "records"]
REMOTE = os.environ.get("STORE_URL")


def _remote(method, path, body=None):
    req = urllib.request.Request(f"{REMOTE}/{path}", data=body.encode() if body is not None else None, method=method)
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read()


def _push(table, id, parent, created, doc):
    if REMOTE:
        _remote("POST", "rows", json.dumps(dict(tbl=table, id=id, parent=parent, created=created, doc=doc)))


def load_assessment(key):
    """The stored assessment JSON text, or None. Only for results missing from the local disk."""
    if not REMOTE:
        return None
    try:
        return _remote("GET", f"assessments/{key}").decode()
    except urllib.error.HTTPError as e:
        if e.code == 404:
            return None
        raise


def save_assessment(key, text):
    if REMOTE:
        _remote("POST", f"assessments/{key}", text)


def _conn():
    c = sqlite3.connect(DB, check_same_thread=False)
    c.row_factory = sqlite3.Row
    return c


def init():
    DB.parent.mkdir(parents=True, exist_ok=True)
    with _lock, _conn() as c:
        for t in TABLES:
            c.execute(f"CREATE TABLE IF NOT EXISTS {t} (id TEXT PRIMARY KEY, parent TEXT, created REAL, doc TEXT)")
        if REMOTE:
            for r in json.loads(_remote("GET", "rows")):
                if r["tbl"] in TABLES:
                    c.execute(f"INSERT OR REPLACE INTO {r['tbl']} (id, parent, created, doc) VALUES (?,?,?,?)",
                              (r["id"], r["parent"], r["created"], r["doc"]))


def new_id():
    return uuid.uuid4().hex[:10]


def put(table, doc, parent=None):
    doc.setdefault("id", new_id())
    doc.setdefault("created", time.time())
    with _lock, _conn() as c:
        _push(table, doc["id"], parent, doc["created"], json.dumps(doc))
        c.execute(f"INSERT OR REPLACE INTO {table} (id, parent, created, doc) VALUES (?,?,?,?)",
                  (doc["id"], parent, doc["created"], json.dumps(doc)))
    return doc


def get(table, id):
    with _conn() as c:
        r = c.execute(f"SELECT doc FROM {table} WHERE id=?", (id,)).fetchone()
    return json.loads(r["doc"]) if r else None


def children(table, parent):
    with _conn() as c:
        rows = c.execute(f"SELECT doc FROM {table} WHERE parent=? ORDER BY created", (parent,)).fetchall()
    return [json.loads(r["doc"]) for r in rows]


def all(table):
    with _conn() as c:
        rows = c.execute(f"SELECT doc FROM {table} ORDER BY created").fetchall()
    return [json.loads(r["doc"]) for r in rows]


def update(table, id, **fields):
    with _lock, _conn() as c:
        r = c.execute(f"SELECT parent, created, doc FROM {table} WHERE id=?", (id,)).fetchone()
        if not r:
            return None
        doc = json.loads(r["doc"])
        doc.update(fields)
        _push(table, id, r["parent"], r["created"], json.dumps(doc))
        c.execute(f"UPDATE {table} SET doc=? WHERE id=?", (json.dumps(doc), id))
    return doc


def delete(table, id):
    with _lock, _conn() as c:
        if REMOTE:
            _remote("DELETE", "rows", json.dumps(dict(tbl=table, id=id)))
        c.execute(f"DELETE FROM {table} WHERE id=?", (id,))
