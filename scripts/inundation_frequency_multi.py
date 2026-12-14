"""Sentinel-2 inundation frequency for one MGRS tile window.
Wet = MNDWI (B03 vs B11) > 0 on clear pixels (SCL classes 4,5,6,7). Free data: Microsoft Planetary Computer."""
import sys, json, numpy as np, rasterio, pystac_client, planetary_computer as pc
from rasterio.windows import from_bounds
from rasterio.warp import transform_bounds
from rasterio.enums import Resampling
from concurrent.futures import ThreadPoolExecutor
THR = [-0.1, 0.0, 0.1, 0.2, 0.3, 0.4]
TILE, AOI, START, END, OUT = sys.argv[1], tuple(map(float, sys.argv[2].split(","))), sys.argv[3], sys.argv[4], sys.argv[5]
cat = pystac_client.Client.open("https://planetarycomputer.microsoft.com/api/stac/v1", modifier=pc.sign_inplace)
items = [i for i in cat.search(collections=["sentinel-2-l2a"], bbox=AOI, datetime=f"{START}/{END}",
         query={"eo:cloud_cover": {"lt": 25}}).items() if f"_T{TILE}_" in i.id]
seen, uniq = set(), []
for i in sorted(items, key=lambda i: i.id):
    d = i.id.split("_")[2][:8]
    if d not in seen: seen.add(d); uniq.append(i)
print(len(items), "items,", len(uniq), "unique dates", flush=True)
with rasterio.open(uniq[0].assets["SCL"].href) as s:
    crs = s.crs; b = transform_bounds("EPSG:4326", crs, *AOI)
    b = (max(b[0], s.bounds.left), max(b[1], s.bounds.bottom), min(b[2], s.bounds.right), min(b[3], s.bounds.top))
    win = from_bounds(*b, s.transform).round_offsets().round_lengths(); tr = s.window_transform(win)
H, W = win.height, win.width
def read(href, scale):
    with rasterio.open(href) as s:
        w = from_bounds(*b, s.transform).round_offsets().round_lengths()
        return s.read(1, window=w, out_shape=(H, W), resampling=Resampling.average if scale else Resampling.nearest, boundless=True, fill_value=0)
def one(it):
    try:
        it = pc.sign(it)
        scl = read(it.assets["SCL"].href, 0); g = read(it.assets["B03"].href, 1).astype("f4"); sw = read(it.assets["B11"].href, 0).astype("f4")
        clear = np.isin(scl, [4, 5, 6, 7]) & (g > 0) & (sw > 0)
        mn = (g - sw) / (g + sw + 1e-6)
        wet = np.stack([clear & (mn > t) for t in THR])
        return it.id.split("_")[2][:8], clear, wet
    except Exception as e:
        print("skip", it.id, e, flush=True); return None
THR_ = None
wetc = np.zeros((len(THR), H, W), "u2"); valc = np.zeros((H, W), "u2"); dates = []; frac = []
with ThreadPoolExecutor(24) as ex:
    for n, r in enumerate(ex.map(one, uniq)):
        if r is None: continue
        d, c, w = r
        if c.mean() < 0.5: continue  # mostly cloudy/no-data within window
        valc += c; wetc += w; dates.append(d); frac.append([float(x[c].mean()) for x in w])
        if n % 25 == 0: print(n, d, flush=True)
np.savez_compressed(OUT, thresholds=np.array(THR), wet=wetc, valid=valc, transform=np.array(tr)[:6], crs=str(crs), dates=np.array(dates), wetfrac=np.array(frac))
print("saved", OUT, len(dates), "scenes", H, W)
