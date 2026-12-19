"""Printable results report for one plot or a whole project. One self-contained HTML page; the browser saves it as PDF."""
from __future__ import annotations

import datetime as dt
import math
from html import escape as esc

import carbon
import risks
import species
from geofiles import area_ha, centroid

VERDICT = {"too_wet": "Too wet for mangroves here", "too_dry": "Too dry for mangroves here",
           "in_band": "Flooding matches nearby natural stands", "no_reference": "Not enough to judge flooding here",
           "low_edge": "At the lower edge for mangroves", "high_edge": "At the upper edge for mangroves"}
COLOR = {"too_wet": "#1c548c", "too_dry": "#705a08", "in_band": "#2e6e40", "no_reference": "#55666a",
         "low_edge": "#1c548c", "high_edge": "#705a08"}
LEVEL = {"low": "Low", "moderate": "Moderate", "high": "High"}
STATUS = {"ok": "OK", "watch": "Watch", "high": "High", "unknown": "Not assessed"}
CANOPY = {"visible": "Canopy is visible from space.", "faint": "A faint gain in greenness, possibly young plants.",
          "none": "No canopy visible from space. Seedlings are too small to see in the first few years, so this is not proof of failure.",
          "unknown": "Not enough clear passes after planting to say."}

CSS = """
*{box-sizing:border-box}body{font:15px/1.5 "Hanken Grotesk",system-ui,sans-serif;color:#17262a;background:#fff;margin:0 auto;max-width:860px;padding:40px 32px 60px}
h1{font-size:36px;font-weight:400;letter-spacing:-.02em;line-height:1.1;margin:0 0 6px}h2{font-size:21px;font-weight:500;margin:38px 0 10px}h3{font-size:15px;font-weight:600;margin:20px 0 4px}
p{margin:0 0 10px;max-width:72ch}.muted{color:#55666a}.small{font-size:13px}
table{width:100%;border-collapse:collapse;font-size:14px}th{text-align:left;font-weight:500;color:#55666a}th,td{padding:7px 10px 7px 0;border-bottom:1px solid #d3dcd9;vertical-align:top}.n{text-align:right;font-variant-numeric:tabular-nums}
.credits{display:grid;grid-template-columns:1fr 1fr;gap:40px;margin:12px 0 8px}.credits>div{border-top:2px solid #17262a;padding-top:10px}.credits .none{border-color:#b9c6c3}
.fig{font-size:34px;font-weight:300;letter-spacing:-.02em;line-height:1.15;font-variant-numeric:tabular-nums}.fig small{font-size:15px;letter-spacing:0}
.plot{border-top:1px solid #17262a;margin-top:40px;padding-top:4px}.verdict{font-size:20px;font-weight:500;margin:0 0 4px}
.facts{display:flex;flex-wrap:wrap;gap:14px 44px;margin:20px 0 0}.facts dt{color:#55666a;font-size:13px}.facts dd{margin:0;font-size:19px;font-variant-numeric:tabular-nums}
.corners{columns:3 220px;margin:4px 0 8px;padding-left:22px;font-size:14px;font-variant-numeric:tabular-nums}.corners li{break-inside:avoid;padding:2px 0}
.two{display:grid;grid-template-columns:300px 1fr;gap:28px;margin:16px 0}.two svg{width:100%;height:auto;display:block;border:1px solid #d3dcd9}
.key{font-size:12px;color:#55666a;margin-top:6px}.key i{display:inline-block;width:10px;height:10px;margin:0 5px 0 0}.key span{margin-right:12px;white-space:nowrap}
.bar{position:sticky;top:0;background:#fff;display:flex;gap:16px;align-items:center;padding:10px 0;margin-bottom:24px;border-bottom:1px solid #d3dcd9}
button{font:inherit;font-weight:500;background:#86288f;color:#fff;border:0;border-radius:999px;padding:9px 20px;cursor:pointer}button:focus-visible{outline:2px solid #17262a;outline-offset:2px}
@media print{.bar{display:none}body{padding:0;max-width:none}h2,h3{break-after:avoid}tr,.two,.credits{break-inside:avoid}.project .plot{break-before:page;margin-top:0}*{print-color-adjust:exact;-webkit-print-color-adjust:exact}@page{margin:16mm}}
@media(max-width:640px){.two,.credits{grid-template-columns:1fr}}
"""


def _date(d):
    try:
        x = dt.date.fromisoformat(d)
        return f"{x.day} {x:%b %Y}"
    except (TypeError, ValueError):
        return "–"


def _t(q):
    return "–" if q is None else f"{q:,.1f}" if 0 < q < 10 else f"{q:,.0f}"


