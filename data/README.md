# Data

| Folder | What is in it | Used by Tidewise |
|---|---|---|
| `backcast/candidate_sites.json` | 20 real past plantings with reported outcomes. Most coordinates mark a nearby place, not the plot | Research |
| `real_sites.json` | Eight real past plantings with sources and our estimated outlines | Yes, packed into the app |
| `backcast/assessments/` | Saved results, one file per plot and date. Most are development test plots, **not** real plantings | Yes |
| `backcast/demo_run.json` | An early test run on a made-up plot | No |
| `mirfa/` | Early experiments on how flooding differs around natural mangroves | Research |

`app.db` (your projects and feedback) and `scene_cache/` (downloaded imagery) are created when you run the app and are not committed.

**Main fields in a saved result**

| Field | Meaning |
|---|---|
| `site_F` | Share of clear passes in which the plot was under water, 0 to 1 |
| `reference_band` | The same measure around nearby natural mangroves: the middle half, weighted by stand area |
| `verdict` | `too_wet`, `too_dry`, `in_band`, or `no_reference` when the comparison cannot be trusted; `no_verdict_reason` says why |
| `borderline` | True when the plot is too close to a cut-off to be confident |
| `passes_used` | Clear satellite passes counted |
| `canopy_seen` | Whether greenness suggests plants grew after the planting date |

**Sources.** Copernicus Sentinel-2 and ESA WorldCover 2021 (CC BY 4.0), through Microsoft Planetary Computer.
