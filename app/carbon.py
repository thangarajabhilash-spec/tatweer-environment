"""Carbon side: methodologies, questionnaire, red flags, indicative estimate, credit stages and the PD draft.
Sources and versions: docs/methodology-requirements.md (compiled 14 Dec 2026). Nothing here is carbon-market advice."""
from __future__ import annotations

import datetime as dt
import math

import species
from geofiles import area_ha, centroid

METHODOLOGIES = [
    dict(id="VM0033-2.1", program="Verra VCS", name="VM0033 Tidal Wetland and Seagrass Restoration, v2.1",
         status="Active (since Sep 2023)",
         fit="Planting mangroves on a tidal flat fits its definition of restoration (converting one wetland type to another).",
         watch="v3.0 is in revision. Once released, v2.1 closes to new projects 12 months later."),
    dict(id="VM0033-3.0", program="Verra VCS", name="VM0033 v3.0 (draft)", status="In revision, not usable yet",
         fit="Sets baselines from satellite control plots matched on tidal range and elevation, close to what this tool measures.",
         watch="Draft allows afforesting mudflats only if they exist because of human activity, with 10+ years of evidence."),
    dict(id="GS-BCFW-1.0", program="Gold Standard", name="Gold Standard mangrove methodology v1.0 (Blue Carbon and Freshwater Wetlands)",
         status="Active",
         fit="Only for areas that were previously wetland or mangrove.",
         watch="Mud flats are listed as an ineligible ecosystem. Most never-mangrove Gulf flats will not qualify."),
]
REGISTRIES = ["Verra Registry", "Gold Standard Impact Registry", "UAE National Carbon Credits Registry", "Other"]

STAGES = [
    dict(key="pre_registration", name="Pre-registration",
         steps=["Feasibility screened", "Methodology chosen", "PDD draft exported", "Stakeholder consultation held", "Auditor (VVB) contracted"]),
    dict(key="registration", name="Registration",
         steps=["Listed on registry (under development)", "Validation started", "Validation completed", "Registration requested", "Registered"]),
    dict(key="audit", name="Audit and verification",
         steps=["Monitoring started", "Monitoring report submitted", "Site visit completed", "Auditor findings raised", "Findings closed"]),
    dict(key="verified", name="Verification completed",
         steps=["Verification report issued", "Registry review passed"]),
    dict(key="issued", name="Credits issued",
         steps=["Credits issued", "Credits sold", "Credits retired"]),
]
EVIDENCE_TYPES = ["Not attached yet", "Registry listing", "PDD draft", "Validation report", "Monitoring report",
                  "Verification report", "Issuance record", "Contract or invoice"]

# Reference rates. There is no free live feed for blue carbon prices, so each one carries its date.
RATES = [
    dict(id="platts-2025-08", usd=29.30, name="Platts Blue Carbon benchmark", date="2025-08-28",
         url="https://www.spglobal.com/energy/en/news-research/latest-news/energy-transition/082825-platts-blue-carbon-credit-price-at-record-high-amid-strong-demand-limited-supply-for-dbc-1"),
    dict(id="qci-2026-07", usd=36.50, name="Thai mangrove credit tokens, first trading day", date="2026-07-20",
         url="https://www.qcintel.com/carbon/article/digital-mangrove-credits-settle-at-36-5-t-during-first-trading-day-69221.html"),
]
STAGE_KEYS = [s["key"] for s in STAGES]

DK = "Don't know yet"


def sel(key, label, *options):
    return dict(key=key, label=label, type="select", options=[*options, DK])


def num(key, label, unit="", lo=0, hi=None):
    return dict(key=key, label=label, type="number", unit=unit, min=lo, max=hi)


def txt(key, label):
    return dict(key=key, label=label, type="text")


