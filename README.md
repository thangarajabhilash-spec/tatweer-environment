# Tidewise

**Check whether a mangrove planting site floods the right amount before anyone plants it.**

Tidewise compares a plot's tidal flooding with nearby natural mangroves, using free satellite images. It says whether the plot is too wet, too dry or in range, and points to the nearest ground that fits better.

Tatweer Hackathon Edition 2, Environment track, Al Dhafra.

| | Status on 15 Dec 2026 |
|---|---|
| Working build | Yes: satellite check, reports, carbon paperwork draft and offline field walk |
| Tested with real people | One guided session with an ecologist, who is a friend of the team lead. Logged in [proof/](proof/README.md) |
| Accuracy against past plantings | Not established. Of eight real past plantings tried, only one got a verdict, and its outcome is unpublished ([details](proof/README.md#early-backcasts)) |
| Demo video | Not recorded yet |

## 1. The problem

Mangroves are often planted where the tide is wrong for them, and the mistake only shows once the saplings die.

- Around Mubarraz Island, off Al Dhafra, about 30 years of planting put in more than 500,000 grey mangrove seedlings. Average survival was about **26%**. The best results came from channels dug to get the tidal flooding right (Erftemeijer et al., 2020).
- In Sri Lanka, 9 of 23 planting project sites had no surviving plants. The authors link this to planting at the wrong ground level (Kodikara et al., 2017).

**What we protect:** Al Dhafra's coast and the habitat mangroves provide.
**What threatens it:** planting on ground that floods too much or too little, which wastes saplings, money and years.

Full evidence, with how each source was checked: [docs/literature-review.md](docs/literature-review.md).

## 2. Who it is for

| User | The decision they face |
|---|---|
| Coastal developers who must plant mangroves as compensation | Which plot to commit to |
| Planting contractors | Whether a given plot is worth planting, and what to change first |
| Blue carbon project proponents | Whether a site is worth the cost of a full feasibility study |

These are our intended users. We have not yet confirmed the need with any of them.

## 3. The solution

1. **Draw or upload a plot** (KML or GeoJSON) and give a planting date.
2. **Tidewise measures flooding.** It counts how often the plot was under water across up to 60 clear Sentinel-2 passes from the two years before planting.
3. **It compares the plot with natural mangroves within about 3 km**, or up to 10 km if there are too few. It reads the open ground around each stand because leaves hide the water.
4. **It gives a verdict**: too wet, too dry, in range, or no verdict when the comparison cannot be trusted. It also looks for the nearest better-matching ground within 1.5 km.
5. **It supports the next step:** a risk score, a printable report, an offline checklist for walking the site, and a first draft of carbon project paperwork.

A past planting can be checked using only images from before its planting date. That lets an expert who knows the outcome judge whether the tool would have been right.

## 4. Impact and testable claims

| Claim | How to test it | Evidence so far |
|---|---|---|
| A plot can be screened in minutes, without a site visit | Time a new plot | Early saved runs mostly took about 1 to 5 minutes |
| The verdict matches what happened at past plantings | Run past plantings, then ask someone who knows each site | No usable comparison yet, and an early version got one site wrong. **Not supported yet** |
| Practitioners would use it to choose a site | Give them a real task and record what they do | No sessions yet |

If verdicts do not match known outcomes better than chance, the core idea is wrong, and we will report that here.

## 5. Feasibility and deployment

- **Data cost:** none. Sentinel-2 and ESA WorldCover are open, and Microsoft Planetary Computer serves them without an account.
- **Running it:** one small web app. It runs on a laptop or in a single hosted container.
- **Fieldwork:** Tidewise narrows down where to survey. It does not replace a tide gauge, a level survey or a soil test.

**Main obstacles**
- The verdict needs expert and field checking before anyone should rely on it.
- It needs at least three natural stands nearby to compare with. Otherwise it gives no verdict.
- Planting that a law or permit requires generally cannot earn carbon credits. Tidewise leaves plots marked as permit planting out of the carbon estimate.

## 6. Scalability

The satellite data covers most of the world's coasts, and the comparison uses local mangroves, so a new region needs no new model. Accuracy still has to be checked in each region. Each plot is limited to 500 ha, so larger areas must be split up.

## 7. Evidence and limits

**Evidence**
- [Literature review](docs/literature-review.md): why plantings fail and what satellites can measure
- [Past planting sites](docs/backcast-sites.md): 20 candidates for checking the tool, with reported outcomes
- [Carbon methodology review](docs/methodology-requirements.md): Verra and Gold Standard requirements
- [Proof log](proof/README.md): user tests and early results, including a wrong verdict

**Limits**
- Satellites pass at about the same time of day, so they see only part of the tidal range.
- Dense canopy, or land beside the natural stands, can hide the flooding. Tidewise then gives no verdict. This ruled out all three Sundarbans plots.
- Pixels are 20 m wide. Very small plots cannot be judged reliably.
- Natural stands sometimes span a very wide flooding range, which makes the comparison weak.
- Flooding is one cause of failure. Salt, soil, waves, barnacles and grazing need a site visit.
- The risk score is a screening aid, not a survival probability. Its weights are our own draft.
- Carbon figures are rough estimates before deductions. They are not a promise of credits.

**Hard questions**

*Why not just ask an expert?* You should. Tidewise helps decide which plots deserve an expert's time, and gives them two years of flooding history to start from.

*What if it is wrong?* A wrong verdict could send planting to a worse place, so we treat it as a prompt for a site check, never as approval to plant.

*What is new here?* Mapping flooding from satellites is established. We found no indexed study applying it to choosing mangrove planting sites in the Gulf, and no open tool that turns it into a site decision. That describes our search, not proof that none exists.

## 8. Run it and check it

You need Python 3 and an internet connection. We run it on Python 3.14.

```
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
.venv/bin/python app/server.py
```

Open http://localhost:8790, create a project, draw a plot on a tidal flat, add a planting date and run the assessment. Data is kept in `data/app.db`.

| Folder | What is in it |
|---|---|
| `app/` | The app. The satellite method is in `app/assess.py` |
| `docs/` | Research and design notes ([index](docs/README.md)) |
| `proof/` | User tests and results ([index](proof/README.md)) |
| `data/` | Saved results and source data ([index](data/README.md)) |
| `worker/` | Hosting and sign-in |
| `scripts/` | Early data experiments behind the method |

**Hosting.** It runs in one Cloudflare Container behind a Worker (`worker/index.js`, `wrangler.jsonc`). The container sleeps after 10 idle minutes and loses its disk, so the Worker's Durable Object keeps the lasting copy of all projects and assessments. The whole site sits behind one shared password (`worker/auth.js`).

**Analytics.** The hosted site sends usage and screen replays to PostHog (`app/static/analytics.js`). Local runs send nothing. Replays hide form inputs; add `class="ph-no-capture"` to anything else that should stay out of them.

**Deploying.** A push to `main` runs the checks and deploys (`.github/workflows/ci.yml`). It needs the secrets `CLOUDFLARE_API_TOKEN` (Workers Scripts: Edit, Containers: Edit) and `CLOUDFLARE_ACCOUNT_ID`. To change the site password, run `npx wrangler secret put SITE_PASSWORD`; this signs everyone out. For `npx wrangler dev`, put `SITE_PASSWORD=...` in `.dev.vars`.

**Tools used.** Python, NumPy, SciPy, Rasterio, Pillow, Microsoft Planetary Computer, Cloudflare Workers and Containers, and Claude Code for coding and research help.

**Data credits.** Contains modified Copernicus Sentinel data. Mangrove locations from ESA WorldCover 2021 (CC BY 4.0). Tides from [Open-Meteo](https://open-meteo.com/) (CC BY 4.0; its free service is for non-commercial use, so a paying product would need a paid plan; see [before we charge customers](docs/before-paying-customers.md)).
