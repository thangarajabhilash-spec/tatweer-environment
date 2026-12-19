"""Draft registry documents, filled in from the project. Each follows the section structure of the official template it
names (docs/research/document-templates.md). Anything the tool cannot know is marked [To complete: ...] so nothing
reads as settled when it is not. Drafts are in English: Verra and Gold Standard take submissions in English only."""
from __future__ import annotations

import contextvars
import datetime as dt
import json
import re
from urllib.parse import quote

import carbon
import species
import workflow
from geofiles import area_ha, centroid

GWP_CH4, GWP_N2O = 28, 265       # IPCC AR5 100-year values; check against the VCS Standard version applied
CH4_DEFAULT = 0.0056             # t CH4/ha/yr, VM0033 v2.1 §8.1.4.5.4, salinity ≥ 20 ppt (Gulf water is typically above 40 ppt)
N2O_DEFAULT = 0.000487           # t N2O/ha/yr, VM0033 v2.1, non-seagrass wetland, salinity > 18 ppt
MIN_BUFFER = 12                  # %, AFOLU Non-Permanence Risk Tool v4.2 minimum overall rating


# One render at a time per request: which document, its saved field values, and how gaps are written.
_STATE = contextvars.ContextVar("doc_state", default=None)


# Fields that mean the same thing in several documents. A value typed in one fills the others, with a link back.
SHARED = {"project-id": "Registry project ID", "proponent": "Proponent organisation", "proponent-contact": "Proponent contact person",
          "proponent-email": "Proponent email", "start-date": "Project start date", "registry-account": "Registry account number",
          "landholder": "Landholder or land authority", "vintages": "Vintages"}


def _shared(share):
    st = _STATE.get()
    try:
        v = json.loads(((st["all"].get("_shared") or {}).get(share)) or "null")
        return v if isinstance(v, dict) and v.get("v") else None
    except ValueError:
        return None


def TC(what, share=None):
    """A gap the proponent fills in on the document's screen. Each gets a stable key from its wording (plus a count
    when the same wording repeats), so a value typed once stays in place when the draft is regenerated. With share,
    the value is common to several documents: one typed in another document fills this one, with a link to it."""
    st = _STATE.get()
    if st is None:
        return f"[To complete: {what}]"
    base = re.sub(r"[^a-z0-9]+", "-", what.lower()).strip("-")[:48] or "field"
    st["seen"][base] = st["seen"].get(base, 0) + 1
    key = base if st["seen"][base] == 1 else f"{base}-{st['seen'][base]}"
    st["total"] += 1
    val = _clean(st["inputs"].get(key) or "")
    got = None if val or not share else _shared(share)
    if got:
        val = _clean(got["v"])
    if not val:
        st["open"] += 1
    if st["mode"] == "ui":      # tokens the document screen turns into fields
        sh = share or ""
        if got and got.get("doc") != st["doc"]:
            return f"⟦h:{key}:{sh}:{got.get('doc') or ''}:{_q(val)}:{_q(what)}⟧"
        return f"⟦f:{key}:{sh}:{_q(val)}:{_q(what)}⟧" if val else f"⟦g:{key}:{sh}:{_q(what)}⟧"
    return val or f"[To complete: {what}]"


def IMG(key, caption, kind="photo"):
    """Images the document should carry: photos to upload, or for a map either an upload or the map drawn from the site data."""
    st = _STATE.get()
    if st is None:
        return ""
    try:
        items = json.loads(st["inputs"].get("img-" + key) or "[]")
    except ValueError:
        items = []
    if st["mode"] == "ui":
        return f"⟦img:{key}:{kind}:{_q(caption)}⟧"
    out = []
    for i, x in enumerate(items):
        src = f"/api/projects/{st['pid']}/map.svg" if x.get("site") else f"/api/attachments/{x.get('id')}"
        out.append(f"![{_clean(x.get('caption') or caption)}]({src})")
    return "\n\n".join(out)


def _q(x):
    """Quote text for a token, so it survives the Markdown pass (no |, *, _ or : left)."""
    return quote(str(x), safe="").replace("_", "%5F")


def _clean(x):
    return str(x).replace("\n", " ").replace("|", "/").strip()


def _key(base):
    st = _STATE.get()
    base = re.sub(r"[^a-z0-9]+", "-", base.lower()).strip("-")[:48] or "text"
    st["seen"]["e:" + base] = st["seen"].get("e:" + base, 0) + 1
    n = st["seen"]["e:" + base]
    return base if n == 1 else f"{base}-{n}"


def _saved(key):
    try:
        v = json.loads((_STATE.get() or {}).get("inputs", {}).get("e-" + key) or "null")
        return v if isinstance(v, dict) and "t" in v else None
    except ValueError:
        return None


def E(key, text):
    """Wording the tool suggests rather than knows: the proponent can rewrite it on the document's screen. The edit is
    kept with the wording it replaced, so if the project data later changes that wording the screen says so.
    Text that already holds a field to complete is left as it is (its fields are editable)."""
    st = _STATE.get()
    text = str(text)
    if st is None or "⟦" in text:
        return text
    k = _key(key)
    v = _saved(k)
    shown = _clean(v["t"]) if v else text
    if st["mode"] != "ui":
        return shown
    state = "d" if not v else "s" if v.get("b") != text else "u"
    return f"⟦e:{k}:{state}:{_q(shown)}:{_q(text)}⟧"


def V(key, text):
    """The current wording of an editable piece, as plain text, for reuse elsewhere in the same document."""
    st = _STATE.get()
    if st is None:
        return text
    base = re.sub(r"[^a-z0-9]+", "-", key.lower()).strip("-")[:48] or "text"
    v = _saved(base)
    return _clean(v["t"]) if v else text


def _ctx(project, plots, est):
    """Everything the drafts share, worked out once."""
    f = carbon.merged(project.get("answers") or {}, plots)
    g = lambda q, k: (lambda v: None if v in (None, "", carbon.DK) else v)(f.get(q, {}).get(k))
    use = [p for p in plots if carbon.counts(p)]
    dates = sorted(p["planting_date"] for p in use if p.get("planting_date"))
    contacts = project.get("contacts") or []
    who = lambda role: [c for c in contacts if c.get("role") == role]
    proponent = (who("proponent") or [{}])[0].get("org") or (who("proponent") or [{}])[0].get("name") or g(29, "proponent")
    years = int(est.get("years") or 20)          # crediting period: the years chosen for the estimate
    longevity = int(g(20, "longevity") or years)
    meth = (project.get("carbon") or {}).get("methodology") or "VM0033-2.1"
    kinds = sorted({species.key(p) for p in use}) or [species.DEFAULT]
    return dict(f=f, g=g, use=use, host=carbon.host_country(use or plots), start=dates[0] if dates else None, who=who, proponent=proponent, years=years, meth=meth,
                longevity=longevity, kinds=kinds, flags=carbon.red_flags(project.get("answers") or {}, plots), pre=carbon.prefill(project, plots),
                today=dt.date.today().isoformat(), area=sum(area_ha(p["polygon"]) for p in use))