Q = [  # id, section, short title, fields (empty = computed by the tool, nothing to fill in)
    (1, "Site and boundary", "Plots and boundary", []),
    (2, "Site and boundary", "Land and carbon rights", [
        sel("tenure", "Who holds the land or seabed?", "Owned by the proponent", "Government land, permit held", "Leased or under concession", "Not secured yet"),
        sel("rights", "Are the carbon rights in writing?", "Yes", "Being negotiated", "No")]),
    (3, "Site and boundary", "Flooding against natural stands", []),
    (4, "Site and boundary", "Tide and soil data", [
        sel("datum", "Tide or datum survey on site", "Tide gauge", "GNSS or level survey", "Both", "None yet"),
        sel("soil", "Soil data", "Type and depth", "Type only", "None yet")]),
    (7, "Eligibility", "Mangrove history", [
        sel("past", "Was the area mangrove at any time since 1996?", "Yes, all of it", "Yes, part of it", "No"),
        sel("cleared", "Native vegetation cleared in the last 10 years?", "No", "Yes")]),
    (8, "Eligibility", "Why the ground is bare", [
        sel("origin", "Main reason", "Naturally bare", "Dredging", "Reclamation", "Causeway or road", "Mangrove clearing")]),
    (10, "Eligibility", "Current use and planning", [
        sel("use", "Use the project would displace", "None", "Fishing", "Grazing", "Recreation", "Aquaculture"),
        sel("plan", "Government mangrove recovery plan covers the site?", "Yes", "No")]),
    (11, "Eligibility", "Excluded practices", [
        sel("practice", "Will the project do any of these?", "None of these", "Lower the water table", "Burn organic soil", "Use nitrogen fertiliser")]),
    (12, "Planting", "Species and source", [
        sel("species", "Species", *[species.label(k) for k in species.SPECIES], "Mixed species"),
        sel("source", "Planting material", "Nursery saplings", "Propagules", "Drone-dropped seed"),
        num("phases", "Planting phases", "", 1, 20)]),
    (13, "Planting", "Earthworks", [
        sel("works", "Earthworks planned", "None", "Channel excavation", "Berm removal", "Raising the bed with sediment")]),
    (15, "Additionality", "Legal requirement", [
        sel("required", "Is the planting required by law, permit or contract?", "No", "Yes, permit or EIA condition", "Yes, offset obligation", "Yes, concession or law")]),
    (30, "Additionality", "Without carbon revenue", [
        sel("without", "Would the planting still happen?", "No", "Only part of it, or later", "Yes, in full")]),
    (16, "Additionality", "Funding gap and barrier", [
        num("share", "Share of cost that carbon revenue must cover", "%", 0, 100),
        sel("barrier", "Main barrier without carbon revenue", "Cost", "Technical know-how", "Seedlings or equipment", "Institutional or permits", "No barrier")]),
    (31, "Additionality", "Common practice", [
        sel("common", "Similar planting within the region without carbon finance?", "None known", "Yes, government-funded", "Yes, privately funded")]),
    (17, "Additionality", "Natural recruitment", []),
    (18, "Carbon estimate", "Crown cover and quantity", []),
    (19, "Carbon estimate", "Field data", [
        sel("field", "Measurements available", "None yet", "Soil cores", "Biomass plots", "Soil cores and biomass plots")]),
    (20, "Carbon estimate", "Commitment", [
        num("longevity", "Project longevity", "years", 1, 100)]),
    (23, "Permanence", "Room to move as the sea rises", [
        sel("landward", "What is behind the site?", "Open land", "Road or seawall", "Buildings"),
        sel("accretion", "Sediment accretion data", "Measured on site", "Published regional rates", "None yet")]),
    (24, "Permanence", "Other threats", [
        sel("threat", "Biggest threat", "None known", "Storms", "Oil spills", "Dredging", "Zoning change", "Grazing")]),
    (25, "Safeguards", "Stakeholder consultation", [
        sel("consult", "Status", "Not started", "Planned", "Held", "Complete, with grievance process")]),
    (26, "Safeguards", "Protected habitat", [
        sel("habitat", "Overlap with", "None known", "Protected area", "Seagrass or dugong habitat", "Bird feeding flats", "Ramsar site")]),
    (27, "Safeguards", "Benefits beyond carbon", [
        sel("sdg", "Main Sustainable Development Goal", "SDG 14 Life below water", "SDG 15 Life on land", "SDG 8 Decent work", "SDG 11 Sustainable cities")]),
    (28, "Program", "Other claims on this area", [
        sel("claim", "Already claimed under another program?", "No", "Yes"),
        sel("art6", "Article 6 authorisation", "Not needed", "Applied for", "Granted")]),
    (29, "Program", "Who is responsible", [
        txt("proponent", "Project proponent (organisation)"),
        sel("vvb", "Auditor (VVB)", "Not chosen", "Shortlisted", "Contracted")]),
]
QUESTIONS = [dict(id=i, section=s, title=t, fields=f) for i, s, t, f in Q]


