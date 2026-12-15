"""Backcast assessment of one mangrove planting plot.

Uses only free, open data (Microsoft Planetary Computer, no account):
  - Sentinel-2 L2A: inundation frequency before planting (MNDWI on clear pixels), NDVI after planting.
  - ESA WorldCover 2021: mangrove class 95, used to find nearby natural reference stands.

Method (reference-site hydroperiod, after Glamore et al. 2021, PLOS ONE):
  the plot's share of clear passes in which it was wet is compared with the same measure around
  nearby mangrove stands. Canopy hides water, so a stand's setting is measured on the open ground
  within 40 m of it, leaving out forest, farmland and buildings. A plot that was already under canopy
  before planting gets no verdict for the same reason.
"""
from __future__ import annotations

import base64
import datetime as dt
import io
import math
from concurrent.futures import ThreadPoolExecutor

import numpy as np
import planetary_computer as pc
import pystac_client
import rasterio
import rasterio.windows
from PIL import Image
from rasterio.enums import Resampling
from rasterio.features import rasterize
from rasterio.transform import from_origin
from rasterio.warp import reproject, transform_bounds, transform_geom
from rasterio.warp import transform as warp_points
from rasterio.windows import Window, from_bounds
from scipy import ndimage

import os
import threading
import time
from pathlib import Path

import species as species_list
import tide
os.environ.setdefault("GDAL_HTTP_TIMEOUT", "30")
os.environ.setdefault("GDAL_HTTP_MAX_RETRY", "2")
os.environ.setdefault("GDAL_HTTP_RETRY_DELAY", "1")
os.environ.setdefault("GDAL_DISABLE_READDIR_ON_OPEN", "EMPTY_DIR")
os.environ.setdefault("GDAL_HTTP_VERSION", "2")
os.environ.setdefault("GDAL_HTTP_MULTIPLEX", "YES")
os.environ.setdefault("GDAL_HTTP_MERGE_CONSECUTIVE_RANGES", "YES")
os.environ.setdefault("GDAL_INGESTED_BYTES_AT_OPEN", "32768")
STAC = "https://planetarycomputer.microsoft.com/api/stac/v1"
RES = 20.0            # metres; B11 is native 20 m
BUFFERS_M = [3000, 6000, 10000]   # search radius for reference stands; widened only when there are too few
LAND = [10, 40, 50]   # WorldCover tree cover, cropland, built-up: ground the tide does not reach, often behind an embankment
MAX_LAND_EDGE = 0.15  # above this share of stand edge on LAND, the stands' flooding cannot be read and no verdict is given.
                      # Seen so far: 0-2% at eight Abu Dhabi plots, 29-85% at three in the Sundarbans. Not tested elsewhere.
CANOPY_NDVI = 0.35    # above this before planting, leaves hide the water and the plot's flooding cannot be read
CLEAR = [4, 5, 6, 7]  # SCL: vegetation, bare, water, unclassified
WET_THRESHOLD = 0.2   # MNDWI > 0.2 = standing water; 0.0 also flags damp mud (see data/mirfa/ktp40_*.json)
TOL = 0.05            # tolerance either side of the reference band
MIN_PRE_SCENES = 20


SCENES = Path(__file__).resolve().parent.parent / "data" / "scene_cache"   # processed blocks, safe to delete
BLOCK = 512   # the files' own block size: 512 px at 20 m, so a whole block costs the same download as part of one


def _block(it, kind, by, bx, make):
    """One processed 512 x 512 block of one pass, kept on disk so nearby plots and re-runs skip the download."""
    f = SCENES / it.id / f"{kind}_{by}_{bx}.npz"
    with _LOCK:
        lock = _LOCKS.setdefault(str(f), threading.Lock())
    with lock:      # a prefetch and an assessment never download the same block twice
        if f.exists():
            try:
                return np.load(f)["a"]
            except Exception:
                f.unlink(missing_ok=True)
        a = make()
        f.parent.mkdir(parents=True, exist_ok=True)
        tmp = f.with_suffix(".tmp")
        with open(tmp, "wb") as fh:
            np.savez_compressed(fh, a=a)
        tmp.replace(f)
        return a


