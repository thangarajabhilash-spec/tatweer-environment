"""Where a plot sits between the tides, for places without natural mangroves to compare with.

Each clear satellite pass shows the plot wet or dry at a known time. Knowing the tide at those times gives the height
at which the ground goes under, and the full tide record then gives the share of time it is under water.

  Method     per-pixel tide threshold, as in Digital Earth Australia Intertidal (Geoscience Australia)
  Tides      Open-Meteo Marine sea level (free for non-commercial use, data from 2023). Harmonics are fitted to it so
             that earlier years can be rebuilt. Only a coarse position (0.05 degrees) is sent.
  Limits     Vieira et al. 2026, Coasts 6(3):33: mangroves at one Abu Dhabi site were under water 33-56% of the time.
             The authors say mangroves there occur over a wider range and that more sites are needed.
             Each species has its own limits, see species.py.
"""
from __future__ import annotations

import datetime as dt
import json
import math
import urllib.request
from pathlib import Path

import numpy as np

MAX_CELL_KM = 15      # no verdict when the nearest tide data is further away than this
MAX_MISFIT = 0.20     # no verdict when the tide gets more than this share of passes wrong, as in lagoons that fill late
MIN_PASSES = 20
CACHE = Path(__file__).resolve().parent.parent / "data" / "scene_cache" / "tides"
T0 = dt.datetime(2000, 1, 1)
SPEED = dict(M2=28.9841042, S2=30.0, N2=28.4397295, K2=30.0821373, K1=15.0410686, O1=13.9430356, P1=14.9589314,   # degrees per hour
             Q1=13.3986609, NU2=28.5125831, MU2=27.9682084, L2=29.5284789, T2=29.9589333, J1=15.5854433, M4=57.9682084,
             MS4=58.9841042, MN4=57.4238337, M6=86.9523127, SA=0.0410686, SSA=0.0821373, MF=1.0980331, MM=0.5443747)


def _hours(times):
    return np.array([(t - T0).total_seconds() / 3600 for t in times])


def _nodal(h):
    """Amplitude factor and phase shift of each constituent over the 18.6-year lunar cycle (Pugh 1987)."""
    n = np.radians(125.0445 - 0.05295377 * (h / 24 - 0.5))
    c, s, c2, s2, r = np.cos(n), np.sin(n), np.cos(2 * n), np.sin(2 * n), np.radians
    m2 = (1 - .037 * c, r(-2.1 * s))
    o1 = (1.009 + .187 * c - .015 * c2, r(10.8 * s - 1.3 * s2))
    k1 = (1.006 + .115 * c - .009 * c2, r(-8.9 * s + .7 * s2))
    out = {k: (np.ones_like(h), np.zeros_like(h)) for k in SPEED}
    out.update({k: m2 for k in ("M2", "N2", "NU2", "MU2", "L2", "MS4")}, O1=o1, Q1=o1, K1=k1, J1=k1,
               K2=(1.024 + .286 * c + .008 * c2, r(-17.7 * s + .7 * s2)), M6=(m2[0] ** 3, 3 * m2[1]),
               MF=(1.043 + .414 * c, r(-23.7 * s + 2.7 * s2)), MM=(1 - .13 * c, np.zeros_like(h)))
    out["M4"] = out["MN4"] = (m2[0] ** 2, 2 * m2[1])
    return out


def _design(h):
    f, cols = _nodal(h), [np.ones_like(h)]
    for k, w in SPEED.items():
        a = np.radians(w * h) + f[k][1]
        cols += [f[k][0] * np.cos(a), f[k][0] * np.sin(a)]
    return np.stack(cols, 1)


def _get(**q):
    url = "https://marine-api.open-meteo.com/v1/marine?hourly=sea_level_height_msl&cell_selection=nearest&" + "&".join(f"{k}={v}" for k, v in q.items())
    with urllib.request.urlopen(url, timeout=60) as r:
        return json.loads(r.read())


def _record(lat, lon):
    """Hourly sea level at the nearest cell that has tides: hours, metres, distance to the cell in km."""
    la, lo = round(round(lat / .05) * .05, 2), round(round(lon / .05) * .05, 2)
    f = CACHE / f"{la}_{lo}.json"
    if f.exists():
        d = json.loads(f.read_text())
    else:
        # The service's own "nearest sea" choice can skip closer cells, so ask for one day at every cell around the plot
        pts = [(la + i / 12, lo + j / 12) for i in range(-2, 3) for j in range(-2, 3)]
        near = _get(latitude=",".join(f"{p[0]:.3f}" for p in pts), longitude=",".join(f"{p[1]:.3f}" for p in pts),
                    start_date="2025-01-01", end_date="2025-01-01")
        near = [c for c in near if any(v is not None for v in c["hourly"]["sea_level_height_msl"])]
        if near:
            c = min(near, key=lambda c: math.hypot(c["latitude"] - lat, (c["longitude"] - lon) * math.cos(math.radians(lat))))
            d = _get(latitude=c["latitude"], longitude=c["longitude"], start_date="2023-01-01",
                     end_date=(dt.date.today() - dt.timedelta(days=3)).isoformat())
        else:
            d = dict(latitude=la, longitude=lo, hourly=dict(time=[], sea_level_height_msl=[]))
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(json.dumps(d))
    z = np.array([np.nan if v is None else v for v in d["hourly"]["sea_level_height_msl"]], "f8")
    ok = ~np.isnan(z)
    km = math.hypot((d["latitude"] - lat) * 110.5, (d["longitude"] - lon) * 111.3 * math.cos(math.radians(lat)))
    h = _hours([dt.datetime.fromisoformat(t) for t in d["hourly"]["time"]])
    return h[ok], z[ok], km


