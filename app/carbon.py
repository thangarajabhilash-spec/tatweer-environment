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


def num(key, label, unit="", lo=0, hi=None, step=1):
    return dict(key=key, label=label, type="number", unit=unit, min=lo, max=hi, step=step)


def txt(key, label):
    return dict(key=key, label=label, type="text")


# AFOLU Non-Permanence Risk Tool v4.2 (Verra), natural risk. Option wording follows Tables 10, 13 and 14 and the
# SLR guidance v1.0 (3 Mar 2025) Tables 1 and 2.
SIGNIFICANCE = ["Not applicable", "Insignificant: under 5% of carbon lost, or recovered within 10 years", "Minor: 5 to 25% lost",
                "Major: 25 to 50% lost", "Devastating: 50 to 70% lost", "Catastrophic: 70% or more lost"]
LIKELIHOOD = ["Once every 100 years or less often", "Once every 50 to 100 years", "Once every 25 to 50 years",
              "Once every 10 to 25 years", "More than once every 10 years"]
MITIGATION = {"None": 1, "Prevention measures in place": 0.5, "History of containing it": 0.5, "Both": 0.25}
# Table 10 (historic natural risk) and Table 13 (SLR) share this matrix. Rows: significance from Insignificant to
# Catastrophic. Columns: likelihood (or SLR impact level) from least to most. None = the project fails.
NPRT_MATRIX = [[1, 1, 2, 3, 4], [1, 2, 3, 4, 5], [2, 3, 4, 5, 20], [3, 4, 5, 20, 30], [4, 5, 20, 30, None]]
SLR_IMPACT = ["1 Insignificant", "2 Low", "3 Minor", "4 Major", "5 High"]
SLR_ADAPT = {"None": 1, "Ecosystem-based adaptation, e.g. room for inland migration": 0.5,
             "Land-use planning, participation and conflict resolution": 0.5, "Protection barriers": 0.6,
             "Two or more of these": 0.25}
SLR_FLOOD = ["None: flooding cannot reach it", "Under 10%", "10 to 50%", "Over 50%"]
SLR_EROSION = ["Erosion will not reach the area within 100 years", "Under 1 m a year", "1 to 3 m a year", "Over 3 m a year"]
CLIMATE_AFFECTED = {"w": True, "p": True, "f": True, "g": False, "k": True, "t": False}   # NPRT Table 11; wrack and
# water table are "other natural risks" the table leaves open: storm-surge wrack is counted as affected, conservatively.


def NAT(p, what):
    return [sel(f"{p}_sig", f"Damage from {what} in one event", *SIGNIFICANCE),
            sel(f"{p}_like", "How often, over the last 100 years", *LIKELIHOOD),
            sel(f"{p}_mit", "Mitigation", *MITIGATION)]


SDGS = ("SDG 13 Climate action", "SDG 14 Life below water", "SDG 15 Life on land", "SDG 8 Decent work", "SDG 5 Gender equality",
        "SDG 1 No poverty", "SDG 4 Quality education", "SDG 6 Clean water", "SDG 11 Sustainable cities")
SDG_METRICS = ("Mangrove area restored (ha)", "GHG removals (tCO2e)", "Saplings surviving (count)", "Local jobs created (person-days)",
               "Women employed (people)", "Community members trained (people)", "Fish nursery habitat created (ha)", "Shoreline protected (km)")
CCP_Q = [
    (44, "CCP label (ICVCM)", "Core Carbon Principles label", [
        sel("ccp", "Aim for credits with the ICVCM CCP label?", "Yes", "No", "Not decided"),
        sel("art6", "Article 6 authorisation status", "Not requested", "Requested", "Granted")]),
    (45, "CCP label (ICVCM)", "Host-country authorisation", []),
    (46, "CCP label (ICVCM)", "SDG contributions with measured indicators", [
        f for i in (1, 2, 3) for f in (sel(f"sdg{i}", f"Goal {i}", *SDGS), sel(f"m{i}", "Indicator", *SDG_METRICS), num(f"v{i}", "Value", step=0.01))]),
]

