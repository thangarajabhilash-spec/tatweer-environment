"""Risk engine: turns a satellite assessment plus plot facts into per-risk statuses and a weighted score.

Status scores: ok = 0, watch = 0.5, high = 1. Unknown risks are left out of the score (and listed as gaps).
Score = 100 * sum(weight * status) / sum(weight) over enabled, known risks.
"""
from __future__ import annotations

import datetime as dt

import species

STATUS_SCORE = {"ok": 0.0, "watch": 0.5, "high": 1.0}
BANDS = (25, 60)

# source: "satellite" = computed, "rule" = computed from plot facts, "checklist" = entered by the user
RISKS = [
    dict(key="tidal_flooding", name="Tidal flooding", source="satellite", weight=40,
         about="How often the plot floods, compared with nearby natural mangrove stands.",
         basis="Reference-site hydroperiod (Glamore et al. 2021, PLOS ONE); planting at the wrong tidal level "
               "is the most cited cause of failure (Kodikara et al. 2017, Restoration Ecology)."),
    dict(key="sapling_age", name="Sapling age against flooding", source="rule", weight=10,
         about="Young seedlings need flood-free spells to root. Wet plots with young saplings are riskier.",
         basis="Seedlings need inundation-free 'windows of opportunity' to establish on tidal flats "
               "(Balke et al. 2011, Marine Ecology Progress Series)."),
    dict(key="planting_season", name="Planting season", source="rule", weight=10,
         about="In the Gulf, summer heat (June to September) stresses newly planted saplings.",
         basis="Regional practice (EAD mangrove guidelines, 2024)."),
    dict(key="sea_level_margin", name="Sea-level rise margin", source="satellite", weight=10,
         about="Plots near the wet edge of the reference band have little margin as the sea rises.",
         basis="Gulf sea-level rise of 2.92 mm/yr against accretion of 1-3 mm/yr (Meraj et al. 2025)."),
    dict(key="no_local_stands", name="No natural stands nearby", source="satellite", weight=10,
         about="No mapped mangrove within 3 km means no local proof that mangroves can grow here.",
         basis="ESA WorldCover 2021 mangrove class."),
    dict(key="substrate", name="Substrate", source="checklist", weight=5,
         about="Hard, sandy or very fine sediment, or hypersaline sabkha.", basis="Expert checklist."),
    dict(key="wave_exposure", name="Wave exposure", source="checklist", weight=5,
         about="Open coast or boat wash that can uproot seedlings.", basis="Expert checklist."),
    dict(key="barnacles", name="Barnacles and fouling", source="checklist", weight=3,
         about="Barnacle loading on stems and leaves.", basis="Expert checklist."),
    dict(key="grazing", name="Grazing", source="checklist", weight=3,
         about="Camels, crabs or other grazers.", basis="Expert checklist."),
    dict(key="sediment_burial", name="Sediment burial", source="checklist", weight=2,
         about="Dredging or shifting sand that buries pneumatophores.", basis="Expert checklist."),
    dict(key="habitat_conflict", name="Habitat conflict", source="checklist", weight=2,
         about="Planting over seagrass, bird feeding flats or other protected habitat.", basis="Expert checklist."),
]
RISK_KEYS = [r["key"] for r in RISKS]


def default_config():
    return {r["key"]: dict(enabled=True, weight=r["weight"]) for r in RISKS}


def _in_gulf(lon, lat):
    return 47 <= lon <= 60 and 21 <= lat <= 31


def why_no_verdict(a):
    """One sentence on why an assessment could not judge flooding."""
    r = a.get("no_verdict_reason")
    if r == "land_edge":
        return (f"The mangroves nearby are hemmed in by farmland or forest along {a['land_edge_pct']}% of their edge, "
                "so satellite images cannot show how often they flood.")
    if r == "canopy":
        return "The plot was already green before planting, and leaves hide the water."
    if r == "species":
        return f"The map of natural mangroves does not show species, so it cannot tell how often {species.get(a.get('species'))['name']} floods here."
    return f"Too few mapped mangrove stands within {a.get('search_km', 3)} km give a local reference."


def tide_finding(a):
    """What the tide check found, as sentences. For assessments with basis "tide"."""
    t = a["tide"]
    if t.get("level_m") is not None:
        side = "below" if t["level_m"] < 0 else "above"
        found = f"The ground sits about {abs(round(t['level_m'] * 100))} cm {side} mean sea level and is under water about {round(t['under'] * 100)}% of the time."
    elif a["verdict"] == "too_wet":
        found = "The plot was under water on almost every pass, even at the lowest tides seen."
    else:
        found = "The plot was dry on almost every pass, even at the highest tides seen."
    return f"{found} {species.get(a.get('species'))['found']}"


