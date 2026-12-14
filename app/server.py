"""Local app server. Run: .venv/bin/python app/server.py  (then open http://localhost:8790)"""
from __future__ import annotations

import csv
import hashlib
import io
import json
import re
import sys
import threading
import time
import traceback
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import carbon  # noqa: E402
import geofiles  # noqa: E402
import risks  # noqa: E402
import store  # noqa: E402
from assess import WET_THRESHOLD, assess  # noqa: E402

ROOT = Path(__file__).parent
STATIC = ROOT / "static"
CACHE = ROOT.parent / "data" / "backcast" / "assessments"
CACHE.mkdir(parents=True, exist_ok=True)
JOBS: dict[str, threading.Thread] = {}
PROGRESS: dict[str, dict] = {}   # plot id -> {stage, done, total, partial}
FB_FIELDS = ["saved_at", "project", "plot", "planting_date", "plot_ha", "verdict", "site_F", "reference_band",
             "risk_score", "canopy_seen", "tester_name", "tester_role", "outcome", "agrees", "useful_fix", "notes"]


def risk_config():
    s = store.get("settings", "risks")
    cfg = risks.default_config()
    if s:
        for k, v in s.get("config", {}).items():
            if k in cfg:
                cfg[k].update(v)
    return cfg


def cache_key(plot):
    # A planned planting reads the latest imagery, so its key includes today's date and refreshes daily
    end = min(plot["planting_date"], time.strftime("%Y-%m-%d"))
    return hashlib.sha1(json.dumps([plot["polygon"], plot["planting_date"], end, WET_THRESHOLD]).encode()).hexdigest()[:12]


def load_assessment(plot):
    if plot.get("assessment_status") != "done":
        return None
    f = CACHE / f"{plot['assessment_key']}.json"
    return json.loads(f.read_text()) if f.exists() else None


def plot_view(plot, with_overlay=True):
    a = load_assessment(plot)
    r = risks.evaluate(a, plot, risk_config(), plot.get("checklist"))
    if a and not with_overlay:
        a = {k: v for k, v in a.items() if k not in ("overlay", "ndvi")}
    return dict(plot, assessment=a, risk=r, progress=PROGRESS.get(plot["id"]) if plot.get("assessment_status") == "running" else None,
                typical_seconds=typical_seconds())


RUN_SECONDS: list[int] = []