Q = [  # id, section, short title, fields (empty = computed by the tool, nothing to fill in)
    (1, "Site and boundary", "Plots and boundary", []),
    (2, "Site and boundary", "Land and carbon rights", [
        sel("tenure", "Who holds the land or seabed?", "Owned by the proponent", "Government land, permit held", "Leased or under concession", "Not secured yet"),
        sel("rights", "Are the carbon rights in writing?", "Yes", "Being negotiated", "No"),
        sel("ead", "EAD approval for the planting", "Granted", "Applied for", "Not applied yet", "Not needed (outside Abu Dhabi)")]),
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
    (41, "Carbon estimate", "Crediting period", [
        num("crediting", "Crediting period", "years", 20, 100)]),
    (42, "Carbon estimate", "Porewater salinity", [
        num("salinity", "Salinity average or low point, porewater within 30 cm", "ppt", 0, 120, 0.1),
        sel("salinity_how", "How was it found?", "Measured on site", "Published or regional value", "Estimated")]),
    (43, "Carbon estimate", "Permanent monitoring plots", [
        num("monitor_plots", "Permanent field plots planned", "", 0, 1000)]),
    (23, "Permanence", "Room to move as the sea rises", [
        sel("landward", "What is behind the site?", "Open land", "Road or seawall", "Buildings"),
        sel("accretion", "Sediment accretion data", "Measured on site", "Published regional rates", "None yet")]),
    (24, "Permanence", "Other threats", [
        sel("threat", "Biggest threat", "None known", "Storms", "Oil spills", "Dredging", "Zoning change", "Grazing")]),
    (32, "Natural risk", "Extreme weather", NAT("w", "storms, cyclones, heatwaves, drought")),
    (33, "Natural risk", "Pests and disease", NAT("p", "pest or disease outbreaks")),
    (34, "Natural risk", "Fire", NAT("f", "fire")),
    (35, "Natural risk", "Geological events", NAT("g", "earthquakes, tsunamis, landslides")),
    (36, "Natural risk", "Wrack from storm surges", NAT("k", "wrack (debris) deposited by storm surges")),
    (37, "Natural risk", "Water table changes", NAT("t", "changes in the timing or depth of the water table")),
    (38, "Natural risk", "Future climate change", [
        num("cid", "Future climate change impact factor from Verra's NPRT calculator", "", 1, 1.4, 0.01)]),
    (39, "Natural risk", "Sea-level rise projection", [
        num("slr_cm", "Relative sea-level rise over 100 years, SSP5-8.5 (RCP 8.5)", "cm", 0, 500),
        txt("slr_src", "Source of the projection"),
        num("accretion_mm", "Sediment accretion, conservative", "mm/yr", 0, 100, 0.1),
        sel("slr_flood", "Share of the area no longer suitable for mangroves at year 100", *SLR_FLOOD),
        sel("slr_erosion", "Shoreline retreat", *SLR_EROSION)]),
    (40, "Natural risk", "Sea-level rise score", [
        sel("slr_impact", "SLR impact level from Verra's NPRT calculator", *SLR_IMPACT),
        sel("slr_sig", "SLR significance from Verra's NPRT calculator", *SIGNIFICANCE),
        sel("slr_adapt", "Adaptation measures in place", *SLR_ADAPT)]),
    (25, "Safeguards", "Stakeholder consultation", [
        sel("consult", "Status", "Not started", "Planned", "Held", "Complete, with grievance process")]),
    (26, "Safeguards", "Protected habitat", [
        sel("habitat", "Overlap with", "None known", "Protected area", "Seagrass or dugong habitat", "Bird feeding flats", "Ramsar site")]),

    (28, "Program", "Other claims on this area", [
        sel("claim", "Already claimed under another program?", "No", "Yes"),
        ]),
    (29, "Program", "Who is responsible", [
        txt("proponent", "Project proponent (organisation)"),
        sel("vvb", "Auditor (VVB)", "Not chosen", "Shortlisted", "Contracted")]),
]
Q += CCP_Q
QUESTIONS = [dict(id=i, section=s, title=t, fields=f) for i, s, t, f in Q]


EXCLUDED_PURPOSES = ("permit", "control")   # permit plantings fail regulatory surplus; control plots are baseline evidence


def counts(p, crediting=True):
    """Whether a plot is in the carbon area: counted in the estimate and the strata. Plots planted under a permit
    cannot earn credits, but they still store carbon, so they count when the project is not going for credits."""
    out = ("control",) if not crediting else EXCLUDED_PURPOSES
    return p.get("in_carbon_area", True) and p.get("purpose") not in out


def crediting(project):
    """Whether the project is going for carbon credits. Credit rules (deductions, excluded plots) apply only then."""
    return (project.get("carbon") or {}).get("intent") == "yes"


# Host country and its Article 6 authority, from where the plots are. Bounding boxes are rough; the first match wins.
HOSTS = [
    ("Qatar", (50.7, 24.4, 51.7, 26.2), "the Ministry of Environment and Climate Change"),
    ("United Arab Emirates", (51.0, 22.5, 56.5, 26.5), "Ministry of Climate Change and Environment (MOCCAE)"),
    ("Saudi Arabia", (34.5, 16.0, 55.7, 32.2), "the Designated National Authority for Article 6, Ministry of Energy"),
    ("Oman", (52.0, 16.6, 59.9, 26.4), "the Environment Authority"),
    ("India", (68.0, 6.5, 97.5, 35.7), "the National Designated Authority for the Implementation of the Paris Agreement (NDAIAPA), Ministry of Environment, Forest and Climate Change"),
]


def host_country(plots):
    """The host country and the body that authorises Article 6 transfers there, from the first plot's centre."""
    for p in plots:
        if p.get("polygon"):
            lon, lat = centroid(p["polygon"])
            for name, (x0, y0, x1, y1), body in HOSTS:
                if x0 <= lon <= x1 and y0 <= lat <= y1:
                    return dict(country=name, authority=body)
            break
    return dict(country=None, authority=None)