def _pct(v):
    return f"{round(v * 100)}%"


def _ll(lon, lat):
    return f"{abs(lat):.5f}° {'N' if lat >= 0 else 'S'}, {abs(lon):.5f}° {'E' if lon >= 0 else 'W'}"


def _corners(p):
    """Every corner of the plot in order, without the repeated closing point."""
    ring = [tuple(c[:2]) for c in p["polygon"]]
    if len(ring) > 1 and ring[0] == ring[-1]:
        ring = ring[:-1]
    if len(ring) > MAX_CORNERS:
        return f'<h3>Boundary coordinates</h3><p>This boundary has {len(ring)} corners. Use the KML export for the full list.</p>'
    return ('<h3>Boundary coordinates</h3><ol class="corners">' + "".join(f"<li>{_ll(*c)}</li>" for c in ring)
            + '</ol><p class="small muted">Latitude and longitude in decimal degrees, WGS 84.</p>')


MAX_CORNERS = 60


def _map(plot, a):
    """The flooding map cropped around the plot, with the plot outline on top."""
    ov = a.get("overlay")
    if not ov:
        return ""
    (s, w), (n, e) = ov["bounds"]
    k = math.cos(math.radians((s + n) / 2))
    X, Y = (lambda lon: (lon - w) * k * 1e5), (lambda lat: (n - lat) * 1e5)
    xs, ys = [X(p[0]) for p in plot["polygon"]], [Y(p[1]) for p in plot["polygon"]]
    half = max(max(xs) - min(xs), max(ys) - min(ys)) / 2 * 1.4 + 700     # 1 unit is about 1.1 m
    cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
    ring = " ".join(f"{x:.1f},{y:.1f}" for x, y in zip(xs, ys))
    m = a.get("move") if a.get("verdict") in ("too_wet", "too_dry") else None
    dot = (f'<circle cx="{X(m["lon"]):.1f}" cy="{Y(m["lat"]):.1f}" r="{half * .03:.1f}" fill="#fff" stroke="#17262a" stroke-width="{half * .012:.1f}"/>' if m else "")
    return (f'<div><svg viewBox="{cx - half:.1f} {cy - half:.1f} {2 * half:.1f} {2 * half:.1f}" role="img" aria-label="Flooding map around {esc(plot["name"])}">'
            f'<image href="{ov["url"]}" x="0" y="0" width="{X(e):.1f}" height="{Y(s):.1f}" preserveAspectRatio="none" style="image-rendering:pixelated"/>'
            f'<polygon points="{ring}" fill="none" stroke="#17262a" stroke-width="{half * .016:.1f}"/>{dot}</svg>'
            '<div class="key"><span><i style="background:#d6be8c"></i>Rarely wet</span><span><i style="background:#1c548c"></i>Often wet</span>'
            '<span><i style="background:#2e6e40"></i>Natural stands</span>' + ("<span>White dot: suggested ground</span>" if m else "") + "</div></div>")


def _action(a):
    m, v = a.get("move"), a["verdict"]
    if a.get("basis") == "tide":
        src = species.get(a.get("species"))["source"]
        todo = {"too_wet": "Raise the bed or plant further upshore.", "low_edge": "Survey the ground height before planting, and consider raising the bed.",
                "in_band": "Flooding is unlikely to be the problem. Check substrate, waves and grazing on site.",
                "high_edge": "Survey the ground height before planting, and consider a feeder channel.", "too_dry": "Dig a feeder channel or plant closer to the tide."}[v]
        return f"{todo} {risks.why_no_verdict(a)} So the plot was compared with the tide. {risks.tide_finding(a)} ({src['name']}, {src['url'].removeprefix('https://')}. Tides: Open-Meteo.)"
    if v == "too_wet":
        return (f"Plant further upshore. The nearest bare ground that floods like the natural stands is about {m['distance_m']} m to the {m['direction']}." if m
                else "No bare ground within 1.5 km floods like the natural stands. Raising the bed with sediment is the remaining option.")
    if v == "too_dry":
        return ((f"Move toward the tide. The nearest bare ground that floods like the natural stands is about {m['distance_m']} m to the {m['direction']}. " if m else "")
                + ("Digging a feeder channel is another option." if m
                   else "No bare ground within 1.5 km floods like the natural stands. Digging a feeder channel is the remaining option."))
    if v == "in_band":
        return "Flooding is unlikely to be the cause of failure. Check substrate, waves, sediment burial, barnacles and grazing on site."
    return f"{risks.why_no_verdict(a)} A tide gauge or water-level logger on the plot would settle it."


