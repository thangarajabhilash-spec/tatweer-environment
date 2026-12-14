"""Carbon side: methodologies, questionnaire, red flags, indicative estimate, credit stages and the PD draft.
Sources and versions: docs/methodology-requirements.md (compiled 14 Dec 2026). Nothing here is carbon-market advice."""
from __future__ import annotations

import datetime as dt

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
    dict(key="pre_registration", name="Pre-registration", records="Questionnaire complete, PD draft exported"),
    dict(key="registration", name="Registration", records="Listing date, registry project ID"),
    dict(key="audit", name="Audit and verification", records="Validation/verification body, site visit date"),
    dict(key="verified", name="Verification completed", records="Verified tCO2e for the monitoring period"),
    dict(key="issued", name="Credits issued", records="Issued tCO2e, serial range or registry link"),
]
STAGE_KEYS = [s["key"] for s in STAGES]

Q = [  # id, section, kind (T = tool pre-fills, P = proponent), text, pd = PD sections it feeds
    (1, "Site and boundary", "T", "Plot boundaries, area and centroid. Export as KML for the registry.", "1.12, 1.14"),
    (2, "Site and boundary", "P", "Who holds land or seabed tenure and carbon rights for each plot? Attach evidence.", "1.11, 1.15"),
    (3, "Site and boundary", "T", "Flooding frequency per plot and the range where nearby natural stands grow.", "3.3"),
    (4, "Site and boundary", "P", "Has a tide gauge or datum survey been done on site?", "3.3"),
    (5, "Site and boundary", "T", "Proposed strata: flooding band by current cover. Do you have soil type or depth data per stratum?", "3.3"),
    (6, "Eligibility and history", "T", "Land cover for the last 10+ years. Was native vegetation cleared?", "1.12, 3.2.2"),
    (7, "Eligibility and history", "T", "Was any part of the area mangrove at any time since 1996?", "3.2.2"),
    (8, "Eligibility and history", "P", "Is the bare flat the result of human activity (dredging, reclamation, causeways, clearing), or natural?", "3.2.2"),
    (9, "Eligibility and history", "P", "Is there a government-approved regional mangrove recovery plan covering the site?", "3.2.2"),
    (10, "Eligibility and history", "P", "Any current use of the site that the project would displace (fishing, grazing, recreation, aquaculture)?", "3.2.2, 4.1"),
    (11, "Eligibility and history", "P", "Will the project lower water tables, burn organic soil, or use nitrogen fertiliser?", "3.2.2"),
    (12, "Activity design", "P", "Species, propagule or nursery source, planting density, phasing and schedule.", "1.13"),
    (13, "Activity design", "P", "Any earthworks (channel excavation, berm removal) or machinery?", "1.13, 3.6"),
    (14, "Activity design", "T", "Expected establishment by flooding band, from reference stands and the literature.", "1.13"),
    (15, "Additionality", "P", "Regulatory surplus: is the planting required by any law, permit, EIA condition, offset obligation or concession?", "3.5.1"),
    (30, "Additionality", "P", "Would this planting go ahead without carbon revenue? Say why or why not.", "3.5.2"),
    (16, "Additionality", "P", "Investment and barriers: other funding sources, and the financial, technical or institutional barriers that carbon revenue overcomes.", "3.5.2"),
    (31, "Additionality", "P", "Common practice: is similar planting already happening nearby without carbon finance, and how does this project differ?", "3.5.3"),
    (17, "Additionality", "T", "Natural recruitment at the site: are mangroves already spreading here on their own?", "3.5.2"),
    (18, "Carbon estimate inputs", "T", "Expected crown cover over time, and years to reach 15% and 50% cover.", "3.6"),
    (19, "Carbon estimate inputs", "P", "Field biomass plots, allometry, soil cores (%C, bulk density) or salinity data available?", "3.6, 4.2"),
    (20, "Carbon estimate inputs", "P", "Crediting period and project longevity (at least 40 years).", "1.9"),
    (21, "Permanence and sea-level rise", "T", "Shoreline change and the share of area that keeps suitable flooding as the sea rises.", "2.1"),
    (22, "Permanence and sea-level rise", "P", "Sediment accretion data or published regional rates.", "2.1"),
    (23, "Permanence and sea-level rise", "T", "Room for landward migration: is there a road, development or seawall behind the site?", "2.1"),
    (24, "Permanence and sea-level rise", "P", "Other risks: storms, oil spills, dredging plans, zoning, management capacity.", "2.1"),
    (25, "Safeguards and stakeholders", "P", "Stakeholders, consultation dates and methods, consent and grievance mechanism.", "2.2, 2.3"),
    (26, "Safeguards and stakeholders", "T", "Overlap with protected areas, seagrass, dugong or bird habitat, or Ramsar sites?", "2.4"),
    (27, "Safeguards and stakeholders", "P", "Sustainable development contributions beyond climate, with indicators.", "2.5"),
    (28, "Program and double counting", "P", "Target program and registry, with or without Article 6 authorisation. Any existing claim on the same area?", "1.6, 3.5"),
    (29, "Program and double counting", "P", "Project Proponent and authorised representative. Is a validation/verification body identified?", "1.4, 1.5"),
]
QUESTIONS = [dict(id=i, section=s, kind=k, text=t, pd=pd) for i, s, k, t, pd in Q]