def suggest(plots):
    """Field defaults the tool can work out. Shown as preselected; the proponent can change any of them."""
    out = {}
    plots = [p for p in plots if counts(p)] or [p for p in plots if p.get("purpose") != "control"]
    with_a = [p["assessment"] for p in plots if p.get("assessment")]
    if any((a.get("plot_mangrove_pct") or 0) >= 5 for a in with_a):
        out["7"] = {"past": "Yes, part of it"}
    hist = [(a.get("history") or {}).get("verdict") for a in with_a]
    if "vegetation_lost" in hist:
        out.setdefault("7", {})["cleared"] = "Yes"
    elif hist and all(v == "no_clearing" for v in hist) and len(with_a) == len(plots):
        out.setdefault("7", {})["cleared"] = "No"   # Landsat shows no loss of green cover; seagrass or algal mats would not show
    purposes = {p.get("purpose") for p in plots if p.get("purpose") and p.get("purpose") != "control"}
    if purposes:
        out["15"] = {"required": "Yes, permit or EIA condition" if "permit" in purposes else "No"}
    ages = [p["sapling_age_months"] for p in plots if p.get("sapling_age_months") is not None]
    if ages:
        out["12"] = {"source": "Propagules" if max(ages) == 0 else "Nursery saplings"}
    kinds = {p["species"] for p in plots if p.get("species")}
    if kinds:
        out.setdefault("12", {})["species"] = species.label(*kinds) if len(kinds) == 1 else "Mixed species"
    if plots:   # the two SDG indicators every mangrove project can measure from its own data
        out["46"] = {"sdg1": "SDG 14 Life below water", "m1": "Mangrove area restored (ha)", "v1": round(sum(area_ha(p["polygon"]) for p in plots), 2),
                     "sdg2": "SDG 13 Climate action", "m2": "GHG removals (tCO2e)"}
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
    h = host_country(plots)
    pre[45] = (f"Host country: {h['country']}. Authorising body: {h['authority']}. The letter of authorisation request is drafted on the Documents tab, "
               "addressed to them. Authorisation is needed only for credits used toward another country's target or CORSIA; the CCP label marks authorised credits as an extra attribute."
               if h["country"] else "Draw a plot to find the host country and its authorising body.")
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
        hist = [history_line(p["name"], p["assessment"].get("history")) for p in with_a]
        if any(hist):
            pre[7] = " ".join(h for h in hist if h) + (
                " Landsat sees green vegetation only: seagrass, algal mats or saltmarsh cleared from a wet flat may not show,"
                " so this is screening evidence, not proof.")
    return pre


def history_line(name, h):
    """One sentence on a plot's ten-year Landsat vegetation history, or None if it was not run."""
    if not h or h.get("verdict") in (None, "unavailable"):
        return None
    seen = [y for y in h.get("years") or [] if y.get("scenes")]
    span = f"{h['years'][0]['year']}–{h['years'][-1]['year']}" if h.get("years") else ""
    peak = max((y["veg_pct"] for y in seen), default=None)
    if h["verdict"] == "vegetation_lost":
        return (f"{name}: Landsat shows vegetated cover falling from {h['lost_year'] - 1} to {h['lost_year']}"
                f" (yearly vegetated share up to {peak:g}% of the plot, {span}). Check whether native vegetation was cleared.")
    if h["verdict"] == "no_clearing":
        return (f"{name}: no loss of vegetation seen in {len(seen)} of {len(h['years'])} years with clear Landsat imagery ({span});"
                f" at most {peak:g}% of the plot was vegetated in any year.")
    return f"{name}: not enough clear Landsat imagery to show the ten years before planting ({len(seen)} of {len(h.get('years') or [])} years)."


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
    use = [p for p in plots if counts(p)]
    for p in use:
        h = (p.get("assessment") or {}).get("history") or {}
        if h.get("verdict") == "vegetation_lost":
            add(7, "warning", f"{p['name']}: Landsat shows vegetation lost in {h['lost_year']}, within 10 years of planting. VM0033 v2.1 "
                "excludes areas where native ecosystems were cleared in the 10 years before the project start, and VCS Standard v5.0 "
                "§3.18.8 allows converting an ecosystem only after 10 years of high degradation. Find out what happened there.")
    if g(7, "cleared") == "No" and any(((p.get("assessment") or {}).get("history") or {}).get("verdict") == "vegetation_lost" for p in use):
        add(7, "warning", "The answer says nothing was cleared, but the Landsat history shows vegetation lost. Resolve this before an auditor sees it.")
    works = g(13, "works")
    if works not in ("", "None", DK):
        add(13, "warning", f"Earthworks ({works.lower()}) need their own permits and change how the site floods. VM0033 v2.1 counts CO2 from "
            "excavated soil (§8.2.4.2) and fossil fuel above de minimis (AR-Tool05), and the hydrological change must be described and monitored.")
    hab = g(26, "habitat")
    if hab not in ("", "None known", DK):
        add(26, "blocker" if hab in ("Protected area", "Ramsar site") else "warning",
            f"Overlap with {hab.lower()}: converting a natural mudflat, seagrass bed or protected habitat is a safeguard issue. VCS Standard "
            "v5.0 §3.18.5 requires such habitats to be protected, and §3.18.8 allows ecosystem conversion only where the ecosystem has been "
            "highly degraded for 10 years. Get the regulator's written view before planting.")
    consult = g(25, "consult")
    if consult in ("Not started", "Planned"):
        planted = any(p.get("planting_date") and p["planting_date"] <= dt.date.today().isoformat() for p in use)
        add(25, "warning", "Stakeholders must be identified and engaged before the project start date (VCS Standard v5.0 §3.17.1–3.17.3)."
            + (" Planting has already started, so the start date may have passed: the auditor will ask what was done before it." if planted else ""))
    if g(10, "plan") == "Yes":
        add(10, "warning", "A government recovery plan covering the site can support eligibility under the VM0033 v3.0 draft, but if the plan "
            "funds, schedules or requires this planting, regulatory surplus (VCS Standard v5.0 §3.13.1) and additionality fail. "
            "Show that the plan does not mandate or pay for this planting.")
    sal = salinity_check(answers, plots)
    if sal["flag"]:
        add(42, "warning", sal["flag"])
    try:
        if float(g(20, "longevity") or 40) < 40:
            add(20, "warning", "Project longevity under 40 years does not meet the requirement noted in our methodology review.")
    except ValueError:
        pass
    try:
        cp = g(41, "crediting")
        if cp not in ("", DK) and not 20 <= float(cp) <= 100:
            add(41, "warning", "VCS AFOLU crediting periods run from 20 to 100 years.")
    except ValueError:
        pass
    nat = natural_risk(answers, plots)
    if nat["fails"]:
        add(40, "blocker", nat["note"])
    return flags


