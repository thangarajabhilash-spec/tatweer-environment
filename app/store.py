"""SQLite storage. Rows hold a JSON document; small and easy to change during the hackathon."""
from __future__ import annotations

import json
import sqlite3
import threading
import time
import uuid
from pathlib import Path

DB = Path(__file__).parent.parent / "data" / "app.db"
_lock = threading.Lock()
TABLES = ["projects", "plots", "feedback", "credit_events", "settings", "field_visits"]


def _conn():
    c = sqlite3.connect(DB, check_same_thread=False)
    c.row_factory = sqlite3.Row
    return c


def init():
    DB.parent.mkdir(parents=True, exist_ok=True)
    with _lock, _conn() as c:
        for t in TABLES:
            c.execute(f"CREATE TABLE IF NOT EXISTS {t} (id TEXT PRIMARY KEY, parent TEXT, created REAL, doc TEXT)")


def new_id():
    return uuid.uuid4().hex[:10]


def put(table, doc, parent=None):
    doc.setdefault("id", new_id())
    doc.setdefault("created", time.time())
    with _lock, _conn() as c:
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
        r = c.execute(f"SELECT parent, doc FROM {table} WHERE id=?", (id,)).fetchone()
        if not r:
            return None
        doc = json.loads(r["doc"])
        doc.update(fields)
        c.execute(f"UPDATE {table} SET doc=? WHERE id=?", (json.dumps(doc), id))
    return doc


def delete(table, id):
    with _lock, _conn() as c:
        c.execute(f"DELETE FROM {table} WHERE id=?", (id,))