def _threshold(H, wet, ok):
    """Per pixel, the tide height that best splits wet passes from dry ones. +inf = never wet, -inf = never dry."""
    o = np.argsort(H)
    H, ok = H[o], ok[o]
    wet, dry = wet[o] & ok, ~wet[o] & ok
    zero = np.zeros((1, wet.shape[1]))
    err = (np.vstack([zero, np.cumsum(wet, 0)]) + np.vstack([np.cumsum(dry[::-1], 0)[::-1], zero])) / np.maximum(ok.sum(0), 1)
    edge = np.r_[H[0], (H[1:] + H[:-1]) / 2, H[-1]]
    best = err.min(0)
    z = np.array([np.median(edge[err[:, j] <= best[j] + 1e-9]) for j in range(wet.shape[1])])
    share = wet.sum(0) / np.maximum(ok.sum(0), 1)
    z[share < .03], z[share > .97] = np.inf, -np.inf
    return z, best


def position(lat, lon, times, wet, ok, start, end, limits):
    """Judge the plot from its wet/dry history. times: UTC datetimes; wet, ok: passes x pixels.
    limits: least and most share of time under water for the species.

    Returns dict(verdict, close, ...) or dict(verdict=None, reason=...)."""
    if len(times) < MIN_PASSES:
        return dict(verdict=None, reason="passes")
    least, most = limits
    h, sea, km = _record(lat, lon)
    if len(h) < 24 * 365 or km > MAX_CELL_KM:
        return dict(verdict=None, reason="no_tide", cell_km=round(km, 1) if len(h) else None)
    # Fit on the first 60% and test on the rest, then refit on everything
    cut, A = int(len(h) * .6), _design(h)
    rmse = float(np.sqrt(np.mean((A[cut:] @ np.linalg.lstsq(A[:cut], sea[:cut], rcond=None)[0] - sea[cut:]) ** 2)))
    co = np.linalg.lstsq(A, sea, rcond=None)[0]
    msl = co[0]
    t0 = _hours([dt.datetime.combine(start, dt.time())])[0]
    full = _design(np.arange(t0, t0 + (end - start).days * 24, 1.)) @ co - msl
    H = _design(_hours(times)) @ co - msl
    keep = ok.sum(0) >= 12
    z, misfit = _threshold(H, wet[:, keep], ok[:, keep])
    if not z.size:
        return dict(verdict=None, reason="passes")
    mid, level = np.isfinite(z), float(np.sort(z)[len(z) // 2])
    under = lambda v: float((full > v).mean())
    out = dict(cell_km=round(km, 1), tide_error_m=round(rmse, 2), passes=len(times), seen=[round(float(H.min()), 2), round(float(H.max()), 2)],
               high=round(float(full.max()), 2), low=round(float(full.min()), 2), misfit=round(float(np.median(misfit[mid])), 2) if mid.any() else 0.0,
               level_m=round(level, 2) if math.isfinite(level) else None, under=round(under(level), 2) if math.isfinite(level) else None)
    if out["misfit"] > MAX_MISFIT:
        return dict(out, verdict=None, reason="misfit")
    # How far the level moves when the passes are drawn again at random: few passes, or gaps between tides, widen it
    rng, again = np.random.default_rng(0), []
    for _ in range(200):
        i = rng.integers(0, len(H), len(H))
        zz, _e = _threshold(H[i], wet[i][:, keep], ok[i][:, keep])
        again.append(float(np.sort(zz)[len(zz) // 2]))
    again = [v for v in again if math.isfinite(v)]
    spread = float(np.std(again)) if len(again) >= 100 else 0.0
    margin = 2 * math.hypot(rmse, spread)              # about 95%, from tide error and pass sampling together
    floor = float(np.quantile(full, 1 - most))    # ground at this height is under water `most` of the time
    if level < floor - margin:
        v, close = "too_wet", False
    elif level < floor:
        v, close = "low_edge", True
    elif under(level) < least:
        # Ground never seen wet may start just above the highest tide any pass caught
        v = "high_edge" if under((level if level != np.inf else float(H.max())) - margin) >= least else "too_dry"
        close = v == "high_edge"
    else:
        v, close = "in_band", level < floor + margin
    return dict(out, verdict=v, close=bool(close), floor_m=round(floor, 2), margin_m=round(margin, 2), pass_error_m=round(spread, 2))