def salinity_check(answers, plots=()):
    """Whether VM0033's CH4 default for saline wetlands may be used. VM0033 v2.1 §8.1.4.5.4: 0.0056 t CH4/ha/yr where the
    porewater salinity average or low point is at least 20 ppt, measured as in §9.3.8 (porewater within 30 cm).
    Returns dict(applies=True|False|None, salinity, measured, flag) where flag is a sentence or None."""
    f = merged(answers, plots).get(42, {})
    v, how = f.get("salinity"), f.get("salinity_how")
    try:
        v = None if v in (None, "", DK) else float(v)
    except ValueError:
        v = None
    measured = how == "Measured on site"
    if v is None:
        return dict(applies=None, salinity=None, measured=False,
                    flag=None)
    if v < 20:
        return dict(applies=False, salinity=v, measured=measured,
                    flag=f"Porewater salinity of {v:g} ppt is below 20 ppt, so VM0033's methane default (0.0056 t CH4/ha/yr) does not apply. "
                         "Methane must come from published values, a model or field measurements.")
    return dict(applies=True, salinity=v, measured=measured,
                flag=None if measured else f"The methane default needs porewater salinity of 20 ppt or more measured on site (VM0033 v2.1 §9.3.8). "
                                           f"{v:g} ppt from a {'published value' if how == 'Published or regional value' else 'estimate'} is a start, not evidence.")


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


METHOD_NOTE = ("Indicative only. Tree carbon comes from a local growth curve scaled from biomass measured in 2- to 35-year-old "
               "plantings at Mubarraz Island, Abu Dhabi; it is not the CDM AR-Tool14 calculation VM0033 requires. At validation, "
               "tree carbon must be estimated with AR-Tool14 from permanent field plots (sample size by AR-Tool03), and soil "
               "carbon from the VM0033 default or field cores, per stratum.")
ALLOCH_EST = 50.0
ALLOCH_EST_NOTE = ("Tidewise estimate: 50% of soil carbon treated as washed in from elsewhere. VM0033 v2.1 §8.1.4.2.3 requires this "
                   "deduction with the 1.46 t C/ha/yr default but publishes no share. Stable-isotope mixing models in arid "
                   "Red Sea mangroves found mangrove leaves the largest source of sediment carbon (Garcias-Bonet et al. 2019), "
                   "so deducting half leans conservative. Replace it with a published value for a similar site or with soil "
                   "cores (Eq. 39-44) before validation.")
ALLOCH_SOURCE = ("Garcias-Bonet, Neus, Antonio Delgado-Huertas, Paloma Carrillo-de-Albornoz, Andrea Anton, Hanan Almahasheer, "
                 "Núria Marbà, Iris E. Hendriks, Dorte Krause-Jensen, and Carlos M. Duarte. 2019. \u201cCarbon and Nitrogen "
                 "Concentrations, Stocks, and Isotopic Compositions in Red Sea Seagrass and Mangrove Sediments.\u201d "
                 "*Frontiers in Marine Science* 6: 267. https://doi.org/10.3389/fmars.2019.00267.")
ALLOCH_STORED_NOTE = ("This is the carbon the planting stores, not credits: nothing is deducted for carbon washed in from "
                      "elsewhere, since that deduction is a VM0033 crediting rule. Add the project to Credits to see it with the deduction.")
ALLOCH_NOTE = ("VM0033 v2.1 §8.1.4.2.3 requires a deduction for allochthonous carbon (washed in from elsewhere) whenever the "
               "1.46 t C/ha/yr default is used, and §8.2.4.2.2 makes it mandatory in the project scenario. The methodology gives "
               "no default share: it must come from published values for similar systems (e.g. Needelman et al. 2018), soil "
               "cores (Eq. 39-40) or a validated model (§8.1.4.2.7). None has been entered, so no deduction is applied and soil "
               "carbon is overstated by that unknown share.")