def _table(head, rows, add=None):
    """A Markdown table. The proponent can add their own rows to any table on the document's screen."""
    out = ["| " + " | ".join(head) + " |", "|" + "---|" * len(head)]
    out += ["| " + " | ".join(str(c) for c in r) + " |" for r in rows]
    st = _STATE.get()
    if st is not None and not add:
        add = "t-" + _key("-".join(head)[:40])
    if add and st is not None:
        try:
            extra = [r for r in json.loads(st["inputs"].get("rows-" + add) or "[]") if any(str(c).strip() for c in r)]
        except ValueError:
            extra = []
        n = len(head)
        for i, r in enumerate(extra):
            cells = [(list(r) + [""] * n)[:n][j] for j in range(n)]
            out.append("| " + " | ".join(f"⟦x:{add}:{i}:{j}:{_q(_clean(c))}⟧" if st["mode"] == "ui" else _clean(c) or "–" for j, c in enumerate(cells)) + " |")
        if st["mode"] == "ui":
            out += ["", f"⟦add:{add}:{n}⟧"]
    return out


def _species_text(kinds):
    return ", ".join(f"{species.get(k)['common']} (*{species.get(k)['name']}*)" for k in kinds)


def _flood(a):
    if not a:
        return "not assessed"
    band = a.get("reference_band")
    s = f"under water on {round(a['site_F'] * 100)}% of {a['passes_used']} clear Sentinel-2 passes"
    return s + (f"; natural stands nearby {round(band[0] * 100)}–{round(band[1] * 100)}%" if band else "; no natural stand within reach to compare")


def nprt_score(c):
    """Indicative non-permanence inputs we can judge from the answers. Most factors need the official calculation tool."""
    g = c["g"]
    landward = g(23, "landward")
    adapt = {"Open land": (0.5, "Open land behind the site leaves room for mangroves to move inland (ecosystem-based adaptation)"),
             "Road or seawall": (0.6, "A road or seawall behind the site acts as a protection barrier but blocks inland migration"),
             "Buildings": (1.0, "Buildings behind the site leave no room to move and no planned adaptation")}.get(landward)
    tenure = g(2, "tenure")
    rights = g(2, "rights")
    consult = g(25, "consult")
    return dict(adapt=adapt, tenure=tenure, rights=rights, consult=consult, longevity=c["longevity"],
                fails=[x for x in [
                    c["longevity"] < 30 and "Project longevity under 30 years fails the project longevity factor",
                    tenure == "Not secured yet" and "Land tenure not secured: the land tenure factor cannot be scored yet",
                ] if x])