def prefill(project, plots):
    """Answers the tool can draft from its own data. The proponent confirms or edits them."""
    with_a = [p for p in plots if p.get("assessment")]
    lines = []
    for p in plots:
        c = centroid(p["polygon"])
        n = f", {p['sapling_count']:,} saplings" if p.get("sapling_count") else ""
        lines.append(f"{p['name']}: {area_ha(p['polygon']):.2f} ha{n}, centroid {c[1]:.5f} N, {c[0]:.5f} E")
    pre = {1: "; ".join(lines) + ". Boundary file: KML export of this project." if plots else ""}
    if with_a:
        parts = []
        for p in with_a:
            a = p["assessment"]
            band = a.get("reference_band")
            parts.append(f"{p['name']}: wet in {round(a['site_F'] * 100)}% of {a['passes_used']} clear Sentinel-2 passes "
                         f"({a['pre_start']} to {a.get('window_end') or a['planted']})"
                         + (f"; nearby natural stands {round(band[0] * 100)}–{round(band[1] * 100)}%" if band else "; no stand within 3 km"))
        pre[3] = "; ".join(parts) + ". Measure: share of clear passes with MNDWI above 0.2. Not tied to a vertical datum."
        pre[5] = "Draft strata: flooding band (below, inside, above the reference range) by current cover (open water, mudflat or sand, sabkha, mangrove)."
        rec = []
        for p in with_a:
            a = p["assessment"]
            mp = a.get("plot_mangrove_pct")
            rec.append(f"{p['name']}: {a.get('reference_patches', 0)} natural stands within 3 km"
                       + (f", {mp:g}% of the plot already mapped as mangrove" if mp is not None else ""))
        on_plot = any((p["assessment"].get("plot_mangrove_pct") or 0) >= 5 for p in with_a)
        pre[17] = "; ".join(rec) + " (ESA WorldCover 2021)." + (
            " Mangrove already on the plot suggests natural recruitment, which weakens additionality." if on_plot else "")
        cov = [(p["name"], p["assessment"].get("green_cover_pct"), p["assessment"].get("green_cover_date")) for p in with_a]
        cov = [c for c in cov if c[1] is not None]
        if cov:
            pre[18] = ("Current green cover from Sentinel-2 (share of plot pixels with NDVI 0.2 or more, latest clear passes): "
                       + "; ".join(f"{n} {c:g}% ({d[:4]}-{d[4:6]})" for n, c, d in cov)
                       + ". Expected cover over time is for the proponent to project.")
        mapped = [(p["name"], p["assessment"].get("plot_mangrove_pct")) for p in with_a if p["assessment"].get("plot_mangrove_pct") is not None]
        if mapped:
            pre[7] = ("ESA WorldCover 2021 maps " + "; ".join(f"{n}: {v:g}%" for n, v in mapped)
                      + " of the plot as mangrove. Earlier years (back to 1996, Global Mangrove Watch) are not checked yet.")
    purposes = sorted({p.get("purpose") for p in plots if p.get("purpose")})
    if purposes:
        pre[15] = ("Yes: at least one plot is planted under a permit or law." if "permit" in purposes
                   else "No plot is marked as required by a permit or law (from plot purposes: " + ", ".join(purposes) + ").")
    if plots:
        n = sum(p.get("sapling_count") or 0 for p in plots)
        ha = sum(area_ha(p["polygon"]) for p in plots)
        ages = sorted({p["sapling_age_months"] for p in plots if p.get("sapling_age_months") is not None})
        dates = sorted({p["planting_date"] for p in plots if p.get("planting_date")})
        bits = []
        if n:
            bits.append(f"{n:,} saplings over {ha:.1f} ha ({round(n / ha):,} per ha)")
        if ages:
            bits.append("sapling age at planting " + ", ".join(f"{a:g}" for a in ages) + " months")
        if dates:
            bits.append("planting " + (dates[0] if len(dates) == 1 else f"{dates[0]} to {dates[-1]}"))
        if bits:
            pre[12] = "; ".join(bits).capitalize() + ". Species and nursery source: to add."
    if with_a:
        pre[14] = "; ".join(f"{p['name']}: {p['assessment'].get('verdict', '').replace('_', ' ')} (screening, not a survival forecast)" for p in with_a)
    return pre


