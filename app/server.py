"""Local app server. Run: .venv/bin/python app/server.py  (then open http://localhost:8790)"""
from __future__ import annotations

import csv
import hashlib
import io
import base64
import hashlib
import html
import math
import json
import os
import re
import signal
import sys
import threading
import time
import traceback
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import report
import carbon  # noqa: E402
import documents  # noqa: E402
import project_types  # noqa: E402
import workflow  # noqa: E402
import field  # noqa: E402
import geofiles  # noqa: E402
import risks  # noqa: E402
import species  # noqa: E402
import store  # noqa: E402
from assess import WET_THRESHOLD, TooCloudy, assess  # noqa: E402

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
    kind = species.key(plot)
    extra = [] if kind == species.DEFAULT else [kind, species.get(kind)["under"]]   # grey mangrove keeps its earlier results
    return hashlib.sha1(json.dumps([plot["polygon"], plot["planting_date"], end, WET_THRESHOLD, "m4"] + extra).encode()).hexdigest()[:12]


def cached(key):
    """Path of a finished assessment on local disk, fetched from the remote store if needed. None if there is none."""
    f = CACHE / f"{key}.json"
    if not f.exists():
        text = store.load_assessment(key)
        if text is None:
            return None
        write_cache(f, text)
    return f


def write_cache(f, text):
    tmp = f.with_name(f"{f.name}.{threading.get_ident()}.tmp")   # renamed when complete, so no reader sees half a file
    tmp.write_text(text)
    tmp.replace(f)


_PARSED: dict = {}      # assessment key -> (file mtime, parsed result), so pages do not re-read and re-parse them


def load_assessment(plot):
    rerun = plot.get("assessment_status") == "running" and plot.get("assessment_key") == cache_key(plot)   # a rerun shows the earlier result meanwhile
    if plot.get("assessment_status") != "done" and not rerun:
        return None
    f = cached(plot["assessment_key"])
    if not f:
        return None
    mtime = f.stat().st_mtime
    hit = _PARSED.get(plot["assessment_key"])
    if not hit or hit[0] != mtime:
        a = json.loads(f.read_text())
        hit = _PARSED[plot["assessment_key"]] = (mtime, dict(a, green_before_pct=green_before(a)))
    return dict(hit[1])     # a fresh top-level copy each time; callers only replace keys