# ---------------------------------------------------------------------------------------------------------------
def pd(project, plots, est, price=None):
    """VCS Project Description, v5.0A structure."""
    c = _ctx(project, plots, est)
    g, use = c["g"], c["use"]
    m = next((x for x in carbon.METHODOLOGIES if x["id"] == c["meth"]), carbon.METHODOLOGIES[0])
    vvb = c["who"]("vvb")
    yearly = [(y, carbon.estimate(plots, **{**(project.get("estimate_inputs") or {}), "years": y})["tco2e"] or 0) for y in range(1, c["years"] + 1)]
    L = [f"# {project['name']}", "", "**VCS Project Description, draft.** Structure: VCS Project Description Template v5.0A. "
         "Methodology: " + m["name"] + ".", "",
         f"_Generated by Tidewise on {c['today']} from the project's site checks and answers. Not submitted to any registry. "
         "Every quantity is an ex-ante estimate and must be confirmed by field measurement and an accredited VVB._", ""]
    L += _table(["Item", "Value"], [
        ["Project title", project["name"]],
        ["Project ID", TC("assigned by Verra at pipeline listing", "project-id")],
        ["Crediting period", f"{c['start'] or TC('start date', 'start-date')} to {_add_years(c['start'], c['years']) if c['start'] else TC('end date')} ({c['years']} years)"],
        ["Original date of issue", c["today"]], ["Most recent date of issue", c["today"]], ["Version", E("version", "0.1 (draft)")],
        ["VCS Standard version", E("vcs-version", "4.7 (v5.0A template, for projects starting before 1 Jul 2027)")],
        ["Prepared by", c["proponent"] or TC("proponent organisation", "proponent")]])
    L += ["", "## 1 Project details", "", "### 1.1 Summary description of the project", ""]
    L += [E("summary", f"The project restores mangroves on {c['area']:.2f} ha of tidal land in {project.get('region') or 'the UAE'}, in {len(use)} "
          f"plot{'s' if len(use) != 1 else ''}, planting {_species_text(c['kinds'])}. "
          + (f"About {est['planted']:,} saplings are planned or planted. " if est.get("planted") else "")
          + (f"The ex-ante estimate is about {est['tco2e']:,.0f} tCO2e over {est['years']} years before buffer and uncertainty deductions, "
             f"{est['biomass_tco2e']:,.0f} t in tree biomass and {est['soil_tco2e']:,.0f} t in soil. " if est.get("tco2e") else "")
          + "Before planting, each plot's tidal flooding was compared with nearby natural mangroves using Sentinel-2 imagery, to show the site can support mangroves.")]
    L += ["", "### 1.2 Audit history", ""] + _table(["Audit type", "Period", "Program", "VVB", "Years"], [[E("audit", "None yet"), "–", "–", "–", "–"]], add="audits")
    L += ["", "### 1.3 Sectoral scope and project classification", ""]
    L += _table(["Item", "Value"], [["Sectoral scope", E("scope", "14: Agriculture, Forestry and Other Land Use (AFOLU)")],
                                    ["AFOLU project category", E("category", "Wetlands Restoration and Conservation (WRC)")],
                                    ["Project activity type", E("activity", "Restoring Wetland Ecosystems (RWE), with planting of native mangroves.") + " "
                                     + TC("confirm with the VVB whether the ARR + RWE combination applies")]])
    L += ["", "### 1.4 Project eligibility", ""]
    if c["flags"]:
        L += ["Answers that affect eligibility:", ""] + [f"- **{x['level'].capitalize()}:** {x['text']}" for x in c["flags"]]
    else:
        L += ["No blocking answers were given in the eligibility questionnaire."]
    L += ["", f"The project area excludes native ecosystems cleared in the 10 years before the start date: "
              f"{'confirmed, none cleared' if g(7, 'cleared') == 'No' else TC('confirm no clearing in the last 10 years')}."]
    L += ["", "### 1.5 Project proponent", ""] + _people(c["who"]("proponent"), c["proponent"])
    others = [x for x in (project.get("contacts") or []) if x.get("role") not in ("proponent",)]
    L += ["", "### 1.6 Other entities involved in the project", ""] + (_people(others) if others else [TC("consultant, landholder, community organisations and their roles")])
    L += ["", "### 1.7 Ownership", "", f"Land or seabed: {g(2, 'tenure') or TC('who holds the land')}. Carbon rights in writing: {g(2, 'rights') or TC('status of the carbon rights agreement')}.",
          "Evidence of the right to operate and the right to the reductions and removals is attached as " + TC("agreement reference") + "."]
    L += ["", "### 1.8 Project start date and initial crediting period start date", "",
          f"Project start date: {c['start'] or TC('first planting date', 'start-date')}, the first planting in the project area. The crediting period starts on the same date."]
    L += ["", "### 1.9 Project crediting period", "", f"{c['years']} years, from {c['start'] or TC('start', 'start-date')}. VCS allows 20 to 100 years for WRC projects; "
          "project longevity must be at least the crediting period" + (f" and is {c['longevity']} years." if g(20, "longevity") else ". " + TC("project longevity")) + " Change the period on the Derisk tab."]
    avg = (est["tco2e"] or 0) / max(est.get("years") or 1, 1)
    L += ["", "### 1.10 Project scale", "", E("scale", f"Average about {avg:,.0f} tCO2e a year, below 300,000 tCO2e a year: a project, not a large project.")]
    L += ["", "### 1.11 Project design", "", E("design", f"A single project made of {len(use)} discrete parcel{'s' if len(use) != 1 else ''} (not a grouped project).")]
    L += ["", "### 1.12 Conditions prior to project initiation", ""]
    for p in use:
        a = p.get("assessment") or {}
        gb = a.get("green_before_pct")
        L.append(f"- **{p['name']}** ({area_ha(p['polygon']):.2f} ha): {_flood(a)}"
                 + (f"; {a['plot_mangrove_pct']:g}% already mangrove (ESA WorldCover 2021)" if a.get("plot_mangrove_pct") is not None else "")
                 + (f"; green cover before planting {gb:.0f}%" if gb is not None else "") + ".")
    hist = [x for x in (carbon.history_line(p["name"], (p.get("assessment") or {}).get("history")) for p in use) if x]
    L += ["", "**Ten-year vegetation history (Landsat).** " + (" ".join(hist) if hist else TC("evidence of the site's condition over the 10 years before the start, e.g. run the site check again for the Landsat history"))]
    L += ["", IMG("before", "Photos of the site before planting")]
    L += ["", f"Why the ground is bare: {g(8, 'origin') or TC('natural, dredging, reclamation, causeway or clearing, with evidence')}."]
    L += ["", "### 1.13 Description of the project activity", "",
          f"Species: {_species_text(c['kinds'])}. Planting material: {g(12, 'source') or TC('nursery saplings or propagules')}. "
          f"Planting phases: {g(12, 'phases') or TC('number of phases')}. Earthworks: {g(13, 'works') or TC('none, channels, berm removal or sediment')}."]
    L += ["", "### 1.14 Project location", ""] + _table(["Plot", "Area (ha)", "Centroid (lat, lon)", "Planting date"],
        [[p["name"], f"{area_ha(p['polygon']):.2f}", "{:.5f}, {:.5f}".format(*reversed(centroid(p["polygon"]))), p.get("planting_date") or "–"] for p in use])
    L += ["", IMG("location-map", "Map of the project area", "map")]
    L += ["", E("boundary", "The boundary is in the geolocation (KML) file exported from Tidewise.")]
    L += ["", "### 1.15 Compliance with laws and other regulatory frameworks", "",
          E("laws", "Relevant UAE law includes Federal Law No. 24 of 1999 on the protection and development of the environment, and in Abu Dhabi the permits of the Environment Agency – Abu Dhabi (EAD).") + " "
          f"Is the planting required by law, permit or contract? {g(15, 'required') or TC('answer in the eligibility questions')}. " + f"EAD approval for the planting: {g(2, 'ead') or TC('granted, applied for or not yet')}. " + TC("list permits held, with reference numbers")]
    L += ["", "### 1.16 Double counting and participation with other GHG programs", "",
          f"Already claimed under another program: {g(28, 'claim') or TC('yes or no')}."]
    L += ["", "### 1.17 Double claiming, other forms of credit, and Scope 3 emissions", "",
          f"Host country: {c['host']['country'] or TC('country')}. Article 6 authorisation, from {c['host']['authority'] or TC('the authorising body')}: {g(44, 'art6') or TC('not requested, requested or granted')}. " + E("other-credits", "The project does not seek other environmental credits for the same reductions.") + " "
          + TC("confirm no sponsorship or CSR claim on the same trees")]
    if g(44, "ccp") == "Yes":
        L += ["", "**Core Carbon Principles (CCP) label.** The project intends its credits to carry the ICVCM CCP label. "
              + E("ccp", "The label depends on the VCS Program and the methodology category being CCP-approved by the ICVCM; the project applies the approved methodology version and any conditions the ICVCM set for its category, and keeps the evidence in the project record.") + " "
              + f"Methodology version used: {TC('version, as on the ICVCM approved list')}. CCP conditions for this category and how they are met: {TC('conditions and evidence')}. "
              + f"CCP attributes: host-country authorisation by {c['host']['authority'] or TC('the authorising body')} ({g(44, 'art6') or 'not requested'}); "
              + f"quantified SDG impacts: {len(_sdg_rows(g, c, est, plots))} indicator(s), in section 1.18."]
    rows = _sdg_rows(g, c, est, plots)
    L += ["", "### 1.18 Sustainable development contributions", "", E("co-benefits", "Mangroves also give fish nursery habitat and protect the shore."), ""] + _table(
        ["SDG", "Indicator", "Value", "How it is measured"],
        [[r[0], r[1], r[2], TC("method and evidence, e.g. survey, payroll, site data")] for r in rows] or [[TC("SDG"), TC("indicator"), TC("value"), TC("method")]], add="sdgs")
    L += ["", "### 1.19 Additional information", "", f"Leakage management: the use displaced is {g(10, 'use') or (E('use-sat', _current_use(use)) if _current_use(use) else TC('current use of the area'))}. " + E("sensitive", "Commercially sensitive information: none identified.")]
    L += ["", "## 2 Safeguards and stakeholder engagement", "", "### 2.1 Stakeholder engagement and consultation", "",
          f"Status: {g(25, 'consult') or TC('consultation status')}. " + E("sep", "The stakeholder engagement plan drafted by Tidewise lists who is affected and how they are consulted.") + " "
          + TC("dates, process, outcome and how input changed the design"), "",
          E("public-comments", "Public comments: received during the 30-day comment period after listing.") + " " + TC("comments and actions taken")]
    L += ["", "### 2.2 Risks to stakeholders and the environment", ""] + _table(["Risk identified", "Mitigation"], [
        [E("risk-1", g(24, "threat") or "Storms, oil spills, dredging"), TC("mitigation")], [E("risk-2", "Loss of access for fishers or recreation"), TC("mitigation agreed in consultation")]], add="risks")
    L += ["", "### 2.3 Respect for human rights and equity", ""] + _table(["Topic", "Risk", "How it is handled"], [
        ["Labour and working conditions", TC("risk"), TC("contracts, equal pay, no forced or child labour, safety on tidal flats")],
        ["Human rights and consent", TC("risk"), TC("consent process for anyone whose use of the shore changes")],
        ["Cultural heritage", E("heritage", "Coastal and island sites in Al Dhafra can hold archaeological remains."), TC("heritage survey or authority clearance before planting")],
        ["Benefit sharing", TC("risk"), TC("who receives credit revenue, jobs or nursery work, and how it is agreed")],
        ["Grievances", E("grievance-risk", "Complaints with no route to the proponent."), TC("grievance mechanism: contact, response time, record kept")]], add="rights")
    L += ["", "### 2.4 Ecosystem health", "", f"Species planted are native to the Gulf: {_species_text(c['kinds'])}. "
          f"Overlap with protected or sensitive habitat: {g(26, 'habitat') or TC('protected areas, seagrass, bird feeding flats')}. "
          + E("flats", "Planting on bare intertidal flats converts one habitat to another; birds that feed on open flats must be considered.")]
    L += ["", "## 3 Application of methodology", "", "### 3.1 Methodology details", ""] + _table(["Type", "Reference ID", "Title", "Version"], [
        ["Methodology", "VM0033", "Methodology for Tidal Wetland and Seagrass Restoration", "2.1"],
        [E("t1", "Tool"), E("t1-id", "AR-Tool14"), E("t1-title", "Estimation of carbon stocks and change in carbon stocks of trees and shrubs"), E("t1-v", "v4.2 (check the CDM page for the current version)")],
        [E("t2", "Tool"), E("t2-id", "AR-Tool04"), E("t2-title", "Significance of GHG emissions (de minimis below 5%)"), E("t2-v", "v1.0 (check the CDM page for the current version)")],
        [E("t3", "Module"), E("t3-id", "VMD0052"), E("t3-title", "Demonstrating additionality of tidal wetland restoration (activity method)"), "v1.0, 8 Sep 2020"],
        [E("t4", "Module"), E("t4-id", "VMD0019"), E("t4-title", "Methods to project future conditions (sea-level rise)"), TC("version")]], add="tools")
    L += ["", "### 3.2 Applicability and eligibility of methodology", ""] + _table(["Applicability condition", "Justification"], [
        ["Restores tidal wetland by (re)introducing native plants or hydrological change", E("app-1", f"Planting {_species_text(c['kinds'])}; earthworks: {g(13, 'works') or '–'}")],
        ["No land use that could be displaced, or it is excluded or continues", f"Current use: {g(10, 'use') or TC('use')}"],
        ["No clearing of native ecosystems within 10 years before the start", g(7, "cleared") == "No" and "None cleared" or TC("evidence")],
        ["No lowering of water tables, burning of organic soil or nitrogen fertiliser", g(11, "practice") or TC("confirm")]])
    L += ["", "### 3.3 Project boundary", "", "**Carbon pools**", ""] + _table(["Pool", "Included", "Justification"], [
        [n, E(f"pool-{n}", inc), E(f"pool-{n}-why", why)] for n, inc, why in [
            ("Above-ground tree biomass", "Yes", "Main pool of planted mangroves"), ("Below-ground biomass", "Yes", "Mangrove roots are a large share of biomass"),
            ("Soil", "Yes", "VM0033 default accumulation used ex ante"), ("Above-ground non-tree biomass", "No", "Bare flat; conservative"),
            ("Litter and dead wood", "No", "Optional for WRC; conservative"), ("Wood products", "No", "No harvest")]])
    L += ["", "**GHG sources**", ""] + _table(["Scenario", "Source", "Gas", "Included", "Justification"], [
        ["Baseline", "Microbial", "CH4, N2O", E("src-b", "No"), E("src-b-why", "Conservatively excluded (VM0033 Table 2)")],
        ["Project", "Microbial", "CH4", "Yes", f"Default {CH4_DEFAULT} t CH4/ha/yr for salinity ≥ 20 ppt. " + (carbon.salinity_check(project.get("answers") or {}, plots).get("flag") or "Salinity confirmed at or above 20 ppt.")],
        ["Project", "Microbial", "N2O", "Yes", E("src-n2o", f"Default {N2O_DEFAULT} t N2O/ha/yr for salinity > 18 ppt")],
        ["Project", "Fossil fuel", "CO2", "Yes" if g(13, "works") not in (None, "None") else "No",
         E("src-fuel", "Machinery moves soil" if g(13, "works") not in (None, "None") else "Planting without soil movement")]], add="sources")
    L += ["", "**Stratification.** " + E("strata", "Strata follow tidal flooding measured by Tidewise from Sentinel-2.") + " " + TC("ground-truth strata and add salinity strata"), ""]
    L += _table(["Stratum", "Plots", "Area (ha)", "Flooding", "Cover before planting"],
                [[s["name"], ", ".join(s["plots"]), f"{s['area_ha']:.2f}", FLOOD_LABEL.get(s["flooding"], s["flooding"] or "not assessed"), f"{s['cover']} ({s['cover_basis']})"] for s in carbon.strata(use)], add="strata")
    L += ["", E("strata-note", carbon.STRATA_NOTE)]
    L += ["", "**Sea-level rise.** " + E("slr", {"Open land": "Open land behind the site leaves room to move inland.", "Road or seawall": "A road or seawall behind the site blocks inland migration.",
                                         "Buildings": "Buildings behind the site leave no room to move."}.get(g(23, "landward"), TC("what is behind the site")))
          + f" Sediment accretion data: {g(23, 'accretion') or TC('measured or published')}. " + (E("slr-ar6", _slr(use, c["start"])) if _slr(use, c["start"]) else TC("regional relative sea-level rise to t = 100 (VMD0019)"))]
    L += ["", "### 3.4 Baseline scenario", "", E("baseline", (f"Without the project the area stays as it is: partly mangrove already (up to {max((p.get('assessment') or {}).get('plot_mangrove_pct') or 0 for p in use):.0f}% of a plot, see below), the rest {('bare tidal flat' if (g(8, 'origin') or '').startswith('Naturally') else 'unvegetated or degraded tidal land')}. Existing mangrove is baseline carbon, not a project removal."
                      if any(((p.get('assessment') or {}).get('plot_mangrove_pct') or 0) >= 15 for p in use)
                      else f"Without the project the area stays {('bare tidal flat' if (g(8, 'origin') or '').startswith('Naturally') else 'unvegetated or degraded tidal land')}.")) + " "
          + (c["pre"].get(17) or TC("evidence on natural recruitment")) + " Mangroves cannot establish without planting "
          + ("or earthworks " if g(13, "works") not in (None, "None") else "") + "because " + TC("the barrier to natural regeneration, e.g. no propagule supply")]
    cc = carbon.control_comparison(plots)
    if cc:
        L += ["", "**Control plots (baseline evidence).** " + cc["note"], ""] + _table(["Control plot", "Area (ha)", "Green cover before", "Green cover now", "Change (points)", "Project change (points)"],
            [[x["name"], f"{x['area_ha']:.2f}", _pct(x.get("green_before_pct")), _pct(x.get("green_now_pct")), _pct(x.get("change_pts"), ""), _pct(x.get("project_change_pts"), "")] for x in cc["controls"]])
    else:
        L += ["", E("no-controls", "No control plots yet. VM0033 v3.0 bases the baseline and additionality on satellite control plots: draw nearby unrestored areas with the purpose Control plot to start building that evidence.")]
    L += ["", "### 3.5 Additionality", "", "**Regulatory surplus.** " + (f"Required by law, permit or contract: {g(15, 'required')}." if g(15, "required")
          else E("surplus", "Not required by law, permit or contract: every counted plot is marked voluntary, CSR or for carbon credits in Tidewise, and plots planted under a permit are left out.")
          if use and all(p.get("purpose") in ("voluntary", "csr", "carbon") for p in use) else TC("is the planting required by law?"))
          + " " + E("surplus", "The UAE is a high-income country, so any mandate counts against surplus."), "",
          "**Activity method (VMD0052).** " + TC("confirm the activity is on the positive list"), "",
          f"**Without carbon revenue:** {g(30, 'without') or TC('would it happen anyway?')}. Share of cost carbon revenue must cover: "
          f"{str(g(16, 'share')) + '%' if g(16, 'share') is not None else TC('%')}. Main barrier: {g(16, 'barrier') or TC('barrier')}.", "",
          f"**Common practice:** {g(31, 'common') or TC('similar planting without carbon finance nearby?')}. " + E("common", "Abu Dhabi has planted mangroves for decades with public funding; expect the VVB to ask how this project differs.")]
    L += ["", "### 3.6 Methodology deviations", "", E("deviations", "None.")]
    L += ["", "## 4 Quantification of estimated reductions and removals", "", "### 4.1 Baseline emissions", "",
          E("baseline-zero", "Baseline carbon stock change on the bare flat is taken as zero, which is conservative where no vegetation grows.") + " " + TC("confirm with baseline soil cores")]
    ch4 = CH4_DEFAULT * GWP_CH4 * c["area"]
    n2o = N2O_DEFAULT * GWP_N2O * c["area"]
    L += ["", "### 4.2 Project emissions", "", f"Methane: {CH4_DEFAULT} × {GWP_CH4} × {c['area']:.2f} ha = {ch4:.2f} tCO2e a year. "
          f"Nitrous oxide: {N2O_DEFAULT} × {GWP_N2O} × {c['area']:.2f} ha = {n2o:.2f} tCO2e a year. GWPs are IPCC AR5; " + TC("confirm the GWP set required")]
    L += ["", "**Allochthonous carbon (VM0033 v2.1 §8.1.4.2.7).** " + (f"{est['alloch_pct']:g}% of soil carbon deducted as carbon washed in from elsewhere: {est.get('alloch_tco2e') or 0:,.0f} tCO2e." if est.get("alloch_set")
          else f"{est.get('alloch_tco2e') or 0:,.0f} tCO2e deducted. " + (est.get("alloch_note") or "") + (f" Source: {est['alloch_source']}" if est.get("alloch_source") else "") + " " + TC("allochthonous carbon share, with its source (published value or field cores)"))]
    L += ["", "**Tree carbon method.** " + (est.get("method_note") or "")]
    L += ["", "### 4.3 Leakage emissions", "", E("leakage", "None, where the applicability conditions on displaced land use are met (VM0033 §8.4).")]
    L += ["", "### 4.4 Other relevant quantification", "", E("buffer", f"Buffer: {MIN_BUFFER}% assumed, the minimum overall rating of the AFOLU Non-Permanence Risk Tool v4.2. "
          "The Non-Permanence Risk Report sets the real figure. For comparison, Vanga Blue Forest (Kenya) holds back 20% for risk and 5% for leakage.") + " "
          + (E("lta", f"Long-Term Average GHG benefit, indicative: {sum(v for _, v in yearly) / len(yearly):,.0f} tCO2e, the mean of the cumulative estimate over each year of the {c['years']}-year crediting period, before buffer.")
             if yearly and any(v for _, v in yearly) else TC("Long-Term Average for removals"))]
    L += ["", "### 4.5 Estimated reductions and removals", "",
          E("removals", "Removals by year: tree biomass from Mubarraz Island growth data (Abu Dhabi), soil at the VM0033 default once crown cover passes 15%. "
          "These are Tidewise's indicative figures, not AR-Tool14 results."), ""]
    rows, prev, tot = [], 0.0, [0.0] * 4
    start_year = int(c["start"][:4]) if c["start"] else None
    for y, cum in yearly:
        gross = max(cum - prev, 0)
        prev = cum
        proj = ch4 + n2o
        buf = max(gross - proj, 0) * MIN_BUFFER / 100
        net = max(gross - proj - buf, 0)
        for i, v in enumerate([gross, proj, buf, net]):
            tot[i] += v
        if y <= 10 or y % 10 == 0 or y == c["years"]:
            rows.append([f"{start_year + y - 1 if start_year else 'Year ' + str(y)}", f"{gross:,.0f}", f"{proj:,.1f}", "0", f"{buf:,.0f}", f"{net:,.0f}"])
    rows.append(["**Total**", f"**{tot[0]:,.0f}**", f"**{tot[1]:,.0f}**", "**0**", f"**{tot[2]:,.0f}**", f"**{tot[3]:,.0f}**"])
    L += _table(["Vintage", "Project removals (tCO2e)", "Project emissions", "Leakage", f"Buffer ({MIN_BUFFER}%)", "Estimated VCUs"], rows)
    L += ["", "Years 11 onward are shown every 10 years; totals include every year."]
    if price:
        L += ["", f"At USD {price:g} a tonne this is about USD {tot[3] * price:,.0f} before project, audit and registry costs."]
    L += ["", "## 5 Monitoring", "", "### 5.1 Data and parameters", ""] + _table(["Parameter", "Value applied", "Source"], [
        ["Soil carbon accumulation", "1.46 t C/ha/yr × 44/12 at ≥ 50% crown cover, linear 15–50%", E("p-soil", "VM0033 v2.1 default")],
        ["Sapling survival", f"{est.get('survival_pct', carbon.SURVIVAL):g}%", E("p-surv", "Mubarraz Island, about 30 years of planting (Erftemeijer et al.)")],
        ["Tree carbon by age", "9 t C/ha at 2 years to 209 t C/ha at 35 years", E("p-tree", "Mubarraz Island biomass study (Marine & Freshwater Research 76(17))")],
        ["CH4 emission factor", f"{CH4_DEFAULT} t CH4/ha/yr", E("p-ch4", "VM0033 v2.1, salinity ≥ 20 ppt")],
        ["N2O emission factor", f"{N2O_DEFAULT} t N2O/ha/yr", E("p-n2o", "VM0033 v2.1, salinity > 18 ppt")],
        ["Tidal flooding by plot", "Share of clear passes under water", "Sentinel-2, measured by Tidewise"]], add="parameters")
    L += ["", "### 5.2 Monitoring plan", ""] + _table(["Parameter", "Method", "Frequency"], [
        [E(f"m-{a}", a), E(f"m-{a}-how", b), E(f"m-{a}-when", w)] for a, b, w in [
            ("Stratum area", "Satellite imagery and boundary survey", "Each monitoring event"),
            ("Crown cover", "Satellite green cover, checked by field plots", "Yearly"),
            ("Tree biomass", "Permanent plots, allometric equations (AR-Tool14)", "Each verification"),
            ("Soil %C and bulk density", "Soil cores", "Each verification"),
            ("Salinity", "Porewater measurement (VM0033 §9.3.8)", "Each verification"),
            ("Survival and threats", "Site walks with the Tidewise field app", "Quarterly in the first 3 years")]], add="monitoring")
    L += ["", f"Field measurements available now: {g(19, 'field') or TC('soil cores, biomass plots')}." , "",
          "## Appendix: still to complete", ""] + [f"- {x}" for x in _missing(c)] + [""]
    if not vvb:
        L.insert(L.index("## Appendix: still to complete") + 2, "- Contract a VVB accredited for sectoral scope 14 and add them under People.")
    return "\n".join(L)