def _why_excluded(p):
    if p.get("purpose") == "permit":
        return "planted under a permit or law, so unlikely to qualify"
    if p.get("purpose") == "control":
        return "a control plot, kept unplanted as baseline evidence"
    return None if p.get("in_carbon_area", True) else "left out of the carbon area"


def _credits(project, plots, events, rate, plot=None):
    est = carbon.estimate(plots, **(project.get("estimate_inputs") or {}), for_credits=carbon.crediting(project))
    act = carbon.actuals(events)
    intent = (project.get("carbon") or {}).get("intent") == "yes"
    if est["tco2e"] is None:
        why = _why_excluded(plot) if plot else None
        pot = f'<p class="fig">None</p><p>{"This plot is " + why if why else "No plot counts toward carbon"}.</p>'
    else:
        pot = (f'<p class="fig">{_t(est["tco2e"])} <small>tCO2e over {est["years"]} years</small></p>'
               f'<p>About USD {carbon.round_2sf(est["tco2e"] * rate):,.0f} at USD {rate:,.2f} per tonne, before project and audit costs. An estimate, not verified.'
               + (" It covers the full period, including credits already issued." if act["issued"] and not plot else "")
               + ("" if intent else " The project is not marked for carbon offsets.") + "</p>")
    scope = " for the whole project. Registries issue credits to projects, not single plots" if plot else ""
    if act["issued"]:
        real = f'<p class="fig">{_t(act["issued"])} <small>tCO2e issued</small></p><p>USD {act["issued_usd"]:,.0f} at the rate recorded with each entry{scope}.</p>'
    elif act["verified"]:
        real = f'<p class="fig">0 <small>tCO2e issued</small></p><p>{_t(act["verified"])} tCO2e verified and waiting for issuance{scope}.</p>'
    else:
        real = f'<p class="fig">0 <small>tCO2e issued</small></p><p>No verified or issued credits are recorded{scope}.</p>'
    h = (f'<h2>Carbon credits</h2><div class="credits"><div><h3 style="margin-top:0">Potential</h3>{pot}</div>'
         f'<div class="{"" if act["issued"] else "none"}"><h3 style="margin-top:0">Actual</h3>{real}</div></div>')
    if act["issued"] or act["verified"]:
        h += ('<table><thead><tr>' + "".join(f'<th class="n">{x}</th>' for x in ("Verified", "Issued", "Sold", "Retired")) + "</tr></thead><tbody><tr>"
              + "".join(f'<td class="n">{_t(act[k])} tCO2e</td>' for k in ("verified", "issued", "sold", "retired")) + "</tr></tbody></table>")
    if est["tco2e"] is not None:
        how = (f"{est['planted']:,} saplings at {est['survival_pct']:g}% survival leaves about {est['alive']:,} trees and {est['cover_pct']:g}% crown cover at year {est['years']}."
               if est["cover_default"] else f"Crown cover of {est['cover_pct']:g}% at year {est['years']} was entered by the user and implies about {est['alive']:,} trees.")
        if est["assumed_plots"] and est["cover_default"]:
            how += f" No sapling count was given for {esc(', '.join(est['assumed_plots']))}, so 2,500 per hectare is assumed."
        h += f'<p class="small muted" style="margin-top:10px">{how} Trees hold {_t(est["biomass_tco2e"])} tCO2e and soil {_t(est["soil_tco2e"])} tCO2e.</p>'
    return h


