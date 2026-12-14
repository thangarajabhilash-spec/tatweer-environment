"""Local backcast server. Run: .venv/bin/python app/server.py  (then open http://localhost:8790)"""
from __future__ import annotations

import csv
import hashlib
import io
import json
import sys
import time
import traceback
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from assess import assess  # noqa: E402

ROOT = Path(__file__).parent
STATIC = ROOT / "static"
DATA = ROOT.parent / "data" / "backcast"
(DATA / "assessments").mkdir(parents=True, exist_ok=True)
FEEDBACK = DATA / "feedback.jsonl"
FIELDS = ["saved_at", "assessment_id", "site_name", "planted", "plot_ha", "verdict", "site_F", "reference_band",
          "canopy_seen", "tester_name", "tester_role", "outcome", "agrees", "useful_fix", "notes"]


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=str(STATIC), **k)

    def _json(self, code, obj):
        body = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _body(self):
        return json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))) or b"{}")

    def do_GET(self):
        if self.path == "/api/feedback.csv":
            rows = [json.loads(line) for line in FEEDBACK.read_text().splitlines()] if FEEDBACK.exists() else []
            buf = io.StringIO()
            w = csv.DictWriter(buf, fieldnames=FIELDS, extrasaction="ignore")
            w.writeheader()
            for r in rows:
                r = dict(r, reference_band=json.dumps(r.get("reference_band")))
                w.writerow(r)
            body = buf.getvalue().encode()
            self.send_response(200)
            self.send_header("Content-Type", "text/csv")
            self.send_header("Content-Disposition", "attachment; filename=backcast-feedback.csv")
            self.end_headers()
            self.wfile.write(body)
            return
        if self.path == "/api/assessments":
            out = []
            for f in sorted((DATA / "assessments").glob("*.json"), key=lambda f: f.stat().st_mtime, reverse=True):
                a = json.loads(f.read_text())
                out.append({k: a.get(k) for k in ("id", "site_name", "planted", "verdict", "plot_ha")})
            return self._json(200, out)
        if self.path.startswith("/api/assessments/"):
            f = DATA / "assessments" / (Path(self.path).name + ".json")
            return self._json(200, json.loads(f.read_text())) if f.exists() else self._json(404, {"error": "not found"})
        if self.path == "/api/feedback":
            rows = [json.loads(line) for line in FEEDBACK.read_text().splitlines()] if FEEDBACK.exists() else []
            return self._json(200, rows)
        return super().do_GET()

    def do_POST(self):
        try:
            if self.path == "/api/assess":
                req = self._body()
                key = hashlib.sha1(json.dumps([req["polygon"], req["planted"], req.get("wet_threshold", 0.2)])
                                   .encode()).hexdigest()[:12]
                cached = DATA / "assessments" / f"{key}.json"
                if cached.exists():
                    return self._json(200, json.loads(cached.read_text()))
                t = time.time()
                res = assess(req["polygon"], req["planted"], wet_threshold=float(req.get("wet_threshold", 0.2)))
                res.update(id=key, site_name=req.get("site_name", ""), polygon=req["polygon"],
                           seconds=round(time.time() - t, 1))
                cached.write_text(json.dumps(res))
                return self._json(200, res)
            if self.path == "/api/feedback":
                fb = self._body()
                a = json.loads((DATA / "assessments" / f"{fb['assessment_id']}.json").read_text())
                row = dict(saved_at=time.strftime("%Y-%m-%d %H:%M:%S"), assessment_id=a["id"],
                           site_name=a.get("site_name"), planted=a["planted"], plot_ha=a["plot_ha"],
                           verdict=a["verdict"], site_F=round(a["site_F"], 3), reference_band=a.get("reference_band"),
                           canopy_seen=a.get("canopy_seen"),
                           **{k: fb.get(k, "") for k in ["tester_name", "tester_role", "outcome", "agrees",
                                                          "useful_fix", "notes"]})
                with FEEDBACK.open("a") as f:
                    f.write(json.dumps(row) + "\n")
                return self._json(200, {"ok": True})
            return self._json(404, {"error": "not found"})
        except ValueError as e:
            return self._json(422, {"error": str(e)})
        except Exception as e:
            traceback.print_exc()
            return self._json(500, {"error": f"{type(e).__name__}: {e}"})


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8790
    print(f"Backcast running on http://localhost:{port}")
    ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()