def estimate(plots, cover_pct=None, years=20, survival_pct=None, alloch_pct=None, for_credits=True, **_other_inputs):
    """Indicative tCO2e from saplings planted: surviving trees x carbon per tree at that age, plus the VM0033 soil
    default once crown cover passes 15%, less the allochthonous share. A cover typed by the user sets the number of
    surviving trees instead. Before leakage, methane, uncertainty and buffer deductions. Plots carrying an
    `assessment` also get a note comparing the modelled crown cover with the measured satellite green cover.
    With for_credits False it is the carbon the planting stores: permit plots count and only a share the user
    entered is deducted, since the allochthonous deduction is a crediting rule."""
    use = [p for p in plots if counts(p, for_credits)]
    years = min(100, max(1, int(float(years or 20))))
    surv = SURVIVAL if survival_pct in (None, "") else min(100.0, max(0.0, float(survival_pct)))
    over = None if cover_pct in (None, "") else min(95.0, max(0.0, float(cover_pct)))
    alloch_set = alloch_pct not in (None, "")
    # VM0033 v2.1 §8.1.4.2.7, Eq. 38: Deduction_alloch = GHG_insitu x %C_alloch / 100. There is no default %C_alloch,
    # so an unset share applies the conservative Tidewise estimate and the result says so in `alloch_note`.
    alloch = min(100.0, max(0.0, float(alloch_pct))) if alloch_set else ALLOCH_EST if for_credits else 0.0
    ha = planted = alive = biomass = soil = covered = 0.0
    assumed, notes = [], []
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
        asmt = p.get("assessment") or {}
        if asmt.get("green_cover_pct") is not None:
            age = asmt.get("years_since_planting")
            now = (f"; that gives {cov(age):.0f}% at {age:g} years" if age and age > 0 else "")
            d = str(asmt.get("green_cover_date") or "")
            d = f"{d[:4]}-{d[4:6]}-{d[6:8]}" if len(d) == 8 and d.isdigit() else d or "the latest clear pass"
            how = f"from the {over:g}% crown cover entered for year {years}" if over is not None else "from saplings and survival"
            notes.append(f"{p['name']}: crown cover is modelled {how}{now}. Sentinel-2 measured "
                         f"{asmt['green_cover_pct']:g}% green cover (NDVI 0.2 or more) on {d}. "
                         "Green cover is not crown cover; VM0033 needs crown cover mapped by an established method.")
    if assumed:
        notes.append(f"No sapling count for {', '.join(assumed)}: {ASSUMED_DENSITY:,} saplings/ha assumed.")
    if use:
        notes.append("Crown cover, which sets when the soil default starts (15%) and reaches full rate (50%), is "
                     + ("modelled, not measured." if over is None else "entered, not measured, and grown along the modelled curve."))
    deduction = soil * alloch / 100
    return dict(area_ha=round(ha, 2), plots=len(use), years=years, survival_pct=surv, survival_default=survival_pct in (None, ""),
                cover_pct=round(covered / ha, 1) if ha else None, cover_default=over is None,
                planted=round(planted), alive=round(alive), assumed_plots=assumed, assumed=notes,
                saplings_for_soil=(round(-math.log(0.85) * 1e4 / crown_m2(years) * ha / (surv / 100), -2) if surv else None),
                biomass_tco2e=round(biomass, 1), soil_gross_tco2e=round(soil, 1), soil_tco2e=round(soil - deduction, 1),
                alloch_pct=alloch, alloch_set=alloch_set, alloch_tco2e=round(deduction, 1),
                alloch_note=None if alloch_set else ALLOCH_EST_NOTE if for_credits else ALLOCH_STORED_NOTE, for_credits=for_credits,
                alloch_source=ALLOCH_SOURCE if for_credits and not alloch_set else None, method_note=METHOD_NOTE,
                tco2e=round(biomass + soil - deduction, 1) if ha else None)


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
    use = [p for p in plots if counts(p)]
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
              f"- Soil carbon: {est['soil_tco2e']:,.0f} tCO2e, the VM0033 v2.1 default, counted only once crown cover passes 15%"
              + f", after deducting {est['alloch_pct']:g}% allochthonous carbon ({est['alloch_tco2e']:,.0f} tCO2e)"
              + ("." if est.get("alloch_set") else ", a conservative Tidewise estimate to be replaced with a published value or soil cores. Source: " + ALLOCH_SOURCE),
              "- Before leakage, methane, uncertainty and buffer deductions. Mubarraz grew well beside dug channels, so poorer sites will store less.",
              f"- {est['method_note']}"]
    if missing:
        L += ["", "## Still to answer", ""] + [f"- {m}" for m in missing]
    L.append("")
    return "\n".join(L)


# --- Natural risk (VCS AFOLU Non-Permanence Risk Tool v4.2, §2.4) ----------------------------------------
HAZARDS = [("w", "Extreme weather", 32), ("p", "Pests and disease", 33), ("f", "Fire", 34), ("g", "Geological events", 35),
           ("k", "Wrack from storm surges", 36), ("t", "Water table changes", 37)]
NPRT = "VCS AFOLU Non-Permanence Risk Tool v4.2"
CID_MAX = 1.4               # NPRT Table 11: the future climate change impact factor runs from 1 to 1.4
SALINIZATION = 3            # SLR guidance v1.0 §1.4.1: always 3 for tidal wetlands


def _ans(f, q, k):
    v = f.get(q, {}).get(k)
    return None if v in (None, "", DK) else v


def _num(v):
    try:
        return None if v is None else float(v)
    except (TypeError, ValueError):
        return None