FLOOD_LABEL = {"in_band": "Within the natural range", "low_edge": "Wetter edge", "high_edge": "Drier edge", "too_wet": "Wetter than natural stands",
               "too_dry": "Drier than natural stands", "no_reference": "No natural stand to compare"}


def _host(plots):
    return carbon.host_country(plots)


def _sdg_rows(g, c, est, plots):
    """The SDG indicators from the questionnaire. Area, removals and survival fill in from the project's data when no value is typed."""
    auto = {"Mangrove area restored (ha)": f"{c['area']:.2f}", "GHG removals (tCO2e)": f"{est['tco2e']:,.0f} (estimated)" if est.get("tco2e") else None}
    rows = []
    for i in (1, 2, 3):
        sdg, m, v = g(46, f"sdg{i}"), g(46, f"m{i}"), g(46, f"v{i}")
        if sdg and m:
            rows.append([sdg, m, f"{v:g}" if isinstance(v, (int, float)) else (str(v) if v else (auto.get(m) or TC("value")))])
    return rows


def _pct(v, unit="%"):
    return "–" if v is None else f"{v:g}{unit}"


def _missing(c):
    out = []
    for q in carbon.QUESTIONS:
        for fld in q["fields"]:
            if c["g"](q["id"], fld["key"]) is None:
                out.append(f"{fld['label'].rstrip('?')} ({q['title'].lower()})")
    return out or ["Nothing from the questionnaire. Sections marked [To complete] still need evidence."]