def green_before(a):
    """Median green cover on the plot in the clear months before planting, in percent."""
    planted = (a.get("planted") or "").replace("-", "")
    xs = sorted(n["cover"] for n in a.get("ndvi") or [] if n.get("cover") is not None and n["date"] < planted)
    return round(xs[len(xs) // 2] if len(xs) % 2 else (xs[len(xs) // 2 - 1] + xs[len(xs) // 2]) / 2, 1) if xs else None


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
    return xs[len(xs) // 2] if xs else 100


def run_assessment(plot_id, fresh=False):
    plot = store.get("plots", plot_id)
    key = cache_key(plot)
    f = CACHE / f"{key}.json"
    try:
        if fresh or not cached(key):   # fresh: fetch the satellite images again instead of reusing the stored result
            def progress(**k):
                cur = PROGRESS.setdefault(plot_id, {})
                part = k.pop("partial", None)
                cur.update(k)
                if part:
                    if species.key(plot) != species.DEFAULT:   # stands of unknown species give no early verdict either
                        part.update(verdict="no_reference", no_verdict_reason="species", reference_band=None, move=None)
                    cur["partial"] = {x: y for x, y in part.items() if x not in ("overlay", "ndvi")}
            res = assess(plot["polygon"], plot["planting_date"], progress=progress, species=species.key(plot))
            res.update(id=key, polygon=plot["polygon"])
            RUN_SECONDS.append(res["seconds"])
            text = json.dumps(res)
            store.save_assessment(key, text)
            write_cache(f, text)
        store.update("plots", plot_id, assessment_status="done", assessment_key=key, assessment_error=None, rerun_error=None,
                     assessed_at=time.strftime("%Y-%m-%d %H:%M"))
    except Exception as e:
        traceback.print_exc()
        if fresh and cached(key):   # a failed rerun keeps the earlier result
            store.update("plots", plot_id, assessment_status="done", assessment_key=key, rerun_error=str(e))
        else:
            store.update("plots", plot_id, assessment_status="error", assessment_error=str(e),
                         assessment_cloudy=isinstance(e, TooCloudy))
    finally:
        JOBS.pop(plot_id, None)
        PROGRESS.pop(plot_id, None)


def price_usd():
    """The user's own rate if set, otherwise the chosen dated reference rate."""
    cur = store.get("settings", "general") or {}
    if cur.get("price_usd") is not None:
        return cur["price_usd"]
    return next((r["usd"] for r in carbon.RATES if r["id"] == cur.get("rate_id")), carbon.RATES[0]["usd"])


class Cancelled(Exception):
    pass


PREFETCH = {"n": 0}


def prefetch(polygon):
    """Start downloading passes while the user is still filling in the plot form. Only the newest request keeps going."""
    PREFETCH["n"] += 1
    mine = PREFETCH["n"]

    def check(**k):
        if PREFETCH["n"] != mine:
            raise Cancelled

    def run():
        try:
            assess(polygon, time.strftime("%Y-%m-%d"), progress=check, history=False)
        except Cancelled:
            pass
        except Exception as e:
            print("prefetch:", e)
    threading.Thread(target=run, daemon=True).start()


def credit_events(project_id):
    """The credit record in the order things happened, whatever order it was typed in."""
    def when(e):
        stage = carbon.STAGE_KEYS.index(e["stage"])
        steps = carbon.STAGES[stage]["steps"]
        return e["date"], stage, steps.index(e["step"]) if e.get("step") in steps else -1
    return sorted(store.children("credit_events", project_id), key=when)


def current_stage(p, events):
    """Stage of the latest step. A project that came in already registered is at registration or beyond."""
    at = [carbon.STAGE_KEYS.index(events[-1]["stage"])] if events else []
    if (p.get("carbon") or {}).get("already_registered"):
        at.append(carbon.STAGE_KEYS.index("registration"))
    return carbon.STAGE_KEYS[max(at)] if at else None


def counts(x):
    """Whether a plot counts toward its project's carbon estimate."""
    return carbon.counts(x)


def add_to_credits(project_id, include_plots=False):
    """Mark a project for carbon offsets, at any time. True if it was not marked before.
    If none of its plots count yet, all of them start to, except those planted under a permit."""
    p = store.get("projects", project_id)
    c = p.get("carbon") or {}
    if c.get("intent") == "yes":
        return False
    store.update("projects", project_id, carbon={**c, "intent": "yes"})
    plots = store.children("plots", project_id)
    if include_plots and not any(map(counts, plots)):
        for x in plots:
            if x.get("purpose") not in carbon.EXCLUDED_PURPOSES:
                store.update("plots", x["id"], in_carbon_area=True)
    return True


def _panel(rings, x, y, w, h, kx, title=None, numbered=False):
    """One map panel: the rings fitted into the box at (x, y, w, h), with a scale bar. Plots too small to see at this
    scale are drawn as numbered dots."""
    pts = [pt for _, r, _ in rings for pt in r]
    xs, ys = [p[0] * kx for p in pts], [p[1] * 110_574 for p in pts]
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    pad, top, foot = (60 if numbered else 18), (30 if title else 14), (56 if numbered else 34)
    span = max(x1 - x0, y1 - y0, 60)
    k = min((w - 2 * pad) / max(x1 - x0, span * 0.3), (h - top - foot) / max(y1 - y0, span * 0.3))
    ox = x + pad + ((w - 2 * pad) - (x1 - x0) * k) / 2
    oy = y + top + ((h - top - foot) - (y1 - y0) * k) / 2
    P = lambda p: (ox + (p[0] * kx - x0) * k, oy + (y1 - p[1] * 110_574) * k)
    out = [f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#dceafb" stroke="#b8c7da"/>']
    if title:
        out.append(f'<text x="{x + 10}" y="{y + 18}" font-size="13" font-weight="600" fill="#13233a">{html.escape(title)}</text>')
    for i, (name, r, purpose) in enumerate(rings, 1):
        fill = "#86288f" if purpose not in ("permit", "control") else "#75879d"
        q = [P(p) for p in r]
        cx, cy = sum(a for a, _ in q) / len(q), sum(b for _, b in q) / len(q)
        size = max(max(a for a, _ in q) - min(a for a, _ in q), max(b for _, b in q) - min(b for _, b in q))
        if size < 10:
            out.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="6" fill="{fill}" stroke="#fff" stroke-width="1.5"/>')
        else:
            d = " ".join(f"{a:.1f},{b:.1f}" for a, b in q)
            out.append(f'<polygon points="{d}" fill="{fill}" fill-opacity=".28" stroke="{fill}" stroke-width="2"/>')
        if title and not numbered:
            continue      # the panel title names it
        label = str(i) if numbered else name
        anchor = "start" if cx < x + w * 0.3 else "end" if cx > x + w * 0.7 else "middle"
        dx = 10 if anchor == "start" else -10 if anchor == "end" else 0
        ly = cy - 10 if size < 10 or numbered else cy + 4
        out.append(f'<text x="{cx + dx:.1f}" y="{ly:.1f}" font-size="13" text-anchor="{anchor}" fill="#13233a" '
                   f'stroke="#dceafb" stroke-width="3" paint-order="stroke">{html.escape(label)}</text>')
    m = 10 ** math.floor(math.log10(max(span / 4, 1)))
    m = next(v for v in (5 * m, 2 * m, m) if v * k <= (w - 2 * pad) / 3)
    out += [f'<rect x="{x + pad}" y="{y + h - 14}" width="{m * k:.1f}" height="5" fill="#13233a"/>',
            f'<text x="{x + pad}" y="{y + h - 19}" font-size="11" fill="#13233a">{f"{m / 1000:g} km" if m >= 1000 else f"{m:g} m"}</text>']
    out.append(f'<text x="{x + w - 12}" y="{y + h - 12}" font-size="13" text-anchor="end" fill="#13233a">N ↑</text>')
    return out


def site_map_svg(proj, plots):
    """The project's plot outlines from its site data, with a scale bar and north arrow. When the plots lie far apart,
    an overview with numbered markers comes first and each plot gets its own close-up panel, so every outline shows."""
    rings = [(x["name"], x["polygon"], x.get("purpose")) for x in plots if x.get("polygon")]
    W = 800
    if not rings:
        return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} 200" width="{W}" height="200"><rect width="100%" height="100%" fill="#eef2f6"/><text x="40" y="60" font-family="sans-serif" font-size="18">No plots drawn yet</text></svg>'
    pts = [pt for _, r, _ in rings for pt in r]
    kx = 111_320 * math.cos(math.radians(sum(p[1] for p in pts) / len(pts)))
    ext = lambda r: max(max(p[0] for p in r) * kx - min(p[0] for p in r) * kx, (max(p[1] for p in r) - min(p[1] for p in r)) * 110_574)
    whole = ext(pts)
    spread = len(rings) > 1 and min(ext(r) for _, r, _ in rings) < whole / 25
    if not spread:
        H = 560
        body = _panel(rings, 0, 0, W, H - 24, kx)
    else:
        cols = 2 if len(rings) > 1 else 1
        rows = -(-len(rings) // cols)
        ph, oh = 300, 380
        H = oh + rows * (ph + 12) + 24
        body = _panel(rings, 0, 0, W, oh, kx, title="All plots", numbered=True)
        pw = (W - 12 * (cols - 1)) / cols
        for i, ring in enumerate(rings):
            body += _panel([ring], (i % cols) * (pw + 12), oh + 12 + (i // cols) * (ph + 12), pw, ph, kx, title=f"{i + 1}. {ring[0]}")
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" font-family="sans-serif">',
           f'<rect width="100%" height="100%" fill="#fff"/>', *body,
           f'<text x="{W}" y="{H - 6}" font-size="11" text-anchor="end" fill="#50617a">{html.escape(proj["name"])}: plot outlines from Tidewise site data</text>', "</svg>"]
    return "\n".join(out)


RECORD_TYPES = {"pdf": "application/pdf", "doc": "application/msword", "docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                "xls": "application/vnd.ms-excel", "xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "csv": "text/csv",
                "txt": "text/plain", "jpg": "image/jpeg", "jpeg": "image/jpeg", "png": "image/png", "kml": "application/vnd.google-earth.kml+xml",
                "geojson": "application/geo+json", "md": "text/markdown"}
RECORD_MAX = 1_400_000       # bytes of the base64 data: a stored row holds 2 MB


def add_record(proj, b):
    """A saved version of a draft (kind 'version': the export as it stands now) or an uploaded proof file (kind 'proof').
    Each carries a SHA-256 of its content, so anyone can show later that a file is the one recorded on that date."""
    kind = b.get("kind")
    base = dict(project_id=proj["id"], kind=kind, date=time.strftime("%Y-%m-%d"), at=time.time(),
                note=str(b.get("note") or "").strip()[:500], doc=str(b.get("doc") or "")[:40] or None, withdrawn=False,
                ref=str(b.get("ref") or "")[:80] or None, ref_label=str(b.get("ref_label") or "").strip()[:160] or None)
    if kind == "version":
        key = b.get("doc")
        if key not in documents.GENERATORS:
            raise ValueError("Choose a document.")
        plots = [dict(x, assessment=load_assessment(x)) for x in store.children("plots", proj["id"])]
        md, total, left = documents.build(key, proj, plots, carbon.estimate(plots, **(proj.get("estimate_inputs") or {})), price_usd())
        n = sum(1 for r in store.children("records", proj["id"]) if r.get("kind") == "version" and r.get("doc") == key) + 1
        safe = re.sub(r"\W+", "-", proj["name"]).strip("-")
        doc = dict(base, name=f"{safe}-{key}-v{n}-{base['date']}.md", category="Draft version", version=n, open_fields=left, total_fields=total,
                   status=((proj.get("docs") or {}).get(key) or {}).get("status") or "draft", size=len(md.encode()),
                   sha256=hashlib.sha256(md.encode()).hexdigest(), data=md)
    elif kind == "proof":
        name = re.sub(r"[^\w .()-]+", "_", str(b.get("name") or "")).strip()[:120]
        ext = name.rsplit(".", 1)[-1].lower() if "." in name else ""
        if ext not in RECORD_TYPES:
            raise ValueError("Attach a PDF, Word, Excel, CSV, text, image, KML or GeoJSON file.")
        m = re.fullmatch(r"data:[^;,]*;base64,([A-Za-z0-9+/=]+)", str(b.get("data") or ""))
        if not m:
            raise ValueError("That file could not be read.")
        if len(m.group(1)) > RECORD_MAX:
            raise ValueError("Files must be under about 1 MB. Compress it, or split it into parts.")
        raw = base64.b64decode(m.group(1))
        doc = dict(base, name=name, category=str(b.get("category") or "Other")[:60], size=len(raw), sha256=hashlib.sha256(raw).hexdigest(),
                   data=f"data:{RECORD_TYPES[ext]};base64,{m.group(1)}")
    else:
        raise ValueError("Choose what to add.")
    saved = store.put("records", doc, parent=proj["id"])
    return {k: v for k, v in saved.items() if k != "data"}


def site_log(plots):
    """Every walk or desk entry on the project's plots that carries measurements, newest first."""
    out = []
    for x in plots:
        for v in store.children("field_visits", x["id"]):
            if v.get("values"):
                out.append(dict(id=v["id"], plot_id=x["id"], plot=x["name"], date=v["date"], walker=v.get("walker") or "", values=v["values"], note=v.get("note") or ""))
    return sorted(out, key=lambda e: e["date"], reverse=True)


def project_view(p, full=False):
    plots = store.children("plots", p["id"])
    events = credit_events(p["id"])
    views = [plot_view(x, with_overlay=False) for x in plots]
    est_in = dict(p.get("estimate_inputs") or {}, for_credits=carbon.crediting(p))
    for x, v in zip(plots, views):
        v["tco2e"] = carbon.estimate([x], **est_in)["tco2e"]
    out = dict(p, plots=views, credit_events=events, estimate=carbon.estimate(plots, **est_in),
               area_ha=round(sum(geofiles.area_ha(x["polygon"]) for x in plots), 2),
               saplings=sum(x.get("sapling_count") or 0 for x in plots),
               stage=current_stage(p, events), actuals=carbon.actuals(events), counted_plots=sum(1 for x in plots if carbon.counts(x, est_in["for_credits"])),
               type=p.get("type") or "mangrove", contacts=p.get("contacts") or [], docs=p.get("docs") or {},
               docs_ready=sum(1 for k, d in (p.get("docs") or {}).items() if k in documents.GENERATORS and (d or {}).get("status") in ("reviewed", "sent")),
               workflow_view=workflow.view(p, plots, events, workflow.missing_answers(p, plots),
                                           sum(1 for f in carbon.red_flags(p.get("answers") or {}, plots) if f["level"] == "blocker")),
               log_fields=p.get("log_fields") or [], roles=p.get("roles") or [], role_order=p.get("role_order") or [], board=p.get("board") or {},
               site_log=site_log(plots))
    if full:
        out["prefill"] = carbon.prefill(p, [dict(x, assessment=load_assessment(x)) for x in plots])
        out["red_flags"] = carbon.red_flags(p.get("answers") or {}, [dict(x, assessment=load_assessment(x)) for x in plots])
        out["suggested"] = carbon.suggest([dict(x, assessment=load_assessment(x)) for x in plots])
    return out


MAX_ASSESS_HA = 500  # one planting block; larger areas read thousands of km² of imagery per pass
PLOT_FIELDS = ("name", "species", "planting_date", "sapling_age_months", "sapling_count", "checklist", "polygon", "purpose", "in_carbon_area")


def new_plot(project_id, name, ring, source, planting_date=None, sapling_age_months=None, purpose=None, sapling_count=None, in_carbon_area=True, kind=None):
    return store.put("plots", dict(project_id=project_id, name=name, species=species.check(kind), polygon=ring, source=source,
                                   planting_date=planting_date, sapling_age_months=sapling_age_months, sapling_count=sapling_count, checklist={},
                                   purpose=purpose, in_carbon_area=bool(in_carbon_area) and purpose not in carbon.EXCLUDED_PURPOSES,
                                   centroid=geofiles.centroid(ring), area_ha=round(geofiles.area_ha(ring), 2),
                                   assessment_status="none"), parent=project_id)


def delete_plot(id):
    for v in store.children("field_visits", id):
        store.delete("field_visits", v["id"])
    store.delete("plots", id)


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

    def _report(self, proj, plot_id=None):
        rows = []
        for x in store.children("plots", proj["id"]):
            a = load_assessment(x)
            rows.append((x, a, risks.evaluate(a, x, risk_config(), x.get("checklist"))))
        html = report.build(proj, rows, credit_events(proj["id"]), price_usd(), plot_id)
        return self._send(200, html, "text/html; charset=utf-8")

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
            path = self.path.split("?")[0]
            if path == "/field":            # the offline app only controls addresses under /field/
                self.send_response(301)
                self.send_header("Location", "/field/")
                self.end_headers()
                return
            if path == "/field/":
                self.path = "/field/index.html"
            elif "." not in path.split("/")[-1]:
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
            return S(200, dict(risks=risks.RISKS, species=species.SPECIES, default_species=species.DEFAULT, methodologies=carbon.METHODOLOGIES, registries=carbon.REGISTRIES,
                               stages=carbon.STAGES, questions=carbon.QUESTIONS,
                               types=project_types.TYPES, workflow=workflow.STAGES, personas=workflow.PERSONAS, docs=workflow.DOCS,
                               evidence_types=carbon.EVIDENCE_TYPES, rates=carbon.RATES))
        if p == ["field", "plots"]:
            names = {x["id"]: x["name"] for x in store.all("projects")}
            fields = {x["id"]: x.get("log_fields") or [] for x in store.all("projects")}
            return S(200, dict(saved_at=time.time(), checks=field.CHECKS, water=field.WATER, plots=[
                dict(id=x["id"], name=x["name"], project=names[x["project_id"]], polygon=x["polygon"], centroid=x["centroid"], area_ha=x["area_ha"],
                     log_fields=fields[x["project_id"]])
                for x in store.all("plots") if x["project_id"] in names]))
        if p == ["field", "visits"] and m == "POST":
            b = self._body()
            plot = store.get("plots", str(b.get("plot_id")))
            if not plot:
                return S(404, {"error": "This plot no longer exists in Tidewise."})
            visit = field.clean(b)
            if not store.get("field_visits", visit["id"]):   # a retry after a lost reply must not count twice
                proj = store.get("projects", plot["project_id"])
                if proj and visit.get("new_fields"):
                    store.update("projects", proj["id"], log_fields=field.merge_fields(proj.get("log_fields"), visit["new_fields"]))
                visit.pop("new_fields", None)
                store.put("field_visits", dict(visit, plot_id=plot["id"]), parent=plot["id"])
                store.update("plots", plot["id"], checklist=field.apply(plot.get("checklist"), visit))
            return S(201, {"ok": True, "id": visit["id"]})
        if p == ["prefetch"] and m == "POST":
            poly = self._body().get("polygon")
            if poly and len(poly) >= 4 and geofiles.area_ha(poly) <= MAX_ASSESS_HA:
                prefetch(poly)
            else:
                PREFETCH["n"] += 1      # no polygon: cancel whatever is running
            return S(202, {"ok": True})
        if p == ["settings"]:
            cur = store.get("settings", "general") or dict(id="general", price_usd=None)
            if m == "PATCH":
                b = self._body()
                if "price_usd" in b:
                    v = b["price_usd"]
                    if v is not None and (not isinstance(v, (int, float)) or v < 0):
                        raise ValueError("The rate must be a number, 0 or more.")
                    cur["price_usd"] = v
                if b.get("rate_id") in [r["id"] for r in carbon.RATES]:
                    cur.update(rate_id=b["rate_id"], price_usd=None)
                store.put("settings", cur)
                if "risks" in b:
                    store.put("settings", dict(id="risks", config=b["risks"]))
                if b.get("reset_risks"):
                    store.delete("settings", "risks")
            return S(200, dict(price_usd=price_usd(), price_is_own=cur.get("price_usd") is not None,
                               rate_id=cur.get("rate_id") or carbon.RATES[0]["id"], risks=risk_config()))
        if p == ["projects"]:
            if m == "POST":
                self._last_body = self._body()
                name = (self._last_body.get("name") or "").strip()
                if not name:
                    raise ValueError("Give the project a name.")
                kind = project_types.check(self._last_body.get("type"))
                doc = store.put("projects", dict(name=name, region=self._last_body.get("region", "Abu Dhabi"), type=kind, contacts=[], docs={}, workflow={},
                                                 notes=self._last_body.get("notes", ""),
                                                 carbon=dict(intent="yes" if self._last_body.get("for_carbon") else "undecided", already_registered=None, registry=None,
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
                    b = {k: v for k, v in self._body().items() if k in ("name", "region", "notes", "carbon", "answers", "estimate_inputs", "contacts", "workflow", "docs", "doc_inputs",
                                                                         "roles", "role_order", "board", "log_fields")}
                    for k, kind in (("roles", list), ("role_order", list), ("board", dict), ("log_fields", list)):
                        if k in b and not isinstance(b[k], kind):
                            raise ValueError(f"{k} has the wrong shape.")
                    custom_steps = {x.get("key") for x in (b.get("board") or proj.get("board") or {}).get("steps", [])}
                    for k in ("workflow", "docs", "doc_inputs"):      # merged by key; null removes an entry
                        if k in b:
                            cur = dict(store.get("projects", proj["id"]).get(k) or {})
                            for kk, vv in (b[k] or {}).items():
                                if vv is None:
                                    cur.pop(kk, None)
                                elif k == "workflow" and ((kk not in workflow.STEPS and kk not in custom_steps) or vv.get("status") not in ("todo", "doing", "done", "na")):
                                    raise ValueError("Unknown step or status.")
                                elif k == "doc_inputs":     # field values of one document; an empty value clears a field
                                    cur[kk] = {f: str(v)[:20000] for f, v in {**(cur.get(kk) or {}), **vv}.items() if v not in (None, "")}
                                else:
                                    cur[kk] = {**(cur.get(kk) or {}), **vv}
                            b[k] = cur
                    if "contacts" in b and not isinstance(b["contacts"], list):
                        raise ValueError("Contacts must be a list.")
                    if "name" in b:
                        b["name"] = (b["name"] or "").strip()
                        if not b["name"]:
                            raise ValueError("Give the project a name.")
                    if "carbon" in b:
                        new = b["carbon"] or {}
                        if new.get("intent") == "yes":
                            add_to_credits(proj["id"], include_plots=True)
                        b["carbon"] = {**(store.get("projects", proj["id"]).get("carbon") or {}), **new}
                    store.update("projects", proj["id"], **b)
                    proj = store.get("projects", proj["id"])
                if m == "DELETE":
                    for x in store.children("plots", proj["id"]):
                        delete_plot(x["id"])
                    for tbl in ("credit_events", "records", "attachments"):   # deleting a project erases everything in it, proof files included
                        for e in store.children(tbl, proj["id"]):
                            store.delete(tbl, e["id"])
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
                               b.get("planting_date"), b.get("sapling_age_months"), b.get("purpose"), b.get("sapling_count"), b.get("in_carbon_area", True), b.get("species"))
                added = b.get("purpose") == "carbon" and add_to_credits(proj["id"])
                return S(201, dict(plot_view(doc), added_to_credits=added))
            if p[2] == "import" and m == "POST":
                b = self._body()
                found = geofiles.parse_any(b["filename"], b["content"])
                ext = b["filename"].rsplit(".", 1)[-1].lower()
                made = [new_plot(proj["id"], f["name"], f["polygon"], ext) for f in found]
                return S(201, dict(created=len(made), plots=made))
            if p[2] == "attachments" and m == "POST" and len(p) == 3:
                b = self._body()
                data = str(b.get("data") or "")
                if not re.fullmatch(r"data:image/(jpeg|png);base64,[A-Za-z0-9+/=]+", data) or len(data) > 1_500_000:
                    raise ValueError("Attach a JPEG or PNG image under about 1 MB.")
                doc = store.put("attachments", dict(project_id=proj["id"], name=str(b.get("name") or "image")[:120], data=data), parent=proj["id"])
                return S(201, dict(id=doc["id"], name=doc["name"]))
            if p[2] == "map.svg":
                return S(200, site_map_svg(proj, store.children("plots", proj["id"])), "image/svg+xml")
            if p[2] == "boundary.kml":
                kml = geofiles.to_kml(proj["name"], store.children("plots", proj["id"]))
                return S(200, kml, "application/vnd.google-earth.kml+xml", re.sub(r"\W+", "-", proj["name"]).strip("-") + ".kml")
            if p[2] == "report":
                return self._report(proj)
            if p[2] == "pd.md":
                plots = [dict(x, assessment=load_assessment(x)) for x in store.children("plots", proj["id"])]
                est = carbon.estimate(plots, **(proj.get("estimate_inputs") or {}))
                md = carbon.pd_markdown(proj, plots, proj.get("answers") or {}, est, price_usd())
                return S(200, md, "text/markdown; charset=utf-8", re.sub(r"\W+", "-", proj["name"]).strip("-") + "-PD-draft.md")
            if p[2] == "records":           # the project's record: saved draft versions and proof files, never deleted
                if m == "GET":
                    return S(200, [{k: v for k, v in r.items() if k != "data"} for r in reversed(store.children("records", proj["id"]))])
                if m == "POST":
                    return S(201, add_record(proj, self._body()))
            if p[2] == "docs":
                plots = [dict(x, assessment=load_assessment(x)) for x in store.children("plots", proj["id"])]
                est = carbon.estimate(plots, **(proj.get("estimate_inputs") or {}))
                if len(p) == 3:     # every draft, with how many fields are still open
                    out = []
                    for k in documents.GENERATORS:
                        _, total, left = documents.build(k, proj, plots, est, price_usd())
                        out.append(dict(key=k, total=total, open=left, status=((proj.get("docs") or {}).get(k) or {}).get("status") or "none"))
                    return S(200, out)
                name, ext = p[3].rsplit(".", 1) if "." in p[3] else (p[3], "")
                if ext == "json":
                    md, total, left = documents.build(name, proj, plots, est, price_usd(), mode="ui")
                    return S(200, dict(md=md, total=total, open=left))
                if ext == "md":
                    md, _, _ = documents.build(name, proj, plots, est, price_usd())
                    return S(200, md, "text/markdown; charset=utf-8", re.sub(r"\W+", "-", proj["name"]).strip("-") + f"-{name}-draft.md")
            if p[2] == "credits":
                if m == "POST":
                    b = self._body()
                    if b.get("stage") not in carbon.STAGE_KEYS:
                        raise ValueError("Choose a stage.")
                    stage = next(x for x in carbon.STAGES if x["key"] == b["stage"])
                    if b.get("step") not in stage["steps"]:
                        raise ValueError("Choose a step from the list.")
                    if not b.get("date"):
                        raise ValueError("Add a date.")
                    if b["date"] > time.strftime("%Y-%m-%d", time.localtime(time.time() + 86400)):   # a day of slack for time zones
                        raise ValueError("This date is in the future. Record a step once it has happened.")
                    est = carbon.estimate(store.children("plots", proj["id"]), **(proj.get("estimate_inputs") or {}))["tco2e"]
                    q = b.get("tco2e")
                    q = est if q is None else float(q)
                    if q is not None and q < 0:
                        raise ValueError("The quantity must be 0 or more.")
                    # Only a quantity confirmed against a report counts as verified or issued
                    final = b["stage"] in ("verified", "issued") and bool(b.get("confirmed"))
                    if final and b.get("evidence_type") in (None, "", "Not attached yet"):
                        raise ValueError("Choose the report that confirms this quantity.")
                    kind = b["stage"] if final else "estimated" if q == est else "entered"
                    doc = store.put("credit_events", dict(project_id=proj["id"], stage=b["stage"], step=b["step"], date=b["date"],
                                                          tco2e=q, kind=kind, rate_usd=price_usd(),
                                                          evidence_type=b.get("evidence_type") or "Not attached yet",
                                                          evidence=(b.get("evidence") or "").strip()), parent=proj["id"])
                    return S(201, doc)
                if m == "DELETE" and len(p) == 4:
                    store.delete("credit_events", p[3])
                    return S(200, {"ok": True})
        if len(p) == 2 and p[0] == "records":
            r = store.get("records", p[1])
            if not r:
                return S(404, {"error": "Record not found."})
            if m == "PATCH":                 # records are withdrawn, never deleted, so the trail stays whole
                b = self._body()
                return S(200, store.update("records", r["id"], withdrawn=bool(b.get("withdrawn")),
                                           withdrawn_on=time.strftime("%Y-%m-%d") if b.get("withdrawn") else None,
                                           withdrawn_why=str(b.get("why") or "")[:300] or None))
            if r["kind"] == "version":
                return S(200, r["data"], "text/markdown; charset=utf-8", r["name"])
            head, data = r["data"].split(",", 1)
            return S(200, base64.b64decode(data), head[5:].split(";")[0] or "application/octet-stream", r["name"])
        if len(p) == 2 and p[0] == "attachments":
            a = store.get("attachments", p[1])
            if not a:
                return S(404, {"error": "Image not found."})
            head, data = a["data"].split(",", 1)
            return S(200, base64.b64decode(data), head[5:].split(";")[0])
        if len(p) >= 2 and p[0] == "plots":
            plot = store.get("plots", p[1])
            if not plot:
                return S(404, {"error": "Plot not found."})
            if p[2:3] == ["log"]:     # site data typed in at a desk, kept with the field walks
                if m == "POST" and len(p) == 3:
                    proj = store.get("projects", plot["project_id"])
                    entry = field.clean_log(self._body())
                    store.update("projects", proj["id"], log_fields=field.merge_fields(proj.get("log_fields"), entry.pop("new_fields")))
                    store.put("field_visits", dict(entry, plot_id=plot["id"]), parent=plot["id"])
                    return S(201, {"ok": True})
                if m == "DELETE" and len(p) == 4:
                    v = store.get("field_visits", p[3])
                    if v and v.get("plot_id") == plot["id"]:
                        store.delete("field_visits", v["id"])
                    return S(200, {"ok": True})
            if len(p) == 2:
                if m == "PATCH":
                    b = self._body()
                    allowed = {k: v for k, v in b.items() if k in PLOT_FIELDS}
                    sc = allowed.get("sapling_count")
                    if sc is not None and (not isinstance(sc, int) or sc < 0):
                        raise ValueError("Number of saplings must be a whole number, 0 or more.")
                    if "species" in allowed:
                        allowed["species"] = species.check(allowed["species"])
                    if "name" in allowed:
                        allowed["name"] = (allowed["name"] or "").strip() or plot["name"]
                    was, now = plot.get("purpose"), allowed.get("purpose", plot.get("purpose"))
                    if now in carbon.EXCLUDED_PURPOSES:
                        allowed["in_carbon_area"] = False
                    elif was != now and (was in carbon.EXCLUDED_PURPOSES or now == "carbon"):
                        allowed.setdefault("in_carbon_area", True)
                    if allowed.get("polygon") == plot["polygon"]:
                        del allowed["polygon"]
                    if "polygon" in allowed:
                        if len(allowed["polygon"]) < 4:
                            raise ValueError("A plot needs at least three corners.")
                        if plot.get("site_info"):
                            allowed["site_info"] = dict(plot["site_info"], outline_edited=True)
                        allowed.update(centroid=geofiles.centroid(allowed["polygon"]),
                                       area_ha=round(geofiles.area_ha(allowed["polygon"]), 2))
                    if ("planting_date" in allowed and allowed["planting_date"] != plot.get("planting_date")) or "polygon" in allowed \
                            or allowed.get("species", species.key(plot)) != species.key(plot):
                        allowed["assessment_status"] = "none"  # inputs changed: the old assessment no longer applies
                    plot = store.update("plots", plot["id"], **allowed)
                    added = was != now == "carbon" and add_to_credits(plot["project_id"])
                    return S(200, dict(plot_view(plot), added_to_credits=added))
                if m == "DELETE":
                    delete_plot(plot["id"])
                    return S(200, {"ok": True})
                visits = sorted(store.children("field_visits", plot["id"]), key=lambda v: v["walked_at"], reverse=True)
                return S(200, dict(plot_view(plot), field_visits=[field.view(v) for v in visits]))
            if p[2] == "report":
                return self._report(store.get("projects", plot["project_id"]), plot["id"])
            if p[2] == "assess" and m == "POST":
                if not plot.get("planting_date"):
                    raise ValueError("Add a planting date first. Use a future date for a planned planting.")
                if (plot.get("area_ha") or 0) > MAX_ASSESS_HA:
                    raise ValueError(f"This plot is {plot['area_ha']:,.0f} ha. Assessments work on planting blocks up to "
                                     f"{MAX_ASSESS_HA} ha, so split the area into smaller plots or redraw it.")
                fresh = bool(self._body().get("fresh"))
                if plot["id"] not in JOBS:
                    if cached(cache_key(plot)) and not fresh:
                        run_assessment(plot["id"])
                    else:
                        store.update("plots", plot["id"], assessment_status="running", assessment_started=time.time())
                        t = threading.Thread(target=run_assessment, args=(plot["id"], fresh), daemon=True)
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


DEMO_CREDIT_PROJECT = "58def2f75b"     # Abu Dhabi: Jubail Island, and Mirfa lagoon in Al Dhafra


def add_real_sites():
    """Add the real past plantings once. After that they are ordinary projects: edits and deletions stick.
    A newer result shipped with the app still replaces the old one, unless the plot's date or outline was changed."""
    new = not store.get("settings", "real_sites_added")
    for r in json.loads((ROOT / "real_sites_rows.json").read_text()):
        doc, old = json.loads(r["doc"]), store.get(r["tbl"], r["id"])
        if old is None:
            if new:
                # On a fresh install the Abu Dhabi example is set up as a credit project, so its estimate and
                # documents show real figures straight away. Existing data is never changed.
                if r["tbl"] == "projects" and doc["id"] == DEMO_CREDIT_PROJECT:
                    doc["carbon"] = {**(doc.get("carbon") or {}), "intent": "yes"}
                if r["tbl"] == "plots" and r["parent"] == DEMO_CREDIT_PROJECT:
                    doc["in_carbon_area"] = True
                store.put(r["tbl"], doc, r["parent"])
        elif r["tbl"] == "plots" and species.key(old) == species.DEFAULT and old.get("assessment_key") != doc["assessment_key"] and all(old.get(k) == doc[k] for k in ("planting_date", "polygon")):
            store.update("plots", r["id"], assessment_key=doc["assessment_key"], site_info=doc["site_info"], assessment_status="done")
    if new:
        store.put("settings", dict(id="real_sites_added"))


if __name__ == "__main__":
    store.init()
    try:
        add_real_sites()
    except Exception as e:   # the app still works without them, and the next start tries again
        print("Could not add the real sites:", e, flush=True)
    for pl in store.all("plots"):  # jobs do not survive a restart
        if pl.get("assessment_status") == "running":
            store.update("plots", pl["id"], assessment_status="none")
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8790
    host = os.environ.get("HOST", "127.0.0.1")
    signal.signal(signal.SIGTERM, lambda *_: os._exit(0))   # container stop; every change is already saved
    print(f"Running on http://localhost:{port}", flush=True)
    ThreadingHTTPServer((host, port), Handler).serve_forever()