def natural_risk(answers, plots=(), slr=None):
    """Natural risk score as in the NPRT v4.2 §2.4: historic natural risk (likelihood x significance, Table 10, times
    mitigation) amplified by the future climate change factor for climate-affected hazards (Table 11), plus the sea-level
    rise score (Table 13 x adaptation, Table 14; SLR guidance v1.0). Total natural risk above 35 fails the project (§2.4.6).
    `slr` is an optional result of slr_projection(), used when no projection has been entered.
    Returns dict(score=None|number, parts=[dict(factor, value, source)], fails=bool, missing=[...], note, lower_bound)."""
    f = merged(answers, plots)
    parts, missing, fail_on = [], [], []
    nr_c = nr_nc = 0.0
    for p, name, q in HAZARDS:
        sig, like, mit = _ans(f, q, f"{p}_sig"), _ans(f, q, f"{p}_like"), _ans(f, q, f"{p}_mit")
        if sig == "Not applicable":
            parts.append(dict(factor=name, value=0, source=f"{NPRT} Table 10: not applicable (question {q})"))
            continue
        if sig not in SIGNIFICANCE or like not in LIKELIHOOD:
            missing.append(f"{name}: damage and how often (question {q})")
            continue
        ls = NPRT_MATRIX[SIGNIFICANCE.index(sig) - 1][LIKELIHOOD.index(like)]
        if ls is None:
            fail_on.append(name)
            parts.append(dict(factor=name, value=None, source=f"{NPRT} Table 10: catastrophic and more than once every 10 years fails"))
            continue
        m = MITIGATION.get(mit, 1)
        v = ls * m
        if CLIMATE_AFFECTED[p]:
            nr_c += v
        else:
            nr_nc += v
        parts.append(dict(factor=name, value=v, source=f"{NPRT} Table 10: {ls} x mitigation {m:g}"
                          + ("" if mit else " (no mitigation entered, none assumed)") + f"; question {q}"))
    cid = _num(_ans(f, 38, "cid"))
    cid_assumed = cid is None
    cid = CID_MAX if cid is None else min(CID_MAX, max(1.0, cid))
    parts.append(dict(factor="Future climate change factor", value=cid,
                      source=f"{NPRT} Table 11, " + ("upper bound used until the NPRT calculator's factor is entered (question 38)"
                                                     if cid_assumed else "from the NPRT calculator (question 38)")))

    # Sea-level rise
    slr_cm, src = _num(_ans(f, 39, "slr_cm")), _ans(f, 39, "slr_src")
    if slr_cm is None and slr and slr.get("rise_cm"):
        slr_cm, src = slr["rise_cm"]["p50"], f"{slr['source']} (median; likely range {slr['rise_cm']['p17']:g}-{slr['rise_cm']['p83']:g} cm)"
    acc = _num(_ans(f, 39, "accretion_mm"))
    flood_sel, ero_sel = _ans(f, 39, "slr_flood"), _ans(f, 39, "slr_erosion")
    if slr_cm is not None:
        parts.append(dict(factor="Relative sea-level rise over 100 years", value=slr_cm, source=src or "entered, source not given (question 39)"))
    else:
        missing.append("Regional sea-level rise projection to year 100, SSP5-8.5, with its source (question 39; VMD0019)")
    if slr_cm is not None and acc is not None and acc * 100 / 10 > slr_cm:
        flood = 0
        fsrc = f"SLR guidance v1.0 §1.2.1: accretion of {acc:g} mm/yr ({acc * 10:g} cm in 100 years) outpaces the rise"
    elif flood_sel in SLR_FLOOD:
        flood = SLR_FLOOD.index(flood_sel)
        fsrc = "SLR guidance v1.0 Table 1 (question 39)"
    else:
        flood = None
        missing.append("Share of the area no longer suitable at year 100, from a terrain model, unless accretion outpaces the rise (question 39)")
    ero = SLR_EROSION.index(ero_sel) if ero_sel in SLR_EROSION else None
    if ero is None:
        missing.append("Shoreline retreat rate (question 39)")
    if flood is not None:
        parts.append(dict(factor="Coastal flooding", value=flood, source=fsrc))
    if ero is not None:
        parts.append(dict(factor="Coastal erosion", value=ero, source="SLR guidance v1.0 Table 2 (question 39)"))
    if flood is not None and ero is not None:
        parts += [dict(factor="Ecosystem degradation", value=max(flood, ero), source="SLR guidance v1.0 §1.1.1: the higher of flooding and erosion"),
                  dict(factor="Salinization", value=SALINIZATION, source="SLR guidance v1.0 §1.4.1: always 3 for tidal wetlands"),
                  dict(factor="SLR criteria total", value=max(flood, ero) + flood + ero + SALINIZATION,
                       source="Enter these four criteria in the NPRT calculator; it returns the SLR significance (question 40)")]
    impact, sig, adapt = _ans(f, 40, "slr_impact"), _ans(f, 40, "slr_sig"), _ans(f, 40, "slr_adapt")
    slr_score = None
    if sig == "Not applicable":
        slr_score = 0.0
    elif impact in SLR_IMPACT and sig in SIGNIFICANCE:
        base = NPRT_MATRIX[SIGNIFICANCE.index(sig) - 1][SLR_IMPACT.index(impact)]
        if base is None:
            fail_on.append("Sea-level rise")
        else:
            a = SLR_ADAPT.get(adapt, 1)
            slr_score = base * a
            parts.append(dict(factor="Sea-level rise", value=slr_score, source=f"{NPRT} Table 13: {base} x adaptation {a:g} (Table 14)"
                              + ("" if adapt else ", no adaptation entered, none assumed") + "; question 40"))
    else:
        missing.append("SLR impact level and significance from Verra's NPRT calculator (question 40)")
    known = nr_c * cid + nr_nc + (slr_score or 0)
    score = None if missing or fail_on else round(known, 1)
    fails = bool(fail_on) or known > 35
    if fail_on:
        note = f"Fails the NPRT: {', '.join(fail_on)} scores FAIL in Table {'13' if fail_on == ['Sea-level rise'] else '10'}."
    elif fails:
        note = f"Natural risk of {known:.1f} is above 35{' even before the missing parts' if missing else ''}: the project fails the NPRT (§2.4.6) and cannot be credited."
    elif score is not None:
        note = (f"Natural risk {score:g} of a maximum 35 (NPRT §2.4.6: above 35 fails)."
                + (f" Uses the upper-bound climate factor {CID_MAX:g}; the NPRT calculator's own factor may lower it." if cid_assumed else ""))
    else:
        note = (f"Not scored yet: {len(missing)} input{'s' if len(missing) != 1 else ''} missing. Natural risk above 35 fails the project "
                f"(NPRT §2.4.6). Parts known so far add up to {known:.1f}.")
    return dict(score=score, lower_bound=round(known, 1), parts=parts, fails=fails, missing=missing, note=note,
                cid_assumed=cid_assumed, nr_c=round(nr_c * cid, 2), nr_nc=round(nr_nc, 2), slr=slr_score)