def suggest(plots):
    """Field defaults the tool can work out. Shown as preselected; the proponent can change any of them."""
    out = {}
    plots = [p for p in plots if p.get("in_carbon_area", True) and p.get("purpose") != "permit"] or plots
    with_a = [p["assessment"] for p in plots if p.get("assessment")]
    if any((a.get("plot_mangrove_pct") or 0) >= 5 for a in with_a):
        out["7"] = {"past": "Yes, part of it"}
    purposes = {p.get("purpose") for p in plots if p.get("purpose")}
    if purposes:
        out["15"] = {"required": "Yes, permit or EIA condition" if "permit" in purposes else "No"}
    ages = [p["sapling_age_months"] for p in plots if p.get("sapling_age_months") is not None]
    if ages:
        out["12"] = {"source": "Propagules" if max(ages) == 0 else "Nursery saplings"}
    kinds = {p["species"] for p in plots if p.get("species")}
    if kinds:
        out.setdefault("12", {})["species"] = species.label(*kinds) if len(kinds) == 1 else "Mixed species"
    return out


def merged(answers, plots):
    """Saved fields over suggested ones, as {question id: {field: value}}."""
    sug = suggest(plots)
    out = {}
    for q in QUESTIONS:
        k = str(q["id"])
        saved = (answers.get(k) or {}).get("fields") or {} if isinstance(answers.get(k), dict) else {}
        f = {**sug.get(k, {}), **{x: y for x, y in saved.items() if y not in (None, "")}}
        if f:
            out[q["id"]] = f
    return out


def prefill(project, plots):
    """Answers the tool can draft from its own data. The proponent confirms or edits them."""
    with_a = [p for p in plots if p.get("assessment")]
    lines = []
    for p in plots:
        c = centroid(p["polygon"])
        n = f", {p['sapling_count']:,} saplings" if p.get("sapling_count") else ""
        lines.append(f"{p['name']}: {area_ha(p['polygon']):.2f} ha{n}, centroid {c[1]:.5f} N, {c[0]:.5f} E")
    pre = {1: "; ".join(lines) + "." if plots else ""}
    if with_a:
        parts, rec = [], []
        for p in with_a:
            a = p["assessment"]
            band = a.get("reference_band")
            parts.append(f"{p['name']}: flooded on {round(a['site_F'] * 100)}% of {a['passes_used']} clear passes"
                         + (f", natural stands {round(band[0] * 100)}–{round(band[1] * 100)}%" if band else ", no stand within 3 km to compare"))
            mp = a.get("plot_mangrove_pct")
            rec.append(f"{p['name']}: {a.get('reference_patches', 0)} natural stands nearby"
                       + (f", {mp:g}% of the plot already mangrove" if mp is not None else ""))
        pre[3] = "; ".join(parts) + "."
        pre[17] = "; ".join(rec) + " (ESA WorldCover 2021)." + (
            " Mangrove already on a plot weakens additionality." if any((p["assessment"].get("plot_mangrove_pct") or 0) >= 5 for p in with_a) else "")
    return pre


def red_flags(answers, plots=()):
    """Answers that block or weaken a methodology route."""
    f = merged(answers, plots)
    g = lambda q, k: f.get(q, {}).get(k, "")
    flags = []
    add = lambda q, level, text: flags.append(dict(q=q, level=level, text=text))
    if g(15, "required").startswith("Yes"):
        add(15, "blocker", "Planting required by law or permit fails regulatory surplus. The UAE is high-income, so any mandate counts.")
    if g(30, "without").startswith("Yes"):
        add(30, "blocker", "Planting that would happen in full without carbon revenue is not additional.")
    if g(11, "practice") not in ("", "None of these", DK):
        add(11, "blocker", "Lowering water tables, burning organic soil or nitrogen fertiliser makes VM0033 inapplicable.")
    if g(28, "claim") == "Yes":
        add(28, "blocker", "The same area cannot be credited twice. Resolve the existing claim first.")
    if g(31, "common").startswith("Yes"):
        add(31, "warning", "Similar planting already happens without carbon finance. Expect the auditor to question common practice.")
    if g(8, "origin") == "Naturally bare":
        add(8, "warning", "A naturally bare flat may not qualify under the VM0033 v3.0 draft. Ask Verra before relying on it.")
    if g(7, "past") == "No":
        add(7, "warning", "Never mangrove: Gold Standard's mangrove methodology will likely not apply.")
    if g(7, "cleared") == "Yes":
        add(7, "warning", "Native vegetation cleared in the last 10 years can make a project ineligible.")
    try:
        if float(g(20, "longevity") or 40) < 40:
            add(20, "warning", "Project longevity under 40 years does not meet the requirement noted in our methodology review.")
    except ValueError:
        pass
    return flags


