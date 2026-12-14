"""Pull dark-vessel radar detections (Sentinel-1 SAR, not matched to AIS) from Global Fishing Watch
for each reserve, then rank ~5 km patrol zones. Output: web/data.json for the ranger view."""
import json, math, collections, datetime as dt, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from gfw import ROOT, BASE, session, reserve
from shapely.geometry import shape, Point

RESERVES = {"marawah": (555637321, "Marawah Marine Biosphere Reserve"),
            "alyasat": (555542441, "Al Yasat Marine Protected Area")}
YEARS = [("2024-01-01", "2024-12-31"), ("2025-01-01", "2025-12-31"), ("2026-01-01", dt.date.today().isoformat())]
ZONE = 0.05          # degrees, ~5.5 km
HALF_LIFE_DAYS = 120  # recent nights count more

def pull(s, geom, matched, y0, y1, cache):
    if cache.exists():
        return json.loads(cache.read_text())
    p = {"spatial-resolution": "HIGH", "temporal-resolution": "MONTHLY",
         "datasets[0]": "public-global-sar-presence:latest", "date-range": f"{y0},{y1}",
         "format": "JSON", "filters[0]": f"matched='{matched}'"}
    r = s.post(f"{BASE}/4wings/report", params=p, json={"geojson": geom}, timeout=180)
    r.raise_for_status()
    rows = [x for e in r.json()["entries"] for v in e.values() for x in (v or [])]
    rows = [{k: x[k] for k in ("date", "lat", "lon", "detections")} for x in rows]
    cache.write_text(json.dumps(rows))
    return rows

def main():
    s = session(); today = dt.date.today(); out = {"generated": today.isoformat(), "reserves": {}}
    for key, (site, name) in RESERVES.items():
        geom = reserve(site); poly = shape(geom)
        dark, lit = [], []
        for y0, y1 in YEARS:
            dark += pull(s, geom, "false", y0, y1, ROOT / f"data/raw/{key}_dark_{y0[:4]}.json")
            lit += pull(s, geom, "true", y0, y1, ROOT / f"data/raw/{key}_lit_{y0[:4]}.json")
        zones = collections.defaultdict(lambda: {"score": 0.0, "dark": 0, "lit": 0, "months": collections.Counter(), "last": ""})
        for rows, kind in ((dark, "dark"), (lit, "lit")):
            for x in rows:
                if not poly.contains(Point(x["lon"], x["lat"])):
                    continue
                zk = (math.floor(x["lat"] / ZONE), math.floor(x["lon"] / ZONE))
                z = zones[zk]; z[kind] += x["detections"]
                if kind == "dark":
                    d = dt.date.fromisoformat(x["date"] + "-15")
                    z["score"] += x["detections"] * 0.5 ** ((today - d).days / HALF_LIFE_DAYS)
                    z["months"][int(x["date"][5:])] += x["detections"]
                    z["last"] = max(z["last"], x["date"])
        ranked = sorted(((k, v) for k, v in zones.items() if v["dark"]), key=lambda kv: -kv[1]["score"])
        monthly = collections.Counter(); monthly_lit = collections.Counter()
        for x in dark: monthly[x["date"]] += x["detections"]
        for x in lit: monthly_lit[x["date"]] += x["detections"]
        out["reserves"][key] = {
            "name": name, "boundary": geom, "zone_deg": ZONE,
            "totals": {"dark": sum(monthly.values()), "lit": sum(monthly_lit.values())},
            "monthly": [{"m": m, "dark": monthly[m], "lit": monthly_lit[m]} for m in sorted(set(monthly) | set(monthly_lit))],
            "zones": [{"id": f"{key[:2].upper()}-{i+1:02d}",
                       "lat": round((k[0] + .5) * ZONE, 4), "lon": round((k[1] + .5) * ZONE, 4),
                       "score": round(v["score"], 2), "dark": v["dark"], "lit": v["lit"], "last": v["last"],
                       "peak_months": [m for m, _ in v["months"].most_common(3)]}
                      for i, (k, v) in enumerate(ranked)],
        }
        print(key, "dark", out["reserves"][key]["totals"], "zones", len(ranked))
        for z in out["reserves"][key]["zones"][:8]: print("  ", z)
    (ROOT / "web").mkdir(exist_ok=True)
    (ROOT / "web/data.json").write_text(json.dumps(out))

if __name__ == "__main__":
    main()
