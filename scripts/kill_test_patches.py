"""Patch-level kill test. For each WorldCover mangrove patch, the inundation frequency of its setting is the
median F of bare pixels within 40 m of it (canopy hides water, so the patch's own pixels are biased dry).
Control: the same patch shapes moved to random intertidal locations. If real patches sit in a narrower,
different band than random placements, the signal exists."""
import sys, json, numpy as np
from scipy import ndimage
rng = np.random.default_rng(0)
z = np.load(sys.argv[1]); F, mang = z["F"], z["mang"]
M = mang >= 0.5; bare = (mang < 0.05) & ~np.isnan(F)
inter = bare & (F > 0.02) & (F < 0.98)
lab, n = ndimage.label(M)
H, W = F.shape
sl = ndimage.find_objects(lab)
def ring_median_at(patch, y0, x0):
    """Median F of bare pixels within 40 m of a patch placed with its top-left at (y0, x0). Works on a crop."""
    ph, pw = patch.shape; Y0, X0 = max(y0 - 3, 0), max(x0 - 3, 0); Y1, X1 = min(y0 + ph + 3, H), min(x0 + pw + 3, W)
    m = np.zeros((Y1 - Y0, X1 - X0), bool); m[y0 - Y0:y0 - Y0 + ph, x0 - X0:x0 - X0 + pw] = patch
    r = ndimage.binary_dilation(m, iterations=2) & ~m & bare[Y0:Y1, X0:X1]
    v = F[Y0:Y1, X0:X1][r]; return (float(np.median(v)), int(v.size)) if v.size >= 8 else (None, 0)
real, ctrl, sizes = [], [], []
ys, xs = np.nonzero(inter)
for k, s in enumerate(sl, 1):
    patch = lab[s] == k
    if patch.sum() < 4: continue                     # >= 4 px = 0.16 ha
    m, c = ring_median_at(patch, s[0].start, s[1].start)
    if m is None: continue
    real.append(m); sizes.append(int(patch.sum()))
    for _ in range(20):                               # 20 random placements of the same shape
        i = rng.integers(len(ys)); y0, x0 = ys[i] - patch.shape[0] // 2, xs[i] - patch.shape[1] // 2
        if y0 < 0 or x0 < 0 or y0 + patch.shape[0] > H or x0 + patch.shape[1] > W: continue
        if (patch & ~bare[y0:y0 + patch.shape[0], x0:x0 + patch.shape[1]]).sum() > 0.2 * patch.sum(): continue
        cm, _ = ring_median_at(patch, y0, x0)
        if cm is not None: ctrl.append(cm)
real, ctrl, w = np.array(real), np.array(ctrl), np.array(sizes)
bins = np.linspace(0, 1, 11)
hr = np.histogram(real, bins, weights=w)[0] / w.sum(); hc = np.histogram(ctrl, bins)[0] / len(ctrl)
def wq(v, w, p):
    o = np.argsort(v); c = np.cumsum(w[o]) / w.sum(); return float(v[o][np.searchsorted(c, p)])
res = dict(patches=len(real), mangrove_ha=float(w.sum() * 0.04), controls=len(ctrl),
           real_area_weighted_quantiles={p: wq(real, w, p) for p in (0.1, 0.25, 0.5, 0.75, 0.9)},
           control_quantiles={p: float(np.quantile(ctrl, p)) for p in (0.1, 0.25, 0.5, 0.75, 0.9)},
           share_real_in_0p3_0p6=float(w[(real >= 0.3) & (real <= 0.6)].sum() / w.sum()),
           share_ctrl_in_0p3_0p6=float(((ctrl >= 0.3) & (ctrl <= 0.6)).mean()),
           hist_bins=bins.tolist(), hist_real=hr.tolist(), hist_ctrl=hc.tolist())
from scipy.stats import ks_2samp, mannwhitneyu
res["ks_p"] = float(ks_2samp(real, ctrl).pvalue); res["mwu_p"] = float(mannwhitneyu(real, ctrl).pvalue)
json.dump(res, open(sys.argv[2], "w"), indent=1)
print(json.dumps({k: v for k, v in res.items() if not k.startswith("hist")}, indent=1))
print("F bin    real(area)  random")
for i in range(10): print(f"{bins[i]:.1f}-{bins[i+1]:.1f}   {hr[i]:.2f}        {hc[i]:.2f}")