def red_flags(answers):
    """Answers that block or weaken a methodology route."""
    flags = []
    a = {int(k): ((v.get("value") if isinstance(v, dict) else v) or "").strip().lower() for k, v in answers.items()}
    if a.get(15, "").startswith("yes"):
        flags.append(dict(q=15, level="blocker", text="Planting required by law or permit fails regulatory surplus. The UAE is high-income, so any mandate counts."))
    if a.get(11, "").startswith("yes"):
        flags.append(dict(q=11, level="blocker", text="Lowering water tables, burning organic soil or nitrogen fertiliser makes VM0033 inapplicable."))
    if "natural" in a.get(8, ""):
        flags.append(dict(q=8, level="warning", text="A naturally bare flat may not qualify under the VM0033 v3.0 draft; ask Verra before relying on it."))
    if a.get(7, "").startswith("no"):
        flags.append(dict(q=7, level="warning", text="Never mangrove: Gold Standard's mangrove methodology will likely not apply."))
    return flags


def estimate(plots, cover_pct=None, years=20):
    """Indicative soil-carbon-only estimate from the VM0033 v2.1 default (1.46 t C/ha/yr at >=50% crown cover,
    scaled linearly 15-50%, zero below 15%; scaling to confirm against v2.1 section 8.1.4.2.3).
    Only plots included in the carbon area and not planted under a permit or law. Leaves out tree biomass, methane,
    leakage, deductions and the buffer."""
    use = [p for p in plots if p.get("in_carbon_area", True) and p.get("purpose") != "permit"]
    ha = sum(area_ha(p["polygon"]) for p in use)
    if cover_pct in (None, ""):
        return dict(area_ha=round(ha, 2), plots=len(use), cover_pct=None, years=years, tco2e=None)
    cover = float(cover_pct)
    f = 0 if cover < 15 else 1 if cover >= 50 else (cover - 15) / 35
    return dict(area_ha=round(ha, 2), plots=len(use), cover_pct=cover, cover_factor=round(f, 2), years=years,
                tco2e=round(ha * 1.46 * 44 / 12 * f * float(years), 1))