SLR_API = "https://d3qt3aobtsas2h.cloudfront.net/edge/ws/search/sealevelgovglobal/projection"
_SLR_CACHE: dict = {}


def slr_projection(lat, lon, start_year=None, scenario="ssp585", timeout=15):
    """IPCC AR6 relative sea-level projection (total, including vertical land motion) for the nearest 1-degree ocean grid
    point, from the data behind NASA's Sea Level Projection Tool. Free and keyless, but the endpoint is not formally
    documented by NASA (it is listed by the World Bank Climate Knowledge Portal), so treat None as "enter it by hand".
    Returns dict(rise_cm=dict(p17, p50, p83), years=[from, to], grid=[lat, lon], scenario, confidence, source, url) or None.
    Heights run to 2150, so a start after 2050 is cut to 2150 and says so in `years`."""
    import json
    import urllib.request
    y0 = int(start_year or dt.date.today().year)
    key = (round(lat, 2), round(lon, 2), y0, scenario)
    if key in _SLR_CACHE:
        return _SLR_CACHE[key]
    cands = sorted({(a, b) for a in range(math.floor(lat) - 1, math.ceil(lat) + 2) for b in range(math.floor(lon) - 1, math.ceil(lon) + 2)},
                   key=lambda c: math.hypot(c[0] - lat, (c[1] - lon) * math.cos(math.radians(lat))))[:8]
    out = None
    for a, b in cands:
        url = f"{SLR_API}?lat={a}&lon={b}"
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "tidewise"}), timeout=timeout) as r:
                rows = json.loads(r.read())
        except Exception:
            continue
        row = next((x for x in rows if x.get("process") == "total" and x.get("scenario") == scenario and x.get("confidence") == "medium"), None)
        if not row:
            continue      # land cell: only an observed trajectory, no projection
        years = row["year"]
        y1 = min(y0 + 100, int(years[-1]))
        y0c = max(y0, int(years[0]))

        def at(series, y):
            for i in range(len(years) - 1):
                if years[i] <= y <= years[i + 1]:
                    return series[i] + (series[i + 1] - series[i]) * (y - years[i]) / (years[i + 1] - years[i])
            return series[-1]
        rise = {k: round((at(row[f"height_{n}"], y1) - at(row[f"height_{n}"], y0c)) * 100, 1) for k, n in (("p17", 17), ("p50", 50), ("p83", 83))}
        out = dict(rise_cm=rise, years=[y0c, y1], grid=[a, b], scenario=scenario, confidence="medium",
                   source=f"IPCC AR6 sea-level projections ({scenario.upper()}, medium confidence, {y0c}-{y1}), NASA Sea Level Projection Tool data, grid {a}, {b}",
                   url=url)
        break
    _SLR_CACHE[key] = out
    return out


# --- Strata ---------------------------------------------------------------------------------------------
FLOODING = {"in_band": "Within the natural stands' flooding range", "low_edge": "Lower (wetter) edge of the range",
            "high_edge": "Upper (drier) edge of the range", "too_wet": "Wetter than natural stands",
            "too_dry": "Drier than natural stands", "no_reference": "Flooding not judged", None: "Not assessed"}