def _people(people, fallback=None):
    if not people:
        return _table(["Organisation", "Role", "Contact", "Email"], [[fallback or TC("organisation", "proponent"), "Project proponent", TC("contact person", "proponent-contact"), TC("email", "proponent-email")]])
    return _table(["Organisation", "Role", "Contact", "Email"],
                  [[x.get("org") or "–", next((r["name"] for r in workflow.PERSONAS if r["key"] == x.get("role")), x.get("role")), x.get("name") or "–", x.get("email") or "–"] for x in people])


def _add_years(d, n):
    try:
        x = dt.date.fromisoformat(d)
        return (x.replace(year=x.year + n) - dt.timedelta(days=1)).isoformat()
    except ValueError:
        return TC("end date")


# ---------------------------------------------------------------------------------------------------------------
def nprt(project, plots, est, price=None):
    c = _ctx(project, plots, est)
    s = nprt_score(c)
    g = c["g"]
    L = [f"# {project['name']}: non-permanence risk pre-assessment", "",
         "Structure: VCS AFOLU Non-Permanence Risk Tool v4.2. " + E("intro", "The official score is produced in the AFOLU Non-Permanence Risk Assessment "
         "Calculation Tool on the Verra Project Hub; this draft gathers the evidence for each factor so the score can be entered quickly."), "",
         f"_Generated {c['today']}. Indicative only._", ""]
    if s["fails"]:
        L += ["**Would fail as things stand:**", ""] + [f"- {x}" for x in s["fails"]] + [""]
    L += ["## 1 Internal risk", ""] + _table(["Factor", "Evidence from the project", "Score"], [
        ["Project management", E("mgmt", f"Proponent: {c['proponent'] or TC('organisation', 'proponent')}. Mubarraz Island planting since the 1990s shows survival can be low (about 26%)."), TC("Table 1")],
        ["Financial viability", f"Carbon revenue must cover {g(16, 'share') if g(16, 'share') is not None else TC('share')}% of cost. " + TC("months of funding secured"), TC("Table 2")],
        ["Opportunity cost", E("opp", f"Use displaced: {g(10, 'use') or TC('use')}. Coastal land in the UAE has high development value."), TC("Table 3")],
        ["Project longevity", f"{s['longevity']} years" + (" (fails: under 30)" if s["longevity"] < 30 else ""), TC("Table 4")]])
    L += ["", "## 2 External risk", ""] + _table(["Factor", "Evidence from the project", "Score"], [
        ["Land tenure and resource access", f"{s['tenure'] or TC('tenure')}; carbon rights in writing: {s['rights'] or TC('status')}", TC("Table 6")],
        ["Stakeholder engagement", f"Consultation: {s['consult'] or TC('status')}", TC("Table 7")],
        ["Political risk", "UAE World Bank governance score: " + TC("latest average of the six indicators") + ". A −2 mitigation applies if the NDC covers this activity.", TC("Table 8")]])
    L += ["", "## 3 Natural risk", "", E("natural", "Historic natural risks to assess: extreme weather (storms, heat), geological, and for tidal wetlands wrack deposition from storm surge.") + " "
          f"Biggest threat named: {g(24, 'threat') or TC('threat')}.", "", "**Sea-level rise** (Tables 13 and 14):", ""]
    L += _table(["Item", "Value"], [
        ["What is behind the site", g(23, "landward") or TC("open land, road or seawall, buildings")],
        ["Adaptation score (Table 14)", f"{s['adapt'][0]}: {s['adapt'][1]}" if s["adapt"] else TC("adaptation measures")],
        ["Significance × impact (Table 13)", TC("expected carbon-stock loss band under projected sea-level rise")]])
    nr = carbon.natural_risk(project.get("answers") or {}, plots)
    L += ["", "**Natural risk score (Tables 10, 11, 13 and 14):** " + (f"{nr['score']:g}" if nr.get("score") is not None else "not complete")
          + (". **Fails: natural risk above 35 or a hazard that fails.**" if nr.get("fails") else "."), ""]
    L += _table(["Factor", "Value", "Source"], [[x["factor"], str(x["value"]), x["source"]] for x in nr.get("parts") or []])
    if nr.get("missing"):
        L += ["", "Still needed, in the eligibility questionnaire:", ""] + [f"- {x}" for x in nr["missing"]]
    if nr.get("note"):
        L += ["", nr["note"]]
    L += ["", "## 4 Overall rating", "", E("overall", f"Sum of internal, external and natural risk, rounded up, with a minimum of {MIN_BUFFER}%. "
          "The project fails if the total is over 60, internal over 35, external over 20 or natural over 35."), "",
          E("assumed", f"Until scored, Tidewise assumes {MIN_BUFFER}% in the PD draft."), ""]
    return "\n".join(L)


