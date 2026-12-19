"""Field walks: the questions the offline app asks, and turning a submitted walk into checklist answers.

The level given to each observation is a working draft, not yet checked by a mangrove specialist.
"""
from __future__ import annotations

import datetime as dt
import re

CHECKS = [
    dict(key="substrate", title="Ground", ask="What happens when you step on it?", options=[
        dict(id="soft", label="Soft mud, sinks to the ankle", status="ok"),
        dict(id="sand", label="Firm sand, barely a footprint", status="watch"),
        dict(id="deep", label="Very soft, sinks to the knee or more", status="watch"),
        dict(id="hard", label="Hard ground, rock or salt crust", status="high")]),
    dict(key="wave_exposure", title="Waves", ask="How exposed is the plot?", options=[
        dict(id="calm", label="Sheltered creek or lagoon", status="ok"),
        dict(id="some", label="Some waves or boat wash", status="watch"),
        dict(id="open", label="Open coast, waves break on the plot", status="high")]),
    dict(key="barnacles", title="Barnacles", ask="Look at stems, stakes or rocks on the plot.", options=[
        dict(id="none", label="None", status="ok"),
        dict(id="few", label="A few", status="watch"),
        dict(id="most", label="Most surfaces are covered", status="high")]),
    dict(key="grazing", title="Grazing", ask="Any signs of camels, crabs or other grazers?", options=[
        dict(id="none", label="No signs", status="ok"),
        dict(id="old", label="Old tracks or scattered crab burrows", status="watch"),
        dict(id="fresh", label="Fresh tracks, dung or bitten shoots", status="high")]),
    dict(key="sediment_burial", title="Moving sediment", ask="Is sand or silt building up?", options=[
        dict(id="stable", label="Ground looks stable", status="ok"),
        dict(id="thin", label="A thin fresh layer of sand or silt", status="watch"),
        dict(id="buried", label="Stems or roots buried, or dredging close by", status="high")]),
    dict(key="habitat_conflict", title="Other habitat", ask="Any seagrass or feeding birds?", options=[
        dict(id="none", label="None seen", status="ok"),
        dict(id="near", label="Close to the plot", status="watch"),
        dict(id="inside", label="Inside the plot", status="high")]),
]
WATER = [dict(id="dry", label="Dry"), dict(id="wet", label="Wet mud or puddles"), dict(id="under", label="Under water")]
_BY = {c["key"]: {o["id"]: o for o in c["options"]} for c in CHECKS}
PHOTO = re.compile(r"data:image/jpeg;base64,[A-Za-z0-9+/=]+")
MAX_PHOTOS, MAX_PHOTO = 3, 500_000   # a saved row on Cloudflare can hold 2 MB in all


def clean(b):
    """Validate a submitted walk and keep only known fields."""
    if not isinstance(b.get("id"), str) or not re.fullmatch(r"[a-z0-9-]{8,40}", b["id"]):
        raise ValueError("This walk has no valid id.")
    try:
        at = dt.datetime.fromisoformat(str(b["walked_at"]).replace("Z", "+00:00")).astimezone(dt.timezone.utc)
        date = dt.date.fromisoformat(b["date"]).isoformat()
    except (TypeError, ValueError):
        raise ValueError("The date of this walk is not valid.")
    if at > dt.datetime.now(dt.timezone.utc) + dt.timedelta(days=1):
        raise ValueError("This walk is dated in the future. Check the phone's clock.")
    answers = {k: v for k, v in (b.get("answers") or {}).items() if k in _BY and v in _BY[k]}
    if not answers:
        raise ValueError("Answer at least one check.")
    water = b.get("water") if b.get("water") in [w["id"] for w in WATER] else None
    counted, alive = b.get("counted"), b.get("alive")
    for n in (counted, alive):
        if n is not None and (type(n) is not int or n < 0):
            raise ValueError("Sapling counts must be whole numbers, 0 or more.")
    if (counted is None) != (alive is None) or (counted is not None and (counted == 0 or alive > counted)):
        raise ValueError("Enter how many saplings you counted and how many of those are alive.")
    loc = b.get("location")
    if loc is not None:
        try:
            loc = {k: float(loc[k]) for k in ("lat", "lon", "accuracy")}
        except (TypeError, ValueError, KeyError):
            raise ValueError("The recorded position is not valid.")
        if not (-90 <= loc["lat"] <= 90 and -180 <= loc["lon"] <= 180 and 0 <= loc["accuracy"] < 1e7):
            raise ValueError("The recorded position is not valid.")
    photos = b.get("photos") or []
    if not isinstance(photos, list) or len(photos) > MAX_PHOTOS or any(
            not isinstance(p, str) or len(p) > MAX_PHOTO or not PHOTO.fullmatch(p) for p in photos):
        raise ValueError(f"Attach up to {MAX_PHOTOS} photos, each under {MAX_PHOTO // 1000} KB.")
    values, new_fields = _values(b)
    return dict(id=b["id"], walked_at=at.isoformat(timespec="seconds"), date=date, walker=str(b.get("walker") or "").strip()[:80],
                answers=answers, water=water, counted=counted, alive=alive, location=loc, photos=photos, values=values, new_fields=new_fields)


def _values(b):
    """Measurements the project defines itself (name -> value), and any field first named on this walk."""
    raw = b.get("values") or {}
    if not isinstance(raw, dict) or len(raw) > 40:
        raise ValueError("Up to 40 measurements a walk.")
    values = {str(k).strip()[:60]: str(v).strip()[:200] for k, v in raw.items() if str(k).strip() and str(v).strip()}
    new = [dict(name=str(f.get("name") or "").strip()[:60], unit=str(f.get("unit") or "").strip()[:20])
           for f in (b.get("new_fields") or []) if isinstance(f, dict) and str(f.get("name") or "").strip()]
    return values, new


def clean_log(b):
    """Site data typed in at a desk: a date, measurements and a note, no checks needed."""
    try:
        date = dt.date.fromisoformat(str(b.get("date")))
    except ValueError:
        raise ValueError("Give the date the data was collected.")
    if date > dt.date.today():
        raise ValueError("The date cannot be in the future.")
    values, new = _values(b)
    if not values:
        raise ValueError("Enter at least one value.")
    return dict(walked_at=dt.datetime.combine(date, dt.time(12)).isoformat(), date=date.isoformat(), walker=str(b.get("walker") or "").strip()[:80],
                answers={}, water=None, counted=None, alive=None, location=None, photos=[], values=values, note=str(b.get("note") or "").strip()[:500],
                new_fields=new, source="desk")


def merge_fields(fields, new):
    """Add newly named measurements to the project's list, once each (by name, case ignored)."""
    out = list(fields or [])
    have = {f["name"].lower() for f in out}
    for f in new:
        if f["name"].lower() not in have:
            out.append(f)
            have.add(f["name"].lower())
    return out


def apply(checklist, visit):
    """Checklist with this walk's answers added. An answer given later than the walk is kept."""
    out = dict(checklist or {})
    for key, choice in visit["answers"].items():
        old, o = out.get(key) or {}, _BY[key][choice]
        if (old.get("date") or "") > visit["date"] or (old.get("at") or "") > visit["walked_at"]:
            continue
        out[key] = dict(status=o["status"], date=visit["date"], at=visit["walked_at"], seen=o["label"], visit=visit["id"])
    return out


def view(v):
    """A stored walk with readable labels."""
    return dict(v, water_label=next((w["label"] for w in WATER if w["id"] == v.get("water")), None),
                alive_pct=round(100 * v["alive"] / v["counted"]) if v.get("counted") else None)