def _plot(p, a, risk, est=None, heading=True):
    facts = [("Species", species.label(species.key(p))), ("Plot size", f"{area_ha(p['polygon']):,.2f} ha"), ("Centre", _ll(*centroid(p["polygon"])))]
    if p.get("planting_date"):
        facts.append(("Planting planned" if p["planting_date"] >= dt.date.today().isoformat() else "Planted", _date(p["planting_date"])))
    if p.get("sapling_count") is not None:
        facts.append(("Saplings", f"{p['sapling_count']:,}"))
    if p.get("sapling_age_months") is not None:
        facts.append(("Sapling age at planting", f"{p['sapling_age_months']:g} months"))
    h = f'<section class="plot"><h2 style="margin-top:14px">{esc(p["name"])}</h2>' if heading else "<section>"
    h += '<dl class="facts">' + "".join(f"<div><dt>{k}</dt><dd>{v}</dd></div>" for k, v in facts) + "</dl>"
    h += "<h3>Flooding result</h3>" if heading else "<h2>Flooding result</h2>"
    if not a:
        return h + "<p>This plot has not been assessed yet.</p>" + _corners(p) + "</section>"
    band = a.get("reference_band")
    h += (f'<p class="verdict" style="color:{COLOR[a["verdict"]]}">{"At the right tide height for mangroves" if a.get("basis") == "tide" and a["verdict"] == "in_band" else VERDICT[a["verdict"]]}</p><div class="two">{_map(p, a)}<div>'
          f'<table><tbody><tr><td>This plot was flooded on</td><td class="n">{_pct(a["site_F"])} of passes</td></tr>'
          + (f'<tr><td>Nearby natural stands</td><td class="n">{_pct(band[0]) if _pct(band[0]) == _pct(band[1]) else _pct(band[0]) + " to " + _pct(band[1])} of passes</td></tr>' if band else "")
          + (f'<tr><td>Natural stands compared</td><td class="n">{a.get("reference_patches", 0)}</td></tr>' if band else "")
          + f'<tr><td>Clear satellite passes</td><td class="n">{a["passes_used"]}</td></tr>'
          f'<tr><td>Imagery period</td><td class="n">{_date(a["pre_start"])} to {_date(a.get("window_end") or a["planted"])}</td></tr>'
          + (f'<tr><td>Green cover before planting</td><td class="n">{a["green_before_pct"]:g}%</td></tr>'
             if a.get("green_before_pct") is not None and (a.get("years_since_planting") or 0) >= 1 else "")
          + (f'<tr><td>Green cover now</td><td class="n">{a["green_cover_pct"]:g}%</td></tr>' if a.get("green_cover_pct") is not None else "")
          + f'</tbody></table><h3>What to do</h3><p>{_action(a)}</p>'
          + ("<p>Close call: the plot sits near the edge of the natural range, so a tide survey could change this verdict.</p>" if a.get("borderline") and a.get("basis") != "tide" else "")
          + "</div></div>")
    on = [r for r in risk["risks"] if r["enabled"]]
    known, todo = [r for r in on if r["status"] != "unknown"], [r for r in on if r["status"] == "unknown"]
    score = f'{risk["score"]} out of 100, {LEVEL[risk["level"]].lower()} risk' if risk.get("level") else "not available"
    h += (f'<h3>Screening score: {score}</h3><table><thead><tr><th>Risk</th><th>Status</th><th>Why</th></tr></thead><tbody>'
          + "".join(f'<tr><td>{esc(r["name"])}</td><td>{STATUS[r["status"]]}</td><td>{esc(r["reason"])}</td></tr>' for r in known) + "</tbody></table>")
    if todo:
        h += f'<p class="small muted" style="margin-top:8px">Not assessed: {esc(", ".join(r["name"].lower() for r in todo))}.</p>'
    if p.get("planting_date") and p["planting_date"] < dt.date.today().isoformat() and a.get("canopy_seen"):
        h += f'<h3>Since planting</h3><p>{CANOPY[a["canopy_seen"]]}</p>'
    return h + _corners(p) + "</section>"