# --- Estimate from the number of saplings -------------------------------------------------------------
# Mubarraz Island, Abu Dhabi (Marine & Freshwater Research 76(17), MF24060): biomass carbon and tree density
# by stand age: 2 years 9 t C/ha at 24,000 trees/ha; 35 years 209 t C/ha at 8,655 trees/ha.
KG_C_2Y, KG_C_35Y = 9000 / 24000, 209000 / 8655
GROWTH = math.log(KG_C_35Y / KG_C_2Y) / math.log(35 / 2)
NATURAL_CAP = 62.0          # t C/ha, mean biomass of 18 natural UAE sites (Schile et al. 2017, cited in the same paper)
SURVIVAL = 26               # %, about 30 years of planting at Mubarraz (Erftemeijer et al. 2021)
ASSUMED_DENSITY = 2500      # saplings/ha when no count is given (2 m spacing): an assumption
# Crown area: 35-year stands were near-complete closure at 8,655 trees/ha. Taking that as 90% cover with randomly
# placed crowns gives 2.7 m2 per tree. Growth to that size is taken as linear. Both steps are assumptions.
CROWN_35Y = -math.log(0.1) * 1e4 / 8655
SOIL_T_C = 1.46             # t C/ha/yr, VM0033 v2.1 default at 50% crown cover or more


def round_2sf(x):
    return float(f"{x:.2g}")


def tree_kg_c(age):
    return KG_C_35Y * (max(age, 0.01) / 35) ** GROWTH


def crown_m2(age):
    return CROWN_35Y * min(1, age / 35)


def soil_factor(cover):
    return 0 if cover < 15 else 1 if cover >= 50 else (cover - 15) / 35


def estimate(plots, cover_pct=None, years=20, survival_pct=None):
    """Indicative tCO2e from saplings planted: surviving trees x carbon per tree at that age, plus the VM0033 soil
    default once crown cover passes 15%. A cover typed by the user sets the number of surviving trees instead.
    Before leakage, methane, uncertainty and buffer deductions."""
    use = [p for p in plots if p.get("in_carbon_area", True) and p.get("purpose") != "permit"]
    years = min(100, max(1, int(float(years or 20))))
    surv = SURVIVAL if survival_pct in (None, "") else min(100.0, max(0.0, float(survival_pct)))
    over = None if cover_pct in (None, "") else min(95.0, max(0.0, float(cover_pct)))
    ha = planted = alive = biomass = soil = covered = 0.0
    assumed = []
    for p in use:
        a = area_ha(p["polygon"])
        if a <= 0:
            continue
        n = p.get("sapling_count")
        if n is None:
            n = round(round(a, 2) * ASSUMED_DENSITY)
            assumed.append(p["name"])
        per_ha = n * surv / 100 / a
        if over is not None:
            per_ha = -math.log(1 - over / 100) * 1e4 / crown_m2(years)
        cov = lambda t: 100 * (1 - math.exp(-per_ha * crown_m2(t) / 1e4))
        ha += a
        planted += n
        alive += per_ha * a
        biomass += min(NATURAL_CAP, per_ha * tree_kg_c(years) / 1000) * a * 44 / 12
        soil += sum(soil_factor(cov(t)) for t in range(1, years + 1)) * SOIL_T_C * a * 44 / 12
        covered += cov(years) * a
    return dict(area_ha=round(ha, 2), plots=len(use), years=years, survival_pct=surv, survival_default=survival_pct in (None, ""),
                cover_pct=round(covered / ha, 1) if ha else None, cover_default=over is None,
                planted=round(planted), alive=round(alive), assumed_plots=assumed,
                saplings_for_soil=(round(-math.log(0.85) * 1e4 / crown_m2(years) * ha / (surv / 100), -2) if surv else None),
                biomass_tco2e=round(biomass, 1), soil_tco2e=round(soil, 1),
                tco2e=round(biomass + soil, 1) if ha else None)


def actuals(events):
    """Confirmed quantities only. Each is counted at one step, so later steps for the same credits add nothing."""
    def total(kind, step):
        return [e for e in events if e.get("kind") == kind and e.get("step") == step and e.get("tco2e") is not None]
    s = lambda xs: round(sum(float(e["tco2e"]) for e in xs), 1)
    issued = total("issued", "Credits issued")
    verified = total("verified", "Verification report issued") or total("verified", "Registry review passed")
    return dict(verified=s(verified), issued=s(issued), sold=s(total("issued", "Credits sold")), retired=s(total("issued", "Credits retired")),
                issued_usd=round(sum(float(e["tco2e"]) * float(e.get("rate_usd") or 0) for e in issued)))