def consult(project, plots, est, price=None):
    c = _ctx(project, plots, est)
    g = c["g"]
    use = g(10, "use")
    groups = [["Environment Agency – Abu Dhabi (EAD)", "Regulator; permits and the Abu Dhabi Mangrove Initiative", "Meeting"],
              ["Landholder or municipality", "Owns or manages the site", "Meeting"]]
    if use and use not in ("None",):
        groups.append([{"Fishing": "Local fishers", "Grazing": "Herders", "Recreation": "Residents and visitors", "Aquaculture": "Aquaculture operators"}.get(use, use),
                       f"Use the site now ({use.lower()})", "Meeting in person, with an Arabic-speaking facilitator"])
    if g(26, "habitat") not in (None, "None known"):
        groups.append(["Conservation groups (e.g. Emirates Nature-WWF)", f"Overlap with {g(26, 'habitat')}", "Meeting"])
    groups += [["Nearby residents and businesses", "Live or work by the coast", "Public notice and meeting"],
               ["Workers and planting contractors", "Employed by the project", "Briefing"]]
    L = [f"# {project['name']}: stakeholder engagement plan", "",
         "Structure: VCS PD §2.1 (stakeholder identification, consultation, FPIC, grievance, public comments), with the Gold Standard Stakeholder Consultation Report v3.0 sections for invitations and minutes.",
         "", f"_Generated {c['today']}. Under VCS v5 consultation must happen before the project start date._", "",
         "## 1 Stakeholder identification", ""] + _table(["Stakeholder", "Why they are affected", "How to consult"],
                                                        [[E(f"s-{x[0]}", x[0]), E(f"s-{x[0]}-why", x[1]), E(f"s-{x[0]}-how", x[2])] for x in groups], add="stakeholders")
    L += ["", "## 2 Information to share", "", "- " + E("info-summary", f"Non-technical summary: mangrove restoration on {c['area']:.2f} ha in {project.get('region') or 'the UAE'}, planting {_species_text(c['kinds'])}."),
          "- " + E("info-impacts", "Expected impacts: change of an open tidal flat to mangrove; access during planting; long-term fish nursery and shore protection."),
          "- " + E("info-contact", "Contact details for questions and complaints."), "- " + E("info-lang", "Material in Arabic and English."), "",
          "## 3 Invitations", "", E("invite", "Invite at least 30 days before the meeting (Gold Standard requirement). Record how each group was invited."), ""]
    L += _table(["Stakeholder", "Invited on", "Method", "Evidence"], [[V(f"s-{x[0]}", x[0]), TC("date"), V(f"s-{x[0]}-how", x[2]), TC("letter, email or notice")] for x in groups], add="invitations")
    L += ["", "## 4 Consultation record", ""] + _table(["Date", "Process", "Outcome", "Stakeholder input", "Change made"], [[TC("date"), TC("meeting"), TC("summary"), TC("comments"), TC("design change")]], add="record")
    L += ["", IMG("consultation", "Photos or scans of consultation meetings, notices and sign-in sheets")]
    L += ["", "## 5 Free, prior and informed consent", "", E("fpic", "Applies where indigenous peoples or customary rights holders are affected.") + " " + TC("state whether it applies and how consent was obtained"),
          "", "## 6 Grievance redress", "", "- " + E("g-ways", "Ways to complain: phone, email, in person, anonymous."), "- " + E("g-times", "Acknowledge within 7 days, answer within 30 days."),
          "- " + E("g-log", "Log every grievance and its outcome; the VVB reviews the log."), "- " + TC("named contact for grievances"), "",
          "## 7 Public comments", "", E("comments", "The 30-day public comment period starts when the project is listed under validation. Every comment and the response go here."), ""]
    return "\n".join(L)


