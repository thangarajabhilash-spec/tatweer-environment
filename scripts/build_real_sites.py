"""Build a loadable export of real past plantings from data/real_sites.json.

  python scripts/build_real_sites.py OUT.json

Only sites whose assessment has finished (data/backcast/assessments/<key>.json) are included. Row ids are fixed, so
loading the file twice replaces the same plots instead of adding copies. Settings are left out on purpose.
"""
import hashlib
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "app"))
import geofiles  # noqa: E402
import server  # noqa: E402

CREATED = 1797206400.0   # 14 Dec 2026, fixed so rebuilds are identical
rid = lambda s: hashlib.sha1(("real-sites/" + s).encode()).hexdigest()[:10]
data = json.loads((ROOT / "data" / "real_sites.json").read_text())
rows, assessments = [], {}


def row(tbl, doc, parent=None):
    rows.append(dict(tbl=tbl, id=doc["id"], parent=parent, created=doc["created"], doc=json.dumps(doc)))


for pi, pr in enumerate(data["projects"]):
    pid, plots = rid(pr["name"]), []
    for i, s in enumerate(pr["sites"]):
        key = server.cache_key(s)
        f = server.CACHE / f"{key}.json"
        if not f.exists():
            print("left out, no assessment:", s["name"])
            continue
        assessments[key] = f.read_text()
        plots.append(dict(id=rid(s["slug"]), created=CREATED + pi * 100 + i, project_id=pid, name=s["name"], polygon=s["polygon"],
                          source="real_site", planting_date=s["planting_date"], sapling_age_months=None,
                          sapling_count=s.get("sapling_count"), checklist={}, purpose=None, in_carbon_area=False,
                          centroid=geofiles.centroid(s["polygon"]), area_ha=round(geofiles.area_ha(s["polygon"]), 2),
                          assessment_status="done", assessment_key=key, assessed_at=CREATED, site_info=s["site_info"]))
        print(pr["name"], "|", s["name"], "|", json.loads(assessments[key])["verdict"])
    if plots:
        row("projects", dict(id=pid, created=CREATED + pi * 100, name=pr["name"], region=pr["region"], notes=pr["notes"]))
        for p in plots:
            row("plots", p, pid)
Path(sys.argv[1]).write_text(json.dumps(dict(rows=rows, assessments=assessments)))
(ROOT / "app" / "real_sites_rows.json").write_text(json.dumps(rows, indent=1))   # added once by app/server.py at start-up
print(len(rows), "rows,", len(assessments), "assessments")