def _band(it, band, by, bx):
    """A block at 20 m. 10 m bands are read from their built-in 20 m overview."""
    kw = dict(overview_level=0) if band in ("B03", "B04", "B08") else {}
    out = np.zeros((BLOCK, BLOCK), "f4")
    with rasterio.open(it.assets[band].href, **kw) as s:
        h, w = min(BLOCK, s.height - by * BLOCK), min(BLOCK, s.width - bx * BLOCK)
        if h > 0 and w > 0:
            out[:h, :w] = s.read(1, window=Window(bx * BLOCK, by * BLOCK, w, h))
    return out


def _needed(plot, M, r0, c0, n):
    """Blocks worth downloading: those under the plot, plus neighbours only until there are ENOUGH_STANDS."""
    yy, xx = np.nonzero(plot)
    by, bx = (np.arange(n) + r0) // BLOCK, (np.arange(n) + c0) // BLOCK
    need = {(int(by[y]), int(bx[x])) for y, x in zip(yy, xx)}
    cy, cx = yy.mean(), xx.mean()
    rest = {(int(b), int(c)) for b in set(by) for c in set(bx)} - need

    def stands(blocks):
        keep = np.zeros_like(M)
        for b, c in blocks:
            keep |= (by[:, None] == b) & (bx[None, :] == c)
        lab, k = ndimage.label(M & keep)
        return int((np.bincount(lab.ravel())[1:] >= 4).sum()) if k else 0

    def dist(b):
        y, x = np.nonzero(by == b[0])[0], np.nonzero(bx == b[1])[0]
        return math.hypot(min(abs(y - cy)), min(abs(x - cx)))
    for b in sorted(rest, key=dist):
        if stands(need) >= ENOUGH_STANDS:
            break
        need.add(b)
    return need