def listing(project, plots, est, price=None):
    c = _ctx(project, plots, est)
    st = project.get("docs") or {}
    pd_ok = (st.get("pd") or {}).get("status") in ("reviewed", "sent")
    vvb = c["who"]("vvb")
    L = [f"# {project['name']}: pipeline listing request", "", "Based on the Verra Registration and Issuance Process (listing, §3.1).", "", f"_Generated {c['today']}._", "",
         "## Choose the listing status", "", "- **Under development:** " + E("dev", "no auditor yet. Draft PD with at least the cover page and §§1.1–1.6, 1.8–1.12, 1.14–1.18, 3.1 and 3.2. Indicative information is enough."),
         "- **Under validation:** " + E("val", "full PD, geolocation file and proof a VVB is contracted. Starts the 30-day public comment period."), "",
         f"Suggested: **{'under validation' if vvb and pd_ok else 'under development'}**" + ("" if vvb else " (no VVB added under People yet)") + ".", "",
         "## Checklist", ""]
    L += _table(["Item", "Status"], [
        ["Verra Registry account and Project Hub access", TC("account number", "registry-account")],
        ["Project Description draft", "Reviewed" if pd_ok else "Draft in Tidewise, not yet reviewed"],
        ["Geolocation file (KML)", "Ready to export from Tidewise" if plots else "Draw plots first"],
        ["Listing Representation (deed)", TC("sign on Project Hub")],
        ["Proof of VVB contracting (under validation only)", f"{vvb[0].get('org') or vvb[0].get('name')} added" if vvb else "Not yet"],
        ["Pipeline listing fee", E("fee", "USD 1,500, paid before Verra processes the request")]], add="checklist")
    L += ["", "## Project information for the listing", ""] + _table(["Field", "Value"], [
        ["Project name", project["name"]], ["Proponent", c["proponent"] or TC("organisation", "proponent")], ["Country", c["host"]["country"] or TC("country")],
        ["Methodology", E("meth", "VM0033 v2.1")], ["Sectoral scope", E("scope", "14 (AFOLU), WRC")], ["Area", f"{c['area']:.2f} ha"],
        ["Start date", c["start"] or TC("date", "start-date")], ["Estimated annual removals", f"{(est['tco2e'] or 0) / max(est.get('years') or 1, 1):,.0f} tCO2e (indicative)"]])
    L += ["", E("issues", "Verra may raise issues; answer within 90 days or the request is made inactive. Under VCS v5.0 the listing deadline is 1 year after the crediting period starts."), ""]
    return "\n".join(L)


def rfp(project, plots, est, price=None):
    c = _ctx(project, plots, est)
    L = [f"# Request for proposal: validation of {project['name']}", "", f"_{c['today']}_", "",
         "To: " + E("to", "VVBs accredited by Verra for sectoral scope 14 (AFOLU), e.g. Aster Global, SCS Global Services, Earthood, EPIC Sustainability, RINA, Preferred by Nature."), "",
         "## The project", "", f"- Mangrove restoration, {c['area']:.2f} ha in {len(c['use'])} plots, {project.get('region') or 'UAE'}.",
         f"- Species: {_species_text(c['kinds'])}.", "- " + E("meth", "Methodology: VM0033 v2.1; VCS Standard v4.7 (PD on template v5.0A)."),
         f"- Start date: {c['start'] or TC('date', 'start-date')}. Crediting period: {c['years']} years.",
         f"- Indicative removals: about {(est['tco2e'] or 0):,.0f} tCO2e over {est.get('years')} years.", "",
         "## Scope of work", "", "1. " + E("w1", "Validation of the Project Description against VCS v4.7 and VM0033 v2.1, including the site visit."),
         "2. " + E("w2", "Validation of the non-permanence risk assessment."), "3. " + E("w3", "Optional: price for the first verification, done with validation or separately."), "",
         "## Please include", "", "- " + E("i1", "Confirmation of scope 14 accreditation and no conflict of interest."), "- " + E("i2", "Team, with mangrove or wetland experience and Arabic speakers if available."),
         "- " + E("i3", "Fixed price, travel to the site, and payment schedule."), "- " + E("i4", "Earliest start, site-visit window and time to the draft report."), "",
         f"Reply by {TC('date, about 3 weeks out')} to {c['proponent'] or TC('proponent', 'proponent')}.", ""]
    return "\n".join(L)


def rights(project, plots, est, price=None):
    c = _ctx(project, plots, est)
    L = [f"# Request for right of use and carbon rights: {project['name']}", "", f"_{c['today']}_", "",
         f"To: {TC('landholder or land authority', 'landholder')}", "",
         E("intro", f"{c['proponent'] or TC('Proponent', 'proponent')} plans to restore mangroves on the area below and to register it as a carbon project under the Verra Verified Carbon Standard."), "",
         E("ask", "We request:"), "", "1. " + E("r1", "The right to use the area for mangrove planting and monitoring for the project's life "
         f"({c['longevity']} years), including access for audits."), "2. " + E("r2", "Written confirmation that the rights to the greenhouse gas removals belong to the proponent, or how they are shared."),
         "3. " + E("r3", "Confirmation that the area is not committed to development, dredging or another carbon or offset claim."), "", "## Area", ""]
    L += _table(["Plot", "Area (ha)", "Centroid (lat, lon)"], [[p["name"], f"{area_ha(p['polygon']):.2f}", "{:.5f}, {:.5f}".format(*reversed(centroid(p["polygon"])))] for p in c["use"]])
    L += ["", IMG("area-map", "Map of the area requested", "map")]
    L += ["", E("kml", "A KML boundary file is attached."), "", E("why", "Verra requires evidence of the right to operate and of the right to the reductions and removals at validation and registration (VCS Standard)."), ""]
    return "\n".join(L)


def _walks(plots):
    """Every field walk and desk entry on these plots, oldest first."""
    import store
    out = []
    for p in plots:
        out += [dict(v, plot=p["name"]) for v in store.children("field_visits", p["id"])]
    return sorted(out, key=lambda v: v.get("date") or "")


def _survival(plots):
    """Survival from the latest sapling count on each plot's field walks, as 'x% (alive of counted, dates)', or None."""
    last = {}
    for v in _walks(plots):
        if v.get("counted"):
            last[v["plot"]] = v
    if not last:
        return None
    n, a = sum(v["counted"] for v in last.values()), sum(v["alive"] for v in last.values())
    return f"{100 * a / n:.0f}% ({a:,} alive of {n:,} counted on field walks, latest {max(v['date'] for v in last.values())})"