# Cover classes use VM0033 v2.1's crown-cover breaks for the soil default (§8.1.4.2.3): under 15%, 15-50%, 50% or more.
# Cover is the share of the plot green on Sentinel-2 (NDVI 0.2 or more) in the months before planting, else the share
# ESA WorldCover 2021 maps as mangrove. Neither is crown cover, so strata are a proposal for ground-truthing.
COVER = [(15, "bare", "Bare (under 15% cover)"), (50, "sparse", "Sparse (15 to 50% cover)"), (101, "vegetated", "Vegetated (50% or more cover)")]
STRATA_NOTE = ("Proposed strata: flooding band x cover before planting. VM0033 v2.1 §5.2 requires strata that are spatially "
               "discrete, add up to the project area and are ground-truthed against land-cover maps under 10 years old. Each "
               "plot is placed whole in one stratum; a plot that spans bands must be split after the site visit.")


def _green_before(a):
    if a.get("green_before_pct") is not None:
        return a["green_before_pct"]
    planted = (a.get("planted") or "").replace("-", "")
    xs = sorted(n["cover"] for n in a.get("ndvi") or [] if n.get("cover") is not None and n["date"] < planted)
    if not xs:
        return None
    return xs[len(xs) // 2] if len(xs) % 2 else (xs[len(xs) // 2 - 1] + xs[len(xs) // 2]) / 2


def strata(plots):
    """Carbon-area plots grouped by flooding band x cover type. Returns a list of
    dict(key, name, plots=[names], area_ha, flooding, cover, cover_basis) sorted by area, largest first."""
    out = {}
    for p in plots:
        if not counts(p):
            continue
        a = p.get("assessment") or {}
        verdict = a.get("verdict") if a else None
        cov, basis = _green_before(a) if a else None, "Sentinel-2 green cover before planting"
        if cov is None and a.get("plot_mangrove_pct") is not None:
            cov, basis = a["plot_mangrove_pct"], "ESA WorldCover 2021 mangrove share"
        ck, cname = ("unknown", "Cover not measured") if cov is None else next((k, n) for lim, k, n in COVER if cov < lim)
        key = f"{verdict or 'none'}:{ck}"
        s = out.setdefault(key, dict(key=key, name=f"{FLOODING.get(verdict, FLOODING['no_reference'])}, {cname[0].lower() + cname[1:]}",
                                     plots=[], area_ha=0.0, flooding=verdict, cover=ck, cover_basis=set()))
        s["plots"].append(p["name"])
        s["area_ha"] += area_ha(p["polygon"])
        if cov is not None:
            s["cover_basis"].add(basis)
    res = []
    for s in out.values():
        s["area_ha"] = round(s["area_ha"], 2)
        s["cover_basis"] = ", ".join(sorted(s["cover_basis"])) or None
        res.append(s)
    return sorted(res, key=lambda s: -s["area_ha"])


# --- Control plots (VM0033 v3.0 draft) --------------------------------------------------------------------
def control_comparison(plots):
    """Baseline evidence from satellite control plots (purpose "control"): unplanted ground matched to the project, as the
    VM0033 v3.0 draft uses for its baseline and additionality. Returns None without control plots, else
    dict(project=dict(plots, area_ha, green_before_pct, green_now_pct, flooding_pct), controls=[dict(name, area_ha,
    green_before_pct, green_now_pct, flooding_pct, change_pts, project_change_pts, assessed)], note)."""
    ctrl = [p for p in plots if p.get("purpose") == "control"]
    if not ctrl:
        return None
    proj = [p for p in plots if counts(p) and p.get("assessment")]

    def wavg(xs):
        xs = [(v, w) for v, w in xs if v is not None]
        return round(sum(v * w for v, w in xs) / sum(w for _, w in xs), 1) if xs and sum(w for _, w in xs) else None
    pa = dict(plots=len(proj), area_ha=round(sum(area_ha(p["polygon"]) for p in proj), 2),
              green_before_pct=wavg([(_green_before(p["assessment"]), area_ha(p["polygon"])) for p in proj]),
              green_now_pct=wavg([(p["assessment"].get("green_cover_pct"), area_ha(p["polygon"])) for p in proj]),
              flooding_pct=wavg([(None if p["assessment"].get("site_F") is None else p["assessment"]["site_F"] * 100, area_ha(p["polygon"])) for p in proj]))
    pchange = None if pa["green_before_pct"] is None or pa["green_now_pct"] is None else round(pa["green_now_pct"] - pa["green_before_pct"], 1)
    rows = []
    for p in ctrl:
        a = p.get("assessment") or {}
        b, n = (_green_before(a), a.get("green_cover_pct")) if a else (None, None)
        rows.append(dict(name=p["name"], area_ha=round(area_ha(p["polygon"]), 2), assessed=bool(a),
                         green_before_pct=None if b is None else round(b, 1), green_now_pct=n,
                         flooding_pct=None if a.get("site_F") is None else round(a["site_F"] * 100),
                         change_pts=None if b is None or n is None else round(n - b, 1), project_change_pts=pchange))
    note = ("Control plots are unplanted ground near the project with similar flooding. Their change in green cover since the "
            "project's planting date stands in for what would have happened without the project (VM0033 v3.0 draft baseline "
            "and additionality from satellite control plots). v3.0 is not final; v2.1 projects still need AR-Tool02 or VMD0052.")
    if any(not r["assessed"] for r in rows):
        note += " Run the assessment on every control plot with the project's planting date."
    return dict(project=pa, controls=rows, note=note)