def _mosaic(get, r0, c0, n, need):
    """Assemble an n x n window starting at tile row r0, column c0 from blocks. Outside the tile stays 0."""
    out = None
    for by in range(max(r0, 0) // BLOCK, (r0 + n - 1) // BLOCK + 1):
        for bx in range(max(c0, 0) // BLOCK, (c0 + n - 1) // BLOCK + 1):
            if (by, bx) not in need or by * BLOCK >= TILE_PX or bx * BLOCK >= TILE_PX:
                continue
            a = get(by, bx)
            if out is None:
                out = np.zeros((n, n), a.dtype)
            y0, x0 = by * BLOCK - r0, bx * BLOCK - c0
            ys, xs = max(y0, 0), max(x0, 0)
            ye, xe = min(y0 + BLOCK, n), min(x0 + BLOCK, n)
            out[ys:ye, xs:xe] = a[ys - y0:ye - y0, xs - x0:xe - x0]
    return out


TILE_PX = 5490
_LOCK, _LOCKS = threading.Lock(), {}


def _clear(it, by, bx):
    return _block(it, "clear", by, bx, lambda: np.isin(_band(it, "SCL", by, bx), CLEAR))


def _mndwi(it, by, bx):
    """MNDWI x 100 as int8; -128 = no data."""
    def make():
        g, sw = _band(it, "B03", by, bx), _band(it, "B11", by, bx)
        return np.where((g > 0) & (sw > 0), np.round((g - sw) / (g + sw + 1e-6) * 100), -128).astype("i1")
    return _block(it, "mndwi", by, bx, make)


def _ndvi(it, by, bx):
    def make():
        r, nir = _band(it, "B04", by, bx), _band(it, "B08", by, bx)
        return np.where((r > 0) & (nir > 0), np.round((nir - r) / (nir + r + 1e-6) * 100), -128).astype("i1")
    return _block(it, "ndvi", by, bx, make)


def _spread(items, days=12):
    """The clearest pass in each fixed 12-day window. Windows are anchored to the calendar, so a re-run or a
    changed date picks the same passes and finds them in the cache."""
    best = {}
    for it in items:
        d = it.id.split("_")[2][:8]
        k = dt.date(int(d[:4]), int(d[4:6]), int(d[6:])).toordinal() // days
        if k not in best or it.properties["eo:cloud_cover"] < best[k].properties["eo:cloud_cover"]:
            best[k] = it
    return [best[k] for k in sorted(best)]


def _settled(ref, n):
    """True when the plot's flooding is more than two standard errors from both edges of the accepted range."""
    if not ref or not ref.get("reference_band"):
        return False
    p = (ref["site_F"] * n + 1) / (n + 2)
    se = math.sqrt(p * (1 - p) / n)
    lo, hi = ref["reference_band"]
    return min(abs(ref["site_F"] - (lo - TOL)), abs(ref["site_F"] - (hi + TOL))) > 2 * se


def _catalog():
    return pystac_client.Client.open(STAC, modifier=pc.sign_inplace)


def _tile_of(item):
    return item.id.split("_")[4]


def _best_tile(items, centre):
    """The tile with most passes. Where tiles overlap and tie, the one the plot sits deepest inside, so that a re-run
    always reads the same imagery."""
    first = {}
    for i in sorted(items, key=lambda i: i.id):
        first.setdefault(_tile_of(i), i)

    def depth(i):
        with rasterio.open(i.assets["SCL"].href) as s:
            (x,), (y,) = warp_points("EPSG:4326", s.crs, [centre[0]], [centre[1]])
            b = s.bounds
        return round(min(x - b.left, b.right - x, y - b.bottom, b.top - y))
    count = {t: sum(_tile_of(i) == t for i in items) for t in first}
    top = sorted(t for t in first if count[t] == max(count.values()))
    return top[0] if len(top) == 1 else max(top, key=lambda t: depth(first[t]))


def _grid(polygon_lonlat, crs, buffer_m=BUFFERS_M[0]):
    """A 20 m grid in the scene CRS covering the plot plus buffer_m."""
    geom = {"type": "Polygon", "coordinates": [polygon_lonlat]}
    g = transform_geom("EPSG:4326", crs, geom)
    xs = [p[0] for p in g["coordinates"][0]]
    ys = [p[1] for p in g["coordinates"][0]]
    cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
    half = max(max(xs) - min(xs), max(ys) - min(ys)) / 2 + buffer_m
    left, top = math.floor((cx - half) / RES) * RES, math.ceil((cy + half) / RES) * RES
    n = int(math.ceil(2 * half / RES))
    tr = from_origin(left, top, RES, RES)
    plot = rasterize([(g, 1)], out_shape=(n, n), transform=tr, fill=0, all_touched=True).astype(bool)
    return tr, n, plot, (left, top - n * RES, left + n * RES, top)


def _read(href, bounds, n, resampling):
    """Read bounds onto an n x n grid. Clips to the file instead of boundless=True, which is ~1000x slower on COGs."""
    with rasterio.open(href) as s:
        return read_clipped(s, bounds, n, n, resampling)


def read_clipped(s, bounds, h, w, resampling):
    out = np.zeros((h, w), s.dtypes[0])
    l, b, r, t = bounds
    cl, cb, cr, ct = max(l, s.bounds.left), max(b, s.bounds.bottom), min(r, s.bounds.right), min(t, s.bounds.top)
    if cl >= cr or cb >= ct:
        return out
    x0, x1 = int(round((cl - l) / (r - l) * w)), int(round((cr - l) / (r - l) * w))
    y0, y1 = int(round((t - ct) / (t - b) * h)), int(round((t - cb) / (t - b) * h))
    if x1 <= x0 or y1 <= y0:
        return out
    out[y0:y1, x0:x1] = s.read(1, window=from_bounds(cl, cb, cr, ct, s.transform), out_shape=(y1 - y0, x1 - x0),
                               resampling=resampling)
    return out


def _search(cat, bbox, start, end, max_cloud):
    items = cat.search(collections=["sentinel-2-l2a"], bbox=bbox, datetime=f"{start}/{end}",
                       query={"eo:cloud_cover": {"lt": max_cloud}}).items()
    return list(items)


def _one_per_date(items):
    seen, out = set(), []
    for it in sorted(items, key=lambda i: (i.id.split("_")[2][:8], i.properties.get("eo:cloud_cover", 100))):
        d = it.id.split("_")[2][:8]
        if d not in seen:
            seen.add(d)
            out.append(it)
    return out


def _one_per_month(items):
    best = {}
    for it in items:
        m = it.id.split("_")[2][:6]
        if m not in best or it.properties["eo:cloud_cover"] < best[m].properties["eo:cloud_cover"]:
            best[m] = it
    return [best[k] for k in sorted(best)]


def _bearing(dy, dx):
    names = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"]
    ang = (math.degrees(math.atan2(dx, dy)) + 360) % 360   # dy positive = north
    return names[int((ang + 22.5) // 45) % 8]


def _png_overlay(F, plot, ref_mask, tr, crs, n):
    """F map reprojected to lat/lon, coloured dry (sand) to wet (blue). Returns data URL + bounds."""
    b = transform_bounds(crs, "EPSG:4326", tr.c, tr.f - n * RES, tr.c + n * RES, tr.f)
    w = h = n
    dst_tr = from_origin(b[0], b[3], (b[2] - b[0]) / w, (b[3] - b[1]) / h)
    out = np.full((h, w), np.nan, "f4")
    reproject(F.astype("f4"), out, src_transform=tr, src_crs=crs, dst_transform=dst_tr, dst_crs="EPSG:4326",
              resampling=Resampling.nearest, src_nodata=np.nan, dst_nodata=np.nan)
    ref = np.zeros((h, w), "u1")
    reproject(ref_mask.astype("u1"), ref, src_transform=tr, src_crs=crs, dst_transform=dst_tr,
              dst_crs="EPSG:4326", resampling=Resampling.nearest)
    dry, wet = np.array([214, 190, 140]), np.array([28, 84, 140])
    v = np.nan_to_num(out, nan=0)[..., None]
    rgb = (dry * (1 - v) + wet * v).astype("u1")
    alpha = np.where(np.isnan(out), 0, 200).astype("u1")
    rgb[ref == 1] = [46, 110, 64]
    alpha[ref == 1] = 230
    img = Image.fromarray(np.dstack([rgb, alpha]), "RGBA")
    buf = io.BytesIO()
    img.save(buf, "PNG")
    return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode(), [[b[1], b[0]], [b[3], b[2]]]


MAX_PASSES = 60       # evenly spaced over the window; frequency error ~±0.06, enough for screening
MAX_CLOUD = 10        # scene-level cloud %, before the per-plot clear check
THREADS = 10          # 24 and 40 were slower: download speed is the limit
ENOUGH_STANDS = 12    # stop widening the search once this many natural stands are covered
EARLY_MIN = 30        # never stop before this many clear passes
EXTRA_CLOUD = 60      # when a plot has fewer than EARLY_MIN clear passes, cloudier scenes up to this % are checked too,
                      # because the plot itself is often clear under them (Andaman Islands: 16 clear passes became 36)
CLOUD_EDGE = 5        # in those scenes, pixels this close to cloud or shadow (5 x 20 m) are not trusted


class TooCloudy(ValueError):
    """Not enough clear passes: a limit of the site, not a fault, so running it again does not help."""


def _even(items, k):
    if len(items) <= k:
        return items
    idx = np.linspace(0, len(items) - 1, k).round().astype(int)
    return [items[i] for i in sorted(set(idx))]


def _rings(M, bare, keepout):
    """(stand size, ring of open ground within 40 m) for every stand with enough open ground to read."""
    lab, _ = ndimage.label(M)
    for k, sl in enumerate(ndimage.find_objects(lab), 1):
        sl = tuple(slice(max(a.start - 2, 0), a.stop + 2) for a in sl)
        patch = lab[sl] == k
        if patch.sum() < 4:
            continue
        ring = ndimage.binary_dilation(patch, iterations=2) & ~patch & bare[sl] & ~keepout[sl]
        if ring.sum() >= 8:
            yield int(patch.sum()), sl, ring


def _reference(F, plot, M, bare, keepout):
    """Median flooding on the bare ring around each nearby stand, area-weighted band, verdict and move."""
    ref_vals, ref_w = [], []
    for size, sl, ring in _rings(M, bare & ~np.isnan(F), keepout):
        ref_vals.append(float(np.median(F[sl][ring])))
        ref_w.append(size)
    site_vals = F[plot & ~np.isnan(F)]
    if not site_vals.size:
        return None
    out = dict(site_F=float(np.median(site_vals)),
               site_iqr=[float(np.percentile(site_vals, 25)), float(np.percentile(site_vals, 75))],
               reference_patches=len(ref_vals), reference_ha=round(sum(ref_w) * RES * RES / 1e4, 1))
    if len(ref_vals) < 3:
        out.update(verdict="no_reference", no_verdict_reason="stands", reference_band=None, move=None)
        return out
    v, w = np.array(ref_vals), np.array(ref_w, "f8")
    o = np.argsort(v)
    c = np.cumsum(w[o]) / w.sum()
    lo, hi = float(v[o][np.searchsorted(c, 0.25)]), float(v[o][np.searchsorted(c, 0.75)])
    sf = out["site_F"]
    out.update(reference_band=[lo, hi], verdict="too_wet" if sf > hi + TOL else "too_dry" if sf < lo - TOL else "in_band")
    return out


def _landcover(cat, tr, n, bounds, crs):
    """Share of each grid cell that WorldCover 2021 maps as mangrove, and as LAND."""
    wgs = transform_bounds(crs, "EPSG:4326", *bounds)
    mang, land = np.zeros((n, n), "f4"), np.zeros((n, n), "f4")
    for it in cat.search(collections=["esa-worldcover"], bbox=wgs).items():
        if "2021" not in it.id:
            continue
        with rasterio.open(it.assets["map"].href) as s:
            w = from_bounds(*wgs, s.transform).round_offsets().round_lengths()
            w = w.intersection(Window(0, 0, s.width, s.height))
            cls = s.read(1, window=w)
            for out, codes in ((mang, [95]), (land, LAND)):
                d = np.zeros((n, n), "f4")
                reproject(np.isin(cls, codes).astype("f4"), d, src_transform=s.window_transform(w), src_crs=s.crs,
                          dst_transform=tr, dst_crs=crs, resampling=Resampling.average)
                np.maximum(out, d, out=out)
    return mang, land


def assess(polygon_lonlat, planted: str, pre_months: int = 24, wet_threshold: float = WET_THRESHOLD, log=print,
           progress=lambda **k: None, species=species_list.DEFAULT):
    t0 = time.time()
    planted_d = dt.date.fromisoformat(planted)
    today = dt.date.today()
    future = planted_d > today
    end_d = min(planted_d, today)          # a planned planting uses the latest two years of imagery
    start = (end_d - dt.timedelta(days=int(pre_months * 30.4))).isoformat()
    lons = [p[0] for p in polygon_lonlat]
    lats = [p[1] for p in polygon_lonlat]
    centre = [(min(lons) + max(lons)) / 2, (min(lats) + max(lats)) / 2]
    progress(stage="search", done=0, total=0)
    cat = _catalog()

    found = _search(cat, [centre[0] - 0.001, centre[1] - 0.001, centre[0] + 0.001, centre[1] + 0.001],
                    start, end_d.isoformat(), EXTRA_CLOUD)
    if not found:
        raise TooCloudy("No usable Sentinel-2 passes found in the two years before the planting date. "
                        "Sentinel-2 coverage here starts in 2017.")
    pre = [i for i in found if i.properties["eo:cloud_cover"] < MAX_CLOUD] or found
    tile = _best_tile(pre, centre)
    pre_all = _one_per_date([i for i in pre if _tile_of(i) == tile])
    pre = _even(_spread(pre_all), MAX_PASSES)
    pre = [it for k in range(6) for it in pre[k::6]]   # interleave, so an early answer already spans the two years
    with rasterio.open(pre[0].assets["SCL"].href) as s:
        crs, origin = s.crs, s.transform
    log(f"{len(pre)} of {len(pre_all)} passes on tile {tile}")

    # Reference stands first (one small read), so the map can show them while passes load
    progress(stage="stands", done=0, total=len(pre))
    for buffer_m in BUFFERS_M:
        tr, n, plot, bounds = _grid(polygon_lonlat, crs, buffer_m)
        mang, land = _landcover(cat, tr, n, bounds, crs)
        keepout = ndimage.binary_dilation(plot, iterations=5)
        M = (mang >= 0.5) & ~keepout
        bare = (mang < 0.05) & (land < 0.5)
        if sum(1 for _ in _rings(M, bare, keepout)) >= 3:
            break
    r0, c0 = int(round((origin.f - bounds[3]) / RES)), int(round((bounds[0] - origin.c) / RES))
    plot_mangrove_pct = round(float(mang[plot].mean()) * 100, 1)
    edge = ndimage.binary_dilation(M, iterations=2) & ~M
    land_edge = float((land[edge] >= 0.5).mean()) if edge.any() else 0.0

    stop = threading.Event()
    need = _needed(plot, M, r0, c0, n)
    yy, xx = np.nonzero(plot)
    under_plot = {(int((y + r0) // BLOCK), int((x + c0) // BLOCK)) for y, x in zip(yy, xx)}

    failed, good = [], []

    def pre_scene(it, extra=False):
        if stop.is_set():
            return None
        for _ in range(2):
            try:
                return read_pass(it, extra)
            except Exception:
                pass
        failed.append(it.id)
        return None

    def read_pass(it, extra):
        if extra and _mosaic(lambda y, x: _clear(it, y, x), r0, c0, n, under_plot)[plot].mean() < 0.8:
            return None     # most cloudy scenes end here, after one small read
        clear = _mosaic(lambda y, x: _clear(it, y, x), r0, c0, n, need)
        if extra:
            clear = ndimage.binary_erosion(clear, iterations=CLOUD_EDGE, border_value=1)
        if clear[plot].mean() < 0.8:
            return None     # skip the two band reads on cloudy passes
        m = _mosaic(lambda y, x: _mndwi(it, y, x), r0, c0, n, need)
        clear = clear & (m != -128)
        if clear[plot].mean() < 0.8:
            return None
        return clear, clear & (m > wet_threshold * 100), it.datetime.replace(tzinfo=None), it

    wetc = np.zeros((n, n), "u2")
    valc = np.zeros((n, n), "u2")
    used = done = extra_used = 0
    last = None
    history = []        # time, and wet and clear on the plot's pixels, for the tide check
    progress(stage="flooding", done=0, total=len(pre))
    ex = ThreadPoolExecutor(THREADS)
    try:
        for r in ex.map(pre_scene, pre):
            done += 1
            if r is not None:
                valc += r[0]
                wetc += r[1]
                history.append((r[2], r[1][plot], r[0][plot]))
                good.append(r[3])
                used += 1
            if done % 6 == 0 and used >= 10 and done < len(pre):
                Fp = np.where(valc >= max(8, used // 2), wetc / np.maximum(valc, 1), np.nan)
                part = _reference(Fp, plot, M, bare, keepout)
                progress(stage="flooding", done=done, total=len(pre), partial=dict(part or {}, passes_used=used))
                if land_edge <= MAX_LAND_EDGE and used >= EARLY_MIN and part and last == part["verdict"] and _settled(part, used):
                    stop.set()      # more passes would not change the verdict
                    break
                last = part["verdict"] if part else None
            else:
                progress(stage="flooding", done=done, total=len(pre))
        if not stop.is_set() and used < EARLY_MIN:
            tried = {i.id for i in pre}
            more = [i for i in _one_per_date([i for i in found if _tile_of(i) == tile]) if i.id not in tried]
            more = [it for k in range(6) for it in more[k::6]]
            total = len(pre) + len(more)
            for k in range(0, len(more), THREADS):
                for r in ex.map(lambda i: pre_scene(i, True), more[k:k + THREADS]):
                    done += 1
                    if r is not None:
                        valc += r[0]
                        wetc += r[1]
                        history.append((r[2], r[1][plot], r[0][plot]))
                        good.append(r[3])
                        used += 1
                        extra_used += 1
                progress(stage="flooding", done=done, total=total)
                if used >= EARLY_MIN:
                    break
    except BaseException:
        stop.set()
        raise
    finally:
        ex.shutdown(wait=False, cancel_futures=True)
    if used < MIN_PRE_SCENES and len(failed) > 2:
        raise ValueError(f"{len(failed)} of {len(pre)} satellite passes did not download. Try again in a few minutes.")
    if used < MIN_PRE_SCENES:
        raise TooCloudy(f"Clouds hid this plot too often: {used} clear satellite passes in the two years before planting, and {MIN_PRE_SCENES} are needed.")
    F = np.where(valc >= MIN_PRE_SCENES, wetc / np.maximum(valc, 1), np.nan)
    bare = bare & ~np.isnan(F)

    ref = _reference(F, plot, M, bare, keepout)
    result = dict(
        mode="planned" if future else "backcast", window_end=end_d.isoformat(),
        tile=tile, passes_searched=len(pre_all), passes_used=used, extra_passes=extra_used, pre_start=start, planted=planted,
        wet_threshold=wet_threshold, plot_pixels=int(plot.sum()), plot_ha=round(plot.sum() * RES * RES / 1e4, 2),
        plot_mangrove_pct=plot_mangrove_pct, search_km=buffer_m // 1000, land_edge_pct=round(land_edge * 100), failed_passes=len(failed), stopped_early=stop.is_set(), **ref)
    if ref["reference_band"] and land_edge > MAX_LAND_EDGE:
        ref["reference_band"] = None
        result.update(verdict="no_reference", no_verdict_reason="land_edge", reference_band=None)
    move = None
    if ref["reference_band"]:
        lo, hi = ref["reference_band"]
        # Nearest bare ground (within 1.5 km) whose flooding falls inside the reference band
        cand = bare & (F >= lo) & (F <= hi) & ~ndimage.binary_dilation(plot, iterations=1)
        yy, xx = np.nonzero(plot)
        cy, cx = yy.mean(), xx.mean()
        cy_c, cx_c = np.nonzero(cand)
        if cy_c.size:
            d = np.hypot(cy_c - cy, cx_c - cx) * RES
            i = int(np.argmin(d))
            if d[i] <= 1500:
                ty, tx = cy_c[i], cx_c[i]
                px, py = tr * (tx + 0.5, ty + 0.5)
                ll = transform_geom(crs, "EPSG:4326", {"type": "Point", "coordinates": [px, py]})["coordinates"]
                move = dict(distance_m=int(round(float(d[i]), -1)), direction=_bearing(cy - ty, tx - cx),
                            lon=ll[0], lat=ll[1], F=float(F[ty, tx]))
    result["move"] = move
    if ref["reference_band"]:
        lo, hi = ref["reference_band"]
        q = (ref["site_F"] * used + 1) / (used + 2)
        result["borderline"] = min(abs(ref["site_F"] - (lo - TOL)), abs(ref["site_F"] - (hi + TOL))) < 2 * math.sqrt(q * (1 - q) / used)

    # Greenness: the last 6 months before, and up to 20 monthly passes after planting
    progress(stage="greenness", done=0, total=0, partial=dict(result))
    post = [] if future else _search(cat, [centre[0] - 0.001, centre[1] - 0.001, centre[0] + 0.001, centre[1] + 0.001],
                                     planted_d.isoformat(), today.isoformat(), EXTRA_CLOUD if extra_used else 15)
    post = _one_per_month([i for i in post if _tile_of(i) == tile])
    post = _even(post, 20)
    # At cloudy sites use passes already known to be clear: with none, dense canopy would go unnoticed
    pre_ndvi_items = _one_per_month(good if extra_used else pre_all)[-6:]
    ref_mask = M

    def ndvi_scene(it):
        try:
            ok = _mosaic(lambda y, x: _clear(it, y, x), r0, c0, n, need)
            if ok[plot].mean() < 0.8:
                return None
            v = _mosaic(lambda y, x: _ndvi(it, y, x), r0, c0, n, need)
            ok = ok & (v != -128)
            if ok[plot].mean() < 0.8:
                return None
            nd = v / 100.0
            refv = float(np.median(nd[ref_mask & ok])) if (ref_mask & ok).sum() > 10 else None
            return it.id.split("_")[2][:8], float(np.median(nd[plot & ok])), refv, float((nd[plot & ok] >= 0.2).mean() * 100)
        except Exception:
            return None

    with ThreadPoolExecutor(THREADS) as ex:
        before = [r for r in ex.map(ndvi_scene, pre_ndvi_items) if r]
        after = [r for r in ex.map(ndvi_scene, post) if r]
    series = [dict(date=d, plot=p, reference=r, cover=c) for d, p, r, c in before + after]
    result["ndvi"] = series
    base = np.median([p for _, p, _, _ in before]) if before else None
    if base is not None and base > CANOPY_NDVI:
        result.update(verdict="no_reference", no_verdict_reason="canopy", reference_band=None, move=None, borderline=False)
    result["species"] = species
    if species != species_list.DEFAULT and result.get("no_verdict_reason") != "canopy":
        # The map of natural stands does not say which species they are, so they cannot stand in for this one
        result.update(verdict="no_reference", no_verdict_reason="species", reference_band=None, move=None, borderline=False)
    if result["verdict"] == "no_reference" and result["no_verdict_reason"] != "canopy":
        try:
            t = tide.position(centre[1], centre[0], [x[0] for x in history], np.array([x[1] for x in history]),
                              np.array([x[2] for x in history]), dt.date.fromisoformat(start), end_d,
                              species_list.get(species)["under"])
        except Exception as e:
            log(f"tide check failed: {e}")
            t = dict(verdict=None, reason="failed")
        result["tide"] = t
        if t["verdict"]:
            result.update(verdict=t["verdict"], basis="tide", borderline=t["close"])
    recent = np.median([p for _, p, _, _ in after[-6:]]) if len(after) >= 3 else None
    if base is not None and recent is not None:
        gain = float(recent - base)
        result["ndvi_baseline"] = float(base)
        result["ndvi_recent"] = float(recent)
        result["ndvi_gain"] = gain
        # Canopy needs real vegetation (NDVI), not just a rise from water to bare ground
        if recent >= 0.25 and gain >= 0.10:
            result["canopy_seen"] = "visible"
        elif recent >= 0.12 and gain >= 0.04:
            result["canopy_seen"] = "faint"
        else:
            result["canopy_seen"] = "none"
    else:
        result["canopy_seen"] = "unknown"
    result["years_since_planting"] = None if future else round((today - planted_d).days / 365.25, 1)
    # Current green cover on the plot (latest clear pass): share of pixels with NDVI >= 0.2
    last = sorted(before + after)[-3:]
    result["green_cover_pct"] = round(float(np.median([c for *_, c in last])), 1) if last else None
    result["green_cover_date"] = last[-1][0] if last else None

    img, img_bounds = _png_overlay(F, plot, M, tr, crs, n)
    result["overlay"] = dict(url=img, bounds=img_bounds)
    result["seconds"] = round(time.time() - t0)
    return result