def pd_markdown(project, plots, answers, est, price=None):
    """A short pre-feasibility draft: what is known, the red flags, and what is still missing."""
    f = merged(answers, plots)
    pre = prefill(project, plots)
    c = project.get("carbon") or {}
    meth = c.get("methodology") or "VM0033-2.1"
    mname = next((m["name"] for m in METHODOLOGIES if m["id"] == meth), meth)
    use = [p for p in plots if p.get("in_carbon_area", True) and p.get("purpose") != "permit"]
    L = [f"# {project['name']}: project description draft", "",
         f"_Draft for the proponent to review, {dt.date.today().isoformat()}. Not submitted to any registry; no credit volume is guaranteed._", "",
         "## Summary", "", "| Item | Value |", "|---|---|",
         f"| Methodology | {mname} |",
         f"| Carbon area | {est['area_ha']} ha in {len(use)} plot{'s' if len(use) != 1 else ''} |"]
    if est.get("tco2e") is not None:
        L += [f"| Saplings planted | {est['planted']:,}{' (part assumed, no count given)' if est['assumed_plots'] else ''} |",
              f"| Expected crown cover | {est['cover_pct']:g}% at year {est['years']}{'' if est['cover_default'] else ' (entered by the proponent)'} |",
              f"| Indicative quantity | about {est['tco2e']:,.0f} tCO2e over {est['years']} years, not verified |"]
        if price:
            L.append(f"| Indicative value | about USD {round_2sf(est['tco2e'] * price):,.0f} at USD {price:g} per tCO2e, before costs |")
    flags = red_flags(answers, plots)
    if flags:
        L += ["", "## Red flags", ""] + [f"- **{x['level'].capitalize()}:** {x['text']}" for x in flags]
    L += ["", "## Plots", "", "| Plot | Area (ha) | Saplings | Planting | Flooding vs stands | Green cover |", "|---|---|---|---|---|---|"]
    for p in plots:
        a = p.get("assessment") or {}
        band = a.get("reference_band")
        flood = (f"{round(a['site_F'] * 100)}% vs {round(band[0] * 100)}–{round(band[1] * 100)}%" if band else f"{round(a['site_F'] * 100)}%") if a else "not assessed"
        cover = f"{a['green_cover_pct']:g}%" if a.get("green_cover_pct") is not None else "–"
        n = f"{p['sapling_count']:,}" if p.get("sapling_count") is not None else "–"
        L.append(f"| {p['name']}{'' if p in use else ' (outside carbon area)'} | {area_ha(p['polygon']):.2f} | {n} | {p.get('planting_date') or '–'} | {flood} | {cover} |")
    L += ["", "Flooding is the share of clear Sentinel-2 passes in which the plot was under water."]
    missing = []
    for sec in dict.fromkeys(q["section"] for q in QUESTIONS):
        rows = []
        for q in (q for q in QUESTIONS if q["section"] == sec):
            for fld in q["fields"]:
                v = f.get(q["id"], {}).get(fld["key"])
                if v in (None, "", DK):
                    missing.append(f"{fld['label'].rstrip('?')} ({q['title'].lower()})")
                else:
                    unit = fld.get("unit") or ""
                    rows.append(f"| {fld['label']} | {v}{unit if unit == '%' else ' ' + unit if unit else ''} |")
            if q["id"] == 17 and pre.get(17):
                rows.append(f"| {q['title']} | {pre[17]} |")
        if rows:
            L += ["", f"## {sec}", "", "| Question | Answer |", "|---|---|"] + rows
    if est.get("tco2e") is not None:
        L += ["", "## How the quantity was estimated", "",
              (f"- {est['planted']:,} saplings at {est['survival_pct']:g}% survival leaves about {est['alive']:,} trees." if est["cover_default"]
               else f"- {est['cover_pct']:g}% crown cover, entered by the proponent, implies about {est['alive']:,} trees."),
              f"- Tree carbon: {est['biomass_tco2e']:,.0f} tCO2e, from biomass measured in 2- to 35-year-old plantings at Mubarraz Island, Abu Dhabi.",
              f"- Soil carbon: {est['soil_tco2e']:,.0f} tCO2e, the VM0033 v2.1 default, counted only once crown cover passes 15%.",
              "- Before leakage, methane, uncertainty and buffer deductions. Mubarraz grew well beside dug channels, so poorer sites will store less."]
    if missing:
        L += ["", "## Still to answer", ""] + [f"- {m}" for m in missing]
    L.append("")
    return "\n".join(L)