def typical_seconds():
    """Median run time of fresh assessments since start-up, for an honest wait estimate."""
    xs = sorted(RUN_SECONDS[-20:])
    return xs[len(xs) // 2] if xs else 180


def run_assessment(plot_id):
    plot = store.get("plots", plot_id)
    key = cache_key(plot)
    f = CACHE / f"{key}.json"
    try:
        if not f.exists():
            def progress(**k):
                cur = PROGRESS.setdefault(plot_id, {})
                part = k.pop("partial", None)
                cur.update(k)
                if part:
                    cur["partial"] = {x: y for x, y in part.items() if x not in ("overlay", "ndvi")}
            res = assess(plot["polygon"], plot["planting_date"], progress=progress)
            res.update(id=key, polygon=plot["polygon"])
            RUN_SECONDS.append(res["seconds"])
            f.write_text(json.dumps(res))
        store.update("plots", plot_id, assessment_status="done", assessment_key=key, assessment_error=None,
                     assessed_at=time.strftime("%Y-%m-%d %H:%M"))
    except Exception as e:
        traceback.print_exc()
        store.update("plots", plot_id, assessment_status="error", assessment_error=str(e))
    finally:
        JOBS.pop(plot_id, None)
        PROGRESS.pop(plot_id, None)


def project_view(p, full=False):
    plots = store.children("plots", p["id"])
    events = store.children("credit_events", p["id"])
    views = [plot_view(x, with_overlay=False) for x in plots]
    out = dict(p, plots=views, credit_events=events,
               area_ha=round(sum(geofiles.area_ha(x["polygon"]) for x in plots), 2),
               saplings=sum(x.get("sapling_count") or 0 for x in plots),
               stage=events[-1]["stage"] if events else None)
    if full:
        est_in = p.get("estimate_inputs") or {}
        out["estimate"] = carbon.estimate(plots, **est_in)
        out["prefill"] = carbon.prefill(p, [dict(x, assessment=load_assessment(x)) for x in plots])
        out["red_flags"] = carbon.red_flags(p.get("answers") or {})
    return out


MAX_ASSESS_HA = 500  # one planting block; larger areas read thousands of km² of imagery per pass
PLOT_FIELDS = ("name", "planting_date", "sapling_age_months", "sapling_count", "checklist", "polygon", "purpose", "in_carbon_area")


def new_plot(project_id, name, ring, source, planting_date=None, sapling_age_months=None, purpose=None, sapling_count=None):
    return store.put("plots", dict(project_id=project_id, name=name, polygon=ring, source=source,
                                   planting_date=planting_date, sapling_age_months=sapling_age_months, sapling_count=sapling_count, checklist={},
                                   purpose=purpose, in_carbon_area=purpose != "permit",
                                   centroid=geofiles.centroid(ring), area_ha=round(geofiles.area_ha(ring), 2),
                                   assessment_status="none"), parent=project_id)


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=str(STATIC), **k)

    def end_headers(self):
        if not self.path.startswith("/api/"):
            self.send_header("Cache-Control", "no-cache")   # always revalidate the app files
        super().end_headers()

    def log_message(self, fmt, *args):
        if args and "/api/" in str(args[0]):
            super().log_message(fmt, *args)

    def _send(self, code, body, ctype="application/json", filename=None):
        if not isinstance(body, (bytes, str)):
            body = json.dumps(body)
        body = body.encode() if isinstance(body, str) else body
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        if filename:
            self.send_header("Content-Disposition", f'attachment; filename="{filename}"')
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)
        return True

    def _body(self):
        n = int(self.headers.get("Content-Length", 0))
        return json.loads(self.rfile.read(n) or b"{}") if n else {}

    def _route(self, method):
        path = self.path.split("?")[0]
        if not path.startswith("/api/"):
            return None
        parts = path.strip("/").split("/")[1:]
        try:
            return self._api(method, parts)
        except ValueError as e:
            return self._send(422, {"error": str(e)})
        except KeyError as e:
            return self._send(400, {"error": f"Missing field {e}"})
        except Exception as e:
            traceback.print_exc()
            return self._send(500, {"error": f"{type(e).__name__}: {e}"})

    def do_GET(self):
        if self._route("GET") is None:
            last = self.path.split("?")[0].split("/")[-1]
            if "." not in last:
                self.path = "/index.html"
            super().do_GET()

    def do_POST(self):
        self._route("POST") or self._send(404, {"error": "not found"})

    def do_PATCH(self):
        self._route("PATCH") or self._send(404, {"error": "not found"})

    def do_DELETE(self):
        self._route("DELETE") or self._send(404, {"error": "not found"})

    # ---- API ----
    def _api(self, m, p):
        S = self._send
        if p == ["jobs"]:
            out = []
            for x in store.all("plots"):
                if x.get("assessment_status") == "running":
                    out.append(dict(id=x["id"], project_id=x["project_id"], name=x["name"], started=x.get("assessment_started"),
                                    progress=PROGRESS.get(x["id"])))
            return S(200, dict(running=out, typical_seconds=typical_seconds()))
        if p == ["summary"]:
            projects = [project_view(x) for x in store.all("projects")]
            fb = store.all("feedback")
            tally = dict(total=len(fb), yes=sum(f.get("agrees") == "Yes" for f in fb),
                         partly=sum(f.get("agrees") == "Partly" for f in fb), no=sum(f.get("agrees") == "No" for f in fb))
            return S(200, dict(projects=projects, feedback=tally))
        if p == ["feedback"]:
            rows = []
            for f in reversed(store.all("feedback")):
                plot = store.get("plots", f["plot_id"]) or {}
                a = load_assessment(plot) if plot else None
                rows.append(dict(f, plot_name=plot.get("name"), project_id=plot.get("project_id"),
                                 planting_date=plot.get("planting_date"), verdict=(a or {}).get("verdict")))
            return S(200, rows)
        if p == ["meta"]:
            return S(200, dict(risks=risks.RISKS, methodologies=carbon.METHODOLOGIES, registries=carbon.REGISTRIES,
                               stages=carbon.STAGES, questions=carbon.QUESTIONS))
        if p == ["settings"]:
            cur = store.get("settings", "general") or dict(id="general", price_usd=None)
            if m == "PATCH":
                b = self._body()
                if "price_usd" in b:
                    cur["price_usd"] = b["price_usd"]
                store.put("settings", cur)
                if "risks" in b:
                    store.put("settings", dict(id="risks", config=b["risks"]))
                if b.get("reset_risks"):
                    store.delete("settings", "risks")
            return S(200, dict(price_usd=cur.get("price_usd"), risks=risk_config()))
        if p == ["projects"]:
            if m == "POST":
                self._last_body = self._body()
                name = (self._last_body.get("name") or "").strip()
                if not name:
                    raise ValueError("Give the project a name.")
                doc = store.put("projects", dict(name=name, region=self._last_body.get("region", "Abu Dhabi"),
                                                 notes=self._last_body.get("notes", ""),
                                                 carbon=dict(intent="undecided", already_registered=None, registry=None,
                                                             methodology=None, registry_project_id=None),
                                                 answers={}, estimate_inputs=dict(cover_pct=None, years=20)))
                return S(201, doc)
            return S(200, [project_view(x) for x in store.all("projects")])
        if len(p) >= 2 and p[0] == "projects":
            proj = store.get("projects", p[1])
            if not proj:
                return S(404, {"error": "Project not found."})
            if len(p) == 2:
                if m == "PATCH":
                    b = self._body()
                    store.update("projects", proj["id"], **{k: v for k, v in b.items()
                                                             if k in ("name", "region", "notes", "carbon", "answers", "estimate_inputs")})
                    proj = store.get("projects", proj["id"])
                if m == "DELETE":
                    for x in store.children("plots", proj["id"]):
                        store.delete("plots", x["id"])
                    store.delete("projects", proj["id"])
                    return S(200, {"ok": True})
                return S(200, project_view(proj, full=True))
            if p[2] == "plots" and m == "POST":
                b = self._body()
                ring = b["polygon"]
                sc = b.get("sapling_count")
                if sc is not None and (not isinstance(sc, int) or sc < 0):
                    raise ValueError("Number of saplings must be a whole number, 0 or more.")
                if len(ring) < 4:
                    raise ValueError("A plot needs at least three corners.")
                n = len(store.children("plots", proj["id"])) + 1
                doc = new_plot(proj["id"], (b.get("name") or "").strip() or f"Plot {n}", ring, b.get("source", "drawn"),
                               b.get("planting_date"), b.get("sapling_age_months"), b.get("purpose"), b.get("sapling_count"))
                return S(201, plot_view(doc))
            if p[2] == "import" and m == "POST":
                b = self._body()
                found = geofiles.parse_any(b["filename"], b["content"])
                ext = b["filename"].rsplit(".", 1)[-1].lower()
                made = [new_plot(proj["id"], f["name"], f["polygon"], ext) for f in found]
                return S(201, dict(created=len(made), plots=made))
            if p[2] == "boundary.kml":
                kml = geofiles.to_kml(proj["name"], store.children("plots", proj["id"]))
                return S(200, kml, "application/vnd.google-earth.kml+xml", re.sub(r"\W+", "-", proj["name"]).strip("-") + ".kml")
            if p[2] == "pd.md":
                plots = [dict(x, assessment=load_assessment(x)) for x in store.children("plots", proj["id"])]
                est = carbon.estimate(plots, **(proj.get("estimate_inputs") or {}))
                md = carbon.pd_markdown(proj, plots, proj.get("answers") or {}, est)
                return S(200, md, "text/markdown; charset=utf-8", re.sub(r"\W+", "-", proj["name"]).strip("-") + "-PD-draft.md")
            if p[2] == "credits":
                if m == "POST":
                    b = self._body()
                    if b.get("stage") not in carbon.STAGE_KEYS:
                        raise ValueError("Choose a stage.")
                    if b["stage"] in ("verified", "issued") and not (b.get("date") and b.get("tco2e") and b.get("evidence")):
                        raise ValueError("Verified and issued entries need a date, a quantity and an evidence reference.")
                    kind = {"verified": "verified", "issued": "issued"}.get(b["stage"], b.get("kind") or None)
                    doc = store.put("credit_events", dict(project_id=proj["id"], stage=b["stage"], step=b.get("step"),
                                                          date=b.get("date"), tco2e=b.get("tco2e"), kind=kind,
                                                          vintage=b.get("vintage"), evidence=b.get("evidence", ""),
                                                          note=b.get("note", "")), parent=proj["id"])
                    return S(201, doc)
                if m == "DELETE" and len(p) == 4:
                    store.delete("credit_events", p[3])
                    return S(200, {"ok": True})
        if len(p) >= 2 and p[0] == "plots":
            plot = store.get("plots", p[1])
            if not plot:
                return S(404, {"error": "Plot not found."})
            if len(p) == 2:
                if m == "PATCH":
                    b = self._body()
                    allowed = {k: v for k, v in b.items() if k in PLOT_FIELDS}
                    sc = allowed.get("sapling_count")
                    if sc is not None and (not isinstance(sc, int) or sc < 0):
                        raise ValueError("Number of saplings must be a whole number, 0 or more.")
                    if allowed.get("purpose") == "permit":
                        allowed["in_carbon_area"] = False
                    if "polygon" in allowed:
                        allowed.update(centroid=geofiles.centroid(allowed["polygon"]),
                                       area_ha=round(geofiles.area_ha(allowed["polygon"]), 2))
                    if ("planting_date" in allowed and allowed["planting_date"] != plot.get("planting_date")) or "polygon" in allowed:
                        allowed["assessment_status"] = "none"  # inputs changed: the old assessment no longer applies
                    plot = store.update("plots", plot["id"], **allowed)
                if m == "DELETE":
                    store.delete("plots", plot["id"])
                    return S(200, {"ok": True})
                return S(200, plot_view(plot))
            if p[2] == "assess" and m == "POST":
                if not plot.get("planting_date"):
                    raise ValueError("Add a planting date first. Use a future date for a planned planting.")
                if (plot.get("area_ha") or 0) > MAX_ASSESS_HA:
                    raise ValueError(f"This plot is {plot['area_ha']:,.0f} ha. Assessments work on planting blocks up to "
                                     f"{MAX_ASSESS_HA} ha, so split the area into smaller plots or redraw it.")
                if plot["id"] not in JOBS:
                    if (CACHE / f"{cache_key(plot)}.json").exists():
                        run_assessment(plot["id"])
                    else:
                        store.update("plots", plot["id"], assessment_status="running", assessment_started=time.time())
                        t = threading.Thread(target=run_assessment, args=(plot["id"],), daemon=True)
                        JOBS[plot["id"]] = t
                        t.start()
                return S(202, plot_view(store.get("plots", plot["id"])))
            if p[2] == "feedback":
                if m == "POST":
                    b = self._body()
                    if not b.get("outcome") or not b.get("agrees"):
                        raise ValueError("Choose how the planting did and whether the verdict matches.")
                    doc = store.put("feedback", dict(plot_id=plot["id"], **{k: b.get(k, "") for k in
                                    ("tester_name", "tester_role", "outcome", "agrees", "useful_fix", "notes")}), parent=plot["id"])
                    return S(201, doc)
                return S(200, store.children("feedback", plot["id"]))
        if p == ["feedback.csv"]:
            buf = io.StringIO()
            w = csv.DictWriter(buf, fieldnames=FB_FIELDS)
            w.writeheader()
            for fb in store.all("feedback"):
                plot = store.get("plots", fb["plot_id"]) or {}
                proj = store.get("projects", plot.get("project_id", "")) or {}
                v = plot_view(plot, with_overlay=False) if plot else {}
                a = v.get("assessment") or {}
                w.writerow(dict(saved_at=time.strftime("%Y-%m-%d %H:%M", time.localtime(fb["created"])),
                                project=proj.get("name"), plot=plot.get("name"), planting_date=plot.get("planting_date"),
                                plot_ha=plot.get("area_ha"), verdict=a.get("verdict"), site_F=a.get("site_F"),
                                reference_band=json.dumps(a.get("reference_band")),
                                risk_score=(v.get("risk") or {}).get("score"), canopy_seen=a.get("canopy_seen"),
                                **{k: fb.get(k) for k in ("tester_name", "tester_role", "outcome", "agrees", "useful_fix", "notes")}))
            return S(200, buf.getvalue(), "text/csv", "backcast-feedback.csv")
        return S(404, {"error": "not found"})


if __name__ == "__main__":
    store.init()
    for pl in store.all("plots"):  # jobs do not survive a restart
        if pl.get("assessment_status") == "running":
            store.update("plots", pl["id"], assessment_status="none")
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8790
    print(f"Running on http://localhost:{port}", flush=True)
    ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()