def build(project, rows, events, rate, plot_id=None):
    """rows: [(plot, assessment or None, risk)]. With plot_id, only that plot is reported."""
    one = next((r for r in rows if r[0]["id"] == plot_id), None) if plot_id else None
    shown = [one] if one else rows
    plots = [r[0] for r in shown]
    inputs = dict(project.get("estimate_inputs") or {}, for_credits=carbon.crediting(project))
    title = f"{one[0]['name']}: plot report" if one else f"{project['name']}: project report"
    ha = sum(area_ha(p["polygon"]) for p in plots)
    sub = (f"Part of {esc(project['name'])}, {esc(project.get('region') or '')}" if one
           else f"{esc(project.get('region') or '')}, {len(plots)} plot{'' if len(plots) == 1 else 's'}")
    h = [f'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{esc(title)}</title>'
         '<link href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@300;400;500;600&display=swap" rel="stylesheet">'
         f'<style>{CSS}</style></head><body class="{"single" if one else "project"}">'
         '<div class="bar"><button onclick="window.print()">Save as PDF</button><span class="muted small">Opens the print window. Choose "Save as PDF" as the printer.</span></div>'
         f'<h1>{esc(one[0]["name"] if one else project["name"])}</h1><p class="muted">{sub}. Tidewise report, {_date(dt.date.today().isoformat())}.</p>']
    if one:
        h.append(_plot(*one, heading=False))
        h.append(_credits(project, plots, events, rate, one[0]))
    else:
        if rows:
            pts = [c for p in plots for c in p["polygon"]]
            x, y = [c[0] for c in pts], [c[1] for c in pts]
            h.append(f'<dl class="facts"><div><dt>Total plot size</dt><dd>{ha:,.2f} ha</dd></div>'
                     f'<div><dt>South-west limit</dt><dd>{_ll(min(x), min(y))}</dd></div><div><dt>North-east limit</dt><dd>{_ll(max(x), max(y))}</dd></div></dl>')
        h.append(_credits(project, plots, events, rate))
        if rows:
            h.append('<h2>Plots</h2><table><thead><tr><th>Plot</th><th class="n">Size</th><th>Centre</th><th class="n">Saplings</th><th>Flooding result</th><th>Risk</th><th class="n">Potential tCO2e</th></tr></thead><tbody>')
            for p, a, r in rows:
                e = carbon.estimate([p], **inputs)["tco2e"]
                h.append(f'<tr><td>{esc(p["name"])}</td><td class="n">{area_ha(p["polygon"]):,.2f} ha</td><td>{_ll(*centroid(p["polygon"])).replace(", ", "<br>")}</td><td class="n">{format(p["sapling_count"], ",") if p.get("sapling_count") is not None else "–"}</td>'
                         f'<td>{VERDICT[a["verdict"]] if a else "Not assessed"}</td><td>{LEVEL.get(r.get("level"), "–")}</td><td class="n">{_t(e) if e is not None else "Excluded"}</td></tr>')
            h.append("</tbody></table>")
            ex = [f"{esc(p['name'])} is {_why_excluded(p)}" for p in plots if _why_excluded(p)]
            if ex:
                h.append(f'<p class="small muted" style="margin-top:8px">{". ".join(ex)}.</p>')
        c = project.get("carbon") or {}
        if c.get("intent") == "yes":
            name = next((m["name"] for m in carbon.METHODOLOGIES if m["id"] == c.get("methodology")), c.get("methodology") or "Not chosen")
            stage = next((s["name"] for s in carbon.STAGES if events and s["key"] == events[-1]["stage"]), "Nothing recorded yet")
            h.append(f'<h2>Registration</h2><table><tbody><tr><td>Methodology</td><td>{esc(name)}</td></tr><tr><td>Registry</td><td>{esc(" ".join(filter(None, [c.get("registry"), c.get("registry_project_id")])) or "Not registered")}</td></tr>'
                     f'<tr><td>Current stage</td><td>{esc(stage)}</td></tr></tbody></table>')
            flags = carbon.red_flags(project.get("answers") or {}, [dict(p, assessment=a) for p, a, _ in rows])
            if flags:
                h.append("<h3>Issues to resolve</h3><ul>" + "".join(f"<li>{esc(f['text'])}</li>" for f in flags) + "</ul>")
            if events:
                kinds = {"estimated": "Estimated", "entered": "Entered by user", "verified": "Verified", "issued": "Issued"}
                h.append('<h3>Progress record</h3><table><thead><tr><th>Date</th><th>Step</th><th class="n">tCO2e</th><th>Basis</th><th class="n">USD per tonne</th><th>Evidence</th></tr></thead><tbody>'
                         + "".join(f'<tr><td>{_date(e.get("date"))}</td><td>{esc(e.get("step") or "")}</td><td class="n">{_t(e.get("tco2e"))}</td><td>{kinds.get(e.get("kind"), "–")}</td>'
                                   f'<td class="n">{format(e["rate_usd"], ",.2f") if e.get("rate_usd") is not None else "–"}</td><td>{esc(" ".join(filter(None, [e.get("evidence_type"), e.get("evidence")])))}</td></tr>' for e in events)
                         + "</tbody></table>")
        h += [_plot(*r) for r in rows]
    h.append('<h2>How to read this report</h2><p class="small">Flooding is the share of clear Sentinel-2 satellite passes in which the ground was under water, compared with bare ground around nearby natural mangroves (ESA WorldCover 2021). '
             "It is a relative measure, not hours of flooding, and has not been tied to a tide gauge. The screening score is an aid, not a prediction of survival.</p>"
             '<p class="small">Potential credits are estimated from saplings planted, survival and biomass measured in 2- to 35-year-old plantings at Mubarraz Island, Abu Dhabi (Marine and Freshwater Research 76(17), MF24060), '
             "plus the VM0033 v2.1 soil default where crown cover passes 15%. Crown growth is an assumption. Leakage, methane, uncertainty and buffer deductions are not taken off. "
             "Actual credits count only quantities recorded as confirmed by a report. Only a registry can issue credits.</p>"
             '<p class="small muted">Contains modified Copernicus Sentinel data and ESA WorldCover 2021.</p></body></html>')
    return "".join(h)
