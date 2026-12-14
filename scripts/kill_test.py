"""Kill test: do natural mangroves sit in a distinct inundation-frequency band?
Reference: ESA WorldCover 2021 class 95 (mangroves), resampled to the 20 m frequency grid."""
import sys, json, numpy as np, rasterio, pystac_client, planetary_computer as pc
from rasterio.warp import reproject, Resampling, transform_bounds
from rasterio.transform import Affine
from scipy import ndimage
z = np.load(sys.argv[1]); out = sys.argv[2]
wet, val = z["wet"].astype("f4"), z["valid"].astype("f4")
if wet.ndim == 3:
    ti = list(z["thresholds"]).index(float(sys.argv[3])) if len(sys.argv) > 3 else 1
    wet = wet[ti]
tr = Affine(*z["transform"]); crs = str(z["crs"])
H, W = wet.shape
F = np.where(val >= 30, wet / np.maximum(val, 1), np.nan)
bbox = transform_bounds(crs, "EPSG:4326", tr.c, tr.f + tr.e * H, tr.c + tr.a * W, tr.f)
cat = pystac_client.Client.open("https://planetarycomputer.microsoft.com/api/stac/v1", modifier=pc.sign_inplace)
mang = np.zeros((H, W), "f4")
for it in cat.search(collections=["esa-worldcover"], bbox=bbox).items():
    if "2021" not in it.id: continue
    with rasterio.open(it.assets["map"].href) as s:
        a = (s.read(1) == 95).astype("f4") if False else None
        from rasterio.windows import from_bounds
        w = from_bounds(*bbox, s.transform).round_offsets().round_lengths()
        a = (s.read(1, window=w, boundless=True, fill_value=0) == 95).astype("f4")
        dst = np.zeros((H, W), "f4")
        reproject(a, dst, src_transform=s.window_transform(w), src_crs=s.crs, dst_transform=tr, dst_crs=crs, resampling=Resampling.average)
        mang = np.maximum(mang, dst)
M = mang >= 0.5                                   # mangrove pixel (>=50% of 20 m cell)
near = ndimage.binary_dilation(M, iterations=2) & ~M & (mang < 0.05)  # bare ring within 40 m of mangrove
inter = (F > 0.02) & (F < 0.98) & ~np.isnan(F)    # intertidal: sometimes wet, sometimes dry
bins = np.linspace(0, 1, 21)
def hist(mask): h, _ = np.histogram(F[mask & ~np.isnan(F)], bins=bins); return h
h_all, h_M, h_ring = hist(inter & (mang < 0.05)), hist(M), hist(near & inter)
suit = np.where(h_all > 50, h_ring / np.maximum(h_all, 1), np.nan)   # share of bare intertidal px in bin that border mangroves
def q(mask): v = F[mask & ~np.isnan(F)]; return [float(np.percentile(v, p)) for p in (10, 25, 50, 75, 90)] if v.size else None
res = dict(scenes=int(len(z["dates"])), first=str(sorted(z["dates"])[0]), last=str(sorted(z["dates"])[-1]), grid=[H, W],
           mangrove_px=int(M.sum()), ring_px=int((near & inter).sum()), bare_intertidal_px=int((inter & (mang < 0.05)).sum()),
           F_quantiles_mangrove=q(M), F_quantiles_ring=q(near & inter), F_quantiles_bare_intertidal=q(inter & (mang < 0.05)),
           bins=bins.tolist(), hist_bare=h_all.tolist(), hist_mangrove=h_M.tolist(), hist_ring=h_ring.tolist(),
           suitability=[None if np.isnan(x) else float(x) for x in suit])
json.dump(res, open(out, "w"), indent=1)
np.savez_compressed(out.replace(".json", "_layers.npz"), F=F.astype("f4"), mang=mang)
print(json.dumps({k: v for k, v in res.items() if not k.startswith(("hist", "bins"))}, indent=1))
print("bin  bare  ring  suit")
for i in range(20): print(f"{bins[i]:.2f} {h_all[i]:7d} {h_ring[i]:6d} {suit[i]:.3f}" if not np.isnan(suit[i]) else f"{bins[i]:.2f} {h_all[i]:7d} {h_ring[i]:6d}  -")