def pd_markdown(project, plots, answers, est):
    """A short pre-feasibility draft: what is known, the red flags, and what is still missing."""
    ans = {int(k): (v.get("value") if isinstance(v, dict) else v) for k, v in answers.items()}
    unknown = {int(k) for k, v in answers.items() if isinstance(v, dict) and v.get("status") == "unknown"}
    ans = {k: v for k, v in ans.items() if v}
    pre = prefill(project, plots)
    val = lambda i: ans.get(i) or pre.get(i)
    meth = project.get("methodology") or "VM0033-2.1"
    mname = next((m["name"] for m in METHODOLOGIES if m["id"] == meth), meth)
    flags = red_flags(answers)
    use = [p for p in plots if p.get("in_carbon_area", True) and p.get("purpose") != "permit"]
    saplings = sum(p.get("sapling_count") or 0 for p in use)
    reg = (project.get("carbon") or {}).get("registry")

    L = [f"# {project['name']}: project description draft", "",
         f"_Draft for the proponent to review, {dt.date.today().isoformat()}. Not submitted to any registry; no credit volume is guaranteed._", "",
         "## Summary", "",
         f"- **Methodology:** {mname}" + (f", {reg}" if reg else ""),
         f"- **Carbon area:** {est['area_ha']} ha in {len(use)} plot{'s' if len(use) != 1 else ''}" + (f", {saplings:,} saplings" if saplings else ""),
         "- **Indicative estimate:** " + (f"about {est['tco2e']:,} tCO2e over {est['years']} years (soil carbon default only, not verified)"
                                        if est.get("tco2e") is not None else "needs expected crown cover"),
         ]
    if flags:
        L += [f"- **{f['level'].capitalize()}:** {f['text']}" for f in flags]
    L += ["", "## Plots", "", "| Plot | Area (ha) | Saplings | Planting | Flooding vs stands | Green cover |", "|---|---|---|---|---|---|"]
    for p in plots:
        a = p.get("assessment") or {}
        band = a.get("reference_band")
        flood = (f"{round(a['site_F'] * 100)}% vs {round(band[0] * 100)}–{round(band[1] * 100)}%" if band else f"{round(a['site_F'] * 100)}%") if a else "not assessed"
        cover = f"{a['green_cover_pct']:g}%" if a.get("green_cover_pct") is not None else "–"
        excl = "" if p in use else " (outside carbon area)"
        L.append(f"| {p['name']}{excl} | {area_ha(p['polygon']):.2f} | {p['sapling_count']:,} | " if p.get("sapling_count") is not None
                 else f"| {p['name']}{excl} | {area_ha(p['polygon']):.2f} | – | ")
        L[-1] += f"{p.get('planting_date') or '–'} | {flood} | {cover} |"
    L += ["", "Flooding is the share of clear Sentinel-2 passes in which the plot was under water, against the range of nearby natural stands. "
          "Green cover is the share of plot pixels with NDVI of 0.2 or more on the latest clear passes. Boundaries: KML export of this project.", ""]

    missing = []
    sec_order = []
    for q in QUESTIONS:
        if q["section"] not in sec_order:
            sec_order.append(q["section"])
    for sec in sec_order:
        qs = [q for q in QUESTIONS if q["section"] == sec and q["id"] != 1]
        known = [(q, val(q["id"])) for q in qs if val(q["id"])]
        missing += [q for q in qs if not val(q["id"])]
        if not known:
            continue
        L += [f"## {sec}", ""]
        for q, v in known:
            L.append(f"- **{q['text'].split('?')[0].split(':')[0].rstrip('.')}.** {v}")
        L.append("")
    if missing:
        L += ["## Still to answer", ""] + [f"- {q['text']}" + (" _(marked unknown)_" if q["id"] in unknown else "") for q in missing] + [""]
    L += ["## Still needed from the field", "", "- Tide or datum survey, to tie flooding frequency to elevation",
          "- Soil cores (% carbon, bulk density) and biomass plots", "- Land tenure and carbon-rights evidence", "- Stakeholder consultation records", ""]
    return "\n".join(L)