def evaluate(assessment: dict | None, plot: dict, config: dict, checklist: dict | None = None):
    """Return list of {key, name, source, status, reason, enabled, weight} and the weighted score."""
    checklist = checklist or {}
    a = assessment or {}
    out = []
    notes = species.get(species.key(plot))["notes"]
    band = a.get("reference_band")
    F = a.get("site_F")
    verdict = a.get("verdict")

    def add(key, status, reason):
        meta = next(r for r in RISKS if r["key"] == key)
        cfg = config.get(key, {})
        out.append(dict(key=key, name=meta["name"], source=meta["source"], status=status, reason=reason,
                        enabled=cfg.get("enabled", True), weight=cfg.get("weight", meta["weight"]),
                        about=meta["about"], basis=meta["basis"], species_note=notes.get(key)))

    pct = lambda v: f"{round(v * 100)}%"
    # Tidal flooding
    if not a:
        add("tidal_flooding", "unknown", "Run the assessment to measure flooding.")
    elif band and F is not None:
        lo, hi = band
        dist = (lo - F) if F < lo else (F - hi) if F > hi else 0.0
        side = "wetter" if F > hi else "drier"
        rng = f"nearby stands sit at {pct(lo)}–{pct(hi)}"
        if dist > 0.10:
            add("tidal_flooding", "high", f"Wet on {pct(F)} of passes, much {side} than the range; {rng}.")
        elif dist > 0:
            add("tidal_flooding", "watch", f"Wet on {pct(F)} of passes, slightly {side} than the range; {rng}.")
        elif hi - lo > 0.5:
            add("tidal_flooding", "watch", f"Wet on {pct(F)} of passes, inside a wide range ({rng}), so the comparison is weak.")
        else:
            add("tidal_flooding", "ok", f"Wet on {pct(F)} of passes; {rng}.")
    elif a.get("basis") == "tide":
        add("tidal_flooding", {"in_band": "ok", "low_edge": "watch", "high_edge": "watch"}.get(verdict, "high"), tide_finding(a))
    else:
        add("tidal_flooding", "unknown", f"Wet on {pct(F)} of passes. {why_no_verdict(a)}")

    # Sapling age against flooding
    age = plot.get("sapling_age_months")
    if age in (None, ""):
        add("sapling_age", "unknown", "Add the sapling age at planting.")
    elif not a:
        add("sapling_age", "unknown", "Needs the flooding measurement.")
    else:
        age = float(age)
        wetter = band is not None and F is not None and F > band[1]
        inside = band is not None and F is not None and band[0] <= F <= band[1]
        if age < 6 and wetter:
            add("sapling_age", "high", f"Saplings of {age:g} months on ground wetter than the stands' range.")
        elif age < 6 and inside:
            add("sapling_age", "watch", f"Saplings of {age:g} months; young saplings need flood-free spells to root.")
        elif band is None:
            add("sapling_age", "unknown", "Needs a local reference range.")
        else:
            add("sapling_age", "ok", f"Saplings of {age:g} months.")

    # Planting season
    date = plot.get("planting_date")
    lon, lat = plot.get("centroid", [None, None])
    if not date:
        add("planting_season", "unknown", "Add the planting date.")
    elif lon is None or not _in_gulf(lon, lat):
        add("planting_season", "unknown", "Season rule is set for the Gulf only.")
    else:
        m = dt.date.fromisoformat(date).month
        if m in (6, 7, 8, 9):
            add("planting_season", "high", "In the Gulf summer (June to September).")
        elif m in (5, 10):
            add("planting_season", "watch", "At the edge of the Gulf summer (May or October).")
        else:
            add("planting_season", "ok", "In the cooler months.")

    # Sea-level margin: a proxy from where the plot sits in the band, not a projection
    if a and band and F is not None:
        lo, hi = band
        if F > hi:
            add("sea_level_margin", "high", "Already wetter than the stands' range; a rising sea makes it wetter.")
        elif F >= hi - (hi - lo) / 3:
            add("sea_level_margin", "watch", "In the wettest third of the stands' range, so little room as the sea rises.")
        else:
            add("sea_level_margin", "ok", "Below the wettest third of the stands' range.")
    else:
        add("sea_level_margin", "unknown", "Needs a local reference range.")

    # Local stands
    if not a:
        add("no_local_stands", "unknown", "Run the assessment to look for nearby stands.")
    elif a.get("reference_patches", 0) == 0:
        add("no_local_stands", "high", "No mapped mangrove within 3 km.")
    elif a.get("reference_patches", 0) < 3:
        add("no_local_stands", "watch", f"Only {a['reference_patches']} small stand(s) within 3 km.")
    else:
        add("no_local_stands", "ok", f"{a['reference_patches']} stands ({a.get('reference_ha')} ha) within 3 km.")

    # Checklist
    for r in RISKS:
        if r["source"] == "checklist":
            v = checklist.get(r["key"], {})
            st = v.get("status", "unknown")
            add(r["key"], st, v.get("note") or (f"On site: {v['seen']}." if v.get("seen") else "") or ("Not checked yet." if st == "unknown" else ""))

    enabled = [r for r in out if r["enabled"] and float(r["weight"]) > 0]
    known = [r for r in enabled if r["status"] in STATUS_SCORE]
    wsum = sum(float(r["weight"]) for r in known)
    score = round(100 * sum(float(r["weight"]) * STATUS_SCORE[r["status"]] for r in known) / wsum) if wsum else None
    flood = next(r for r in out if r["key"] == "tidal_flooding")
    if flood["enabled"] and flood["status"] == "unknown":
        score = None   # no level until tidal flooding is measured: a partial score would read as falsely low
    level = None if score is None else ("low" if score < BANDS[0] else "moderate" if score < BANDS[1] else "high")
    if level == "low" and flood["enabled"] and flood["status"] == "high":
        level = "moderate"   # floor: a high flooding risk never reads as low
    return dict(risks=out, score=score, level=level, assessed=len(known), enabled=len(enabled),
                flooding_off=not flood["enabled"] or float(flood["weight"]) == 0)