def _measured(plots, *names):
    """Latest site-data value whose field name contains any of `names` (case ignored), as 'value (plot, date)', or None."""
    hit = None
    for v in _walks(plots):
        for k, x in (v.get("values") or {}).items():
            if any(n in k.lower() for n in names) and str(x).strip():
                hit = f"{_clean(str(x))} ({v['plot']}, {v['date']})"
    return hit


_SLR: dict = {}


def _slr(use, start):
    """IPCC AR6 regional sea-level rise over 100 years from the start, for the first plot, or None if it cannot be fetched."""
    if not use:
        return None
    lon, lat = centroid(use[0]["polygon"])
    key = (round(lat, 1), round(lon, 1), str(start)[:4])
    if key not in _SLR:              # failures are remembered too, so an unreachable source is not retried on every draft
        try:
            _SLR[key] = carbon.slr_projection(lat, lon, int(str(start)[:4]) if start else None, timeout=8)
        except Exception:
            _SLR[key] = None
    r = _SLR[key]
    if not r:
        return None
    q = r["rise_cm"]
    return (f"Regional relative sea-level rise to year 100 ({r['years'][0]}–{r['years'][1]}): {q['p50']:g} cm, likely range {q['p17']:g} to {q['p83']:g} cm "
            f"({r['source']}).")


def _current_use(use):
    """What the plots were before planting, from WorldCover and Sentinel-2, or None."""
    bits = []
    for p in use:
        a = p.get("assessment") or {}
        m, g = a.get("plot_mangrove_pct"), a.get("green_before_pct")
        if m is None and g is None:
            continue
        bits.append(f"{p['name']}: " + ", ".join(x for x in (
            f"{m:.0f}% mangrove in ESA WorldCover 2021" if m is not None else "",
            f"{g:.0f}% green cover before planting (Sentinel-2)" if g is not None else "") if x))
    return ("tidal land, as seen from satellite: " + "; ".join(bits) + ". No built or farmed use is assumed; confirm on site") if bits else None


def _observations(plots):
    """Measurements from field walks and desk entries on these plots, oldest first."""
    import store            # read here so the drafts stay importable without a database
    out = []
    for p in plots:
        for v in store.children("field_visits", p["id"]):
            if v.get("values"):
                out.append(dict(date=v["date"], plot=p["name"], values={k: _clean(x) for k, x in v["values"].items()}))
    return sorted(out, key=lambda o: o["date"])


def mr(project, plots, est, price=None):
    c = _ctx(project, plots, est)
    L = [f"# {project['name']}: monitoring report, draft", "", "Structure: VCS Monitoring Report Template v4.4.", "", f"_Generated {c['today']}. Monitoring period: {TC('start and end dates')}._", "",
         "## 1 Project details", "", f"### 1.1 Implementation status", "", f"{len(c['use'])} plots, {c['area']:.2f} ha. Planting dates: "
         + (", ".join(sorted({p['planting_date'] for p in c['use'] if p.get('planting_date')})) or TC("dates")) + ".", "",
         "## 3 Implementation status", "", "### 3.1 Status of the project activity", ""]
    L += _table(["Plot", "Green cover before", "Green cover now", "Date of image"], [[p["name"],
            f"{(p.get('assessment') or {}).get('green_before_pct'):.0f}%" if (p.get('assessment') or {}).get('green_before_pct') is not None else "–",
            f"{(p.get('assessment') or {}).get('green_cover_pct'):.0f}%" if (p.get('assessment') or {}).get('green_cover_pct') is not None else "–",
            (p.get('assessment') or {}).get('green_cover_date') or "–"] for p in c["use"]])
    L += ["", E("green", "Green cover is from Sentinel-2 and is a screening measure, not crown cover.") + " " + TC("crown cover from field plots"), "",
          "", IMG("mr-map", "Map of the monitored area", "map"), "", IMG("mr-photos", "Photos from the monitoring period"), "",
          "### 3.2 Deviations", "", TC("none, or describe"), "", "## 4 Data and parameters", "", "### 4.2 Monitored", ""]
    L += _table(["Parameter", "Value", "Method"], [["Stratum area", f"{c['area']:.2f} ha", E("mm-area", "Boundary file")], ["Survival", _survival(c["use"]) or TC("%"), E("mm-surv", "Field count")],
                                                     ["Tree biomass", TC("t C/ha"), E("mm-tree", "Permanent plots, AR-Tool14")], ["Soil %C, bulk density", TC("values"), E("mm-soil", "Soil cores")],
                                                     ["Salinity", _measured(c["use"], "salin") or TC("ppt"), E("mm-sal", "Porewater")]], add="monitored")
    obs = _observations(c["use"])
    names = sorted({k for o in obs for k in o["values"]})
    L += ["", "### 4.3 Field observations", "", "Recorded on site walks with the Tidewise field app or entered from field sheets." if obs else
          "No measurements recorded yet. Add them on a plot's site data or in the field app."]
    if obs:
        L += [""] + _table(["Date", "Plot"] + names, [[o["date"], o["plot"]] + [o["values"].get(n, "–") for n in names] for o in obs])
    L += ["", "## 5 Quantification", "", TC("baseline, project, leakage and net removals for the period, by calendar year"), ""]
    return "\n".join(L)


def loa(project, plots, est, price=None):
    c = _ctx(project, plots, est)
    L = [f"# Request for a letter of authorisation under Article 6: {project['name']}", "", f"_{c['today']}_", "",
         "To: " + E("to", f"{c['host']['authority'] or 'the Article 6 authorising body'}, {c['host']['country'] or 'host country'}"), "",
         E("intro", "Elements follow the Verra Article 6 Letter of Authorization template. The UAE's procedure for issuing these letters is not published, so please confirm the process."), "",
         "## Mitigation activity", ""] + _table(["Item", "Value"], [
        ["Activity", E("activity", f"Mangrove restoration, {c['area']:.2f} ha")], ["Program and methodology", E("program", "Verra VCS, VM0033 v2.1")],
        ["Registry project ID", TC("Verra ID", "project-id")], ["Proponent", c["proponent"] or TC("organisation", "proponent")],
        ["Vintages requested", TC("years", "vintages")], ["Quantity requested", f"up to {(est['tco2e'] or 0):,.0f} tCO2e (indicative)"],
        ["Authorised use", TC("NDC use by another country, CORSIA, or other international mitigation purposes")],
        ["Corresponding adjustment", E("ca", "Requested for the authorised units")]], add="loa")
    L += ["", E("host", "The UAE host Party form under Article 6.4 lists mangrove restoration and blue carbon among activities the UAE would consider approving."),
          "", E("voluntary", "Credits sold for voluntary claims only do not need this letter."), ""]
    return "\n".join(L)


GENERATORS = dict(pd=pd, nprt=nprt, consult=consult, listing=listing, rfp=rfp, rights=rights, mr=mr, loa=loa)


def build(key, project, plots, est, price=None, mode="export"):
    """The draft as Markdown. mode="ui" marks each gap as a token for the document screen. Returns (text, total, open)."""
    if key not in GENERATORS:
        raise ValueError("No draft for that document.")
    every = project.get("doc_inputs") or {}
    st = dict(mode=mode, inputs=every.get(key) or {}, all=every, doc=key, pid=project.get("id"), seen={}, total=0, open=0)
    tok = _STATE.set(st)
    try:
        text = GENERATORS[key](project, plots, est, price)
    finally:
        _STATE.reset(tok)
    return text, st["total"], st["open"]
