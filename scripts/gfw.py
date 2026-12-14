"""Small Global Fishing Watch API client. Token is read from .env (never committed)."""
import json, os, pathlib, requests

ROOT = pathlib.Path(__file__).resolve().parents[1]
BASE = "https://gateway.api.globalfishingwatch.org/v3"

def token():
    for line in (ROOT / ".env").read_text().splitlines():
        if line.startswith("GFW_TOKEN="):
            return line.split("=", 1)[1].strip()
    raise SystemExit("GFW_TOKEN missing in .env")

def session():
    s = requests.Session()
    s.headers["Authorization"] = f"Bearer {token()}"
    return s

def reserve(site_id):
    gj = json.loads((ROOT / f"data/boundaries/wdpa_{site_id}.geojson").read_text())
    return gj["features"][0]["geometry"]

def report(s, dataset, geom, start, end, temporal="MONTHLY", spatial="HIGH", group_by=None):
    params = {"spatial-resolution": spatial, "temporal-resolution": temporal,
              "datasets[0]": dataset, "date-range": f"{start},{end}", "format": "JSON"}
    if group_by:
        params["group-by"] = group_by
    r = s.post(f"{BASE}/4wings/report", params=params, json={"geojson": geom}, timeout=120)
    if r.status_code != 200:
        raise RuntimeError(f"{r.status_code}: {r.text[:500]}")
    return r.json()
