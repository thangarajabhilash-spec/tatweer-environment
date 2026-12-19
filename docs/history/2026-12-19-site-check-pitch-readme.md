> **Before the connected pitch, 19 Dec 2026.** The carbon steps were built, but sections 1 to 6 still pitched the mangrove site check. This is a frozen copy of the README at commit `323a8b7`; the app and evidence have moved on since.

# Tidewise

**Carbon offset project development, from first site check to issued credits. It starts with mangroves.**

We are going to simplify developing carbon offset and restoration projects worldwide, in three steps:

1. **Derisk.** Check the site before money is spent. For mangroves, Tidewise compares a plot's tidal flooding with nearby natural mangroves using free satellite images, says whether it is too wet, too dry or in range, scores the risks and estimates the carbon.
2. **Document.** The data from the plots you upload is fetched into the project's documentation automatically. Answer the eligibility questions once, and Tidewise drafts the Project Description, non-permanence risk report, stakeholder engagement plan, listing request, auditor request for proposal, rights letter, monitoring report and Article 6 request. Each draft follows the official Verra template it names (the PD uses VCS template v5.0A). What Tidewise cannot know is marked [To complete].
3. **Workflow.** Every stage of a carbon project, from feasibility to retired credits, is on one board: 12 stages and 34 steps, each with what it involves, the documents required, who it goes to (auditor, registry, regulator, community and others you add), typical time, Verra's fees and the source. Statuses fill in from the project's own data.

Mangrove restoration is ready today, because blue carbon is our strength and Abu Dhabi's priority. Nine other project types common to UAE developers are in development and shown greyed out: grid solar and wind, renewable energy certificates (I-REC), energy efficiency and district cooling, landfill gas, clean cooking, carbon capture and mineralisation, enhanced rock weathering, biochar and sustainable aviation fuel. Each already lists its methodologies, real projects, intake questions and deal-breakers ([research](../../docs/research/uae-project-types.md)).

Each project opens on three tabs in that order of work, **Derisk, Workflow, Documents**, and every document has its own screen laid out like the eligibility questionnaire, where each gap is a field to fill in and review. Documents are meant to be shared: a review mode where auditors, regulators and partners comment and suggest without editing directly, like Google Docs' suggestion mode, is planned ([collaboration](../../docs/collaboration.md)).

The interface is available in English and Arabic (right to left). Registry documents stay in English, because Verra and Gold Standard take submissions only in English.

Tatweer Hackathon Edition 2, Environment track, Al Dhafra.

| | Status on 15 Dec 2026 |
|---|---|
| Working build | Yes: satellite check, reports, carbon paperwork draft and offline field walk |
| Tested with real people | Yes, four people on 15 Dec. Three used the app themselves, and two had no prior connection to us. [What we learned](../../proof/feedback-and-learnings.md) |
| Accuracy against past plantings | Early signs only. Of eight real past plantings, five could be run and three got a result. Two of those have a reported outcome. **We estimated every outline, so we need real plot data to test this properly** ([details](../../proof/README.md#early-backcasts)) |
| Demo video | Recorded, not in this repository yet |

## 1. The problem

Mangroves are often planted where the tide is wrong for them, and the mistake only shows once the saplings die.

### The example behind Tidewise: Mubarraz Island, Al Dhafra

Over about 30 years, more than **500,000** grey mangrove seedlings were planted along a causeway at Mubarraz Island. On average, about **26%** survived to become healthy saplings or trees. The best results came from channels dug to give the right tidal flooding ([Erftemeijer et al., 2020](https://doi.org/10.1071/MF19289)).

A later trial there moved 300 mangroves into a new tidal channel. After a year, 31% were alive, and **more survived in the shallow plots than in the deeper ones**. Tree height and extra fresh water made no significant difference ([Erftemeijer et al., 2021](https://doi.org/10.1071/MF20381)).

Same island, same species: how long the ground stayed under water changed the result. Tidewise checks that before planting.

### It happens elsewhere too

| Place | What was planted | What happened | Was flooding or ground level a cause? |
|---|---|---|---|
| Sri Lanka, 23 project sites | 1,000 to 1,200 ha | About 200 to 220 ha succeeded. **9 sites had no surviving plants** | Partly. The authors point to planting at the wrong ground level, and also to grazing and poor aftercare ([Kodikara et al., 2017](https://doi.org/10.1111/rec.12492)) |
| Philippines, several studies | *Rhizophora* on mudflats, sandflats and seagrass | High death rates, and stunted growth in the survivors | Yes. These were places mangroves do not naturally grow, often too low on the shore (Samson and Rollon, 2008, *Ambio* 37(4)) |
| Fujairah, UAE | Seedlings planted in 2018 | 28% alive two years later | Partly. Shallow soil and limited tidal flooding held back growth ([The National, 2026](https://www.thenationalnews.com/news/uae/2026/03/20/from-sea-turtles-to-praying-mantises-fujairahs-planted-mangroves-are-a-hotbed-of-marine-life)) |
| Charkop, Mumbai, India | About 84,000 saplings on 19 ha | Reported as all dead | Unclear. Channels were dug to bring in the tide, but it still failed. A resident blamed hard soil ([Free Press Journal, 2019](https://www.freepressjournal.in/mumbai/mumbai-massive-loss-in-mangrove-saplings-in-last-4-years)) |
| Pakhiralay, Sundarbans, India | About 200,000 seedlings (estimate) | Residents think 30,000 at most are left | No. Erosion and grazing were blamed, which Tidewise does not predict ([Mongabay India, 2022](https://india.mongabay.com/2022/09/the-reality-of-saving-young-mangroves-in-the-sundarbans/)) |

The last two are here on purpose: the right flooding is necessary, but it is not enough.

**What we protect:** Al Dhafra's coast and the habitat mangroves provide.
**What threatens it:** planting on ground that floods too much or too little, which wastes saplings, money and years.

Full evidence, with how each source was checked: [docs/literature-review.md](../../docs/literature-review.md).

## 2. Who it is for

| User | The decision they face |
|---|---|
| Coastal developers who must plant mangroves as compensation | Which plot to commit to |
| Planting contractors | Whether a given plot is worth planting, and what to change first |
| Blue carbon project proponents | Whether a site is worth the cost of a full feasibility study |

These are our intended users. We have not yet confirmed the need with any of them.

## 3. The solution

1. **Choose a species, then draw or upload a plot** (KML or GeoJSON) and give a planting date.
2. **Tidewise measures flooding.** It counts how often the plot was under water across up to 60 clear Sentinel-2 passes from the two years before planting.
3. **It compares the plot with natural mangroves within about 3 km**, or up to 10 km if there are too few. It reads the open ground around each stand because leaves hide the water. If the stands cannot be used, it compares the plot with the tide and the species' published flooding range.
4. **It gives a verdict**: too wet, too dry, in range, or no verdict when the comparison cannot be trusted. It also looks for the nearest better-matching ground within 1.5 km.
5. **It supports the next step:** a risk score, a printable report, an offline checklist for walking the site, and a first draft of carbon project paperwork.

A past planting can be checked using only images from before its planting date. That lets an expert who knows the outcome judge whether the tool would have been right.

## 4. Impact and testable claims

| Claim | How to test it | Evidence so far |
|---|---|---|
| A plot can be screened in minutes, without a site visit | Time a new plot | Early saved runs mostly took about 1 to 5 minutes |
| The verdict matches what happened at past plantings | Run past plantings, then ask someone who knows each site | Two results to compare so far, both at the lower edge of the range with partial survival reported. We knew one outcome when we adjusted the method, so at most one is a fair comparison. **Too few to support the claim yet** |
| Practitioners would use it to choose a site | Give them a real task and record what they do | Four sessions. Two testers called it usable or useful, but none is an intended user or used it for a real decision. **Not supported yet** |

If verdicts do not match known outcomes better than chance, the core idea is wrong, and we will report that here.

## 5. Feasibility and deployment

- **Data cost:** none. Sentinel-2 and ESA WorldCover are open, and Microsoft Planetary Computer serves them without an account.
- **Running it:** one small web app. It runs on a laptop or in a single hosted container.
- **Fieldwork:** Tidewise narrows down where to survey. It does not replace a tide gauge, a level survey or a soil test.

**Main obstacles**
- The verdict needs expert and field checking before anyone should rely on it.
- It works best with at least three natural stands nearby. Without them it relies on the tide, and gives no verdict if that is unclear too.
- Planting that a law or permit requires generally cannot earn carbon credits. Tidewise leaves plots marked as permit planting out of the carbon estimate.

### What would move this forward most: real plot data

Exact boundaries of past plantings are rarely published. We had to estimate ours from written descriptions, and moving an outline by a few metres can change a result.

Tidewise already runs on any plot boundary. **If you hold records of past plantings, we need three things for each:** the plot boundary, the planting date and a survival count. Failed plantings are as useful as successful ones, and plots in Abu Dhabi would help most.

We would fix the method first, run it on those plots without looking at the outcomes, and publish how often it was right, misses included.

## 6. Scalability

The satellite data covers most of the world's coasts, and the comparison uses local mangroves, so a new region needs no new model. Accuracy still has to be checked in each region. Each plot is limited to 500 ha, so larger areas must be split up.

## 7. Evidence and limits

**Evidence**
- [Carbon project types in the UAE](../../docs/research/uae-project-types.md): what is registered, and the methods and questions for each type
- [Carbon project lifecycle](../../docs/research/project-lifecycle.md): every stage from feasibility to retirement, with documents, people and fees
- [Templates and real projects](../../docs/research/document-templates.md): the official template structures and the real projects the drafts draw on
- [Literature review](../../docs/literature-review.md): why plantings fail and what satellites can measure
- [Past planting sites](../../docs/backcast-sites.md): 20 candidates for checking the tool, with reported outcomes
- [Carbon methodology review](../../docs/methodology-requirements.md): Verra and Gold Standard requirements
- [Proof log](../../proof/README.md): user tests and early results, including a wrong verdict

**Limits**
- Satellites pass at about the same time of day, so they see only part of the tidal range.
- Dense canopy, or land beside the natural stands, can hide the flooding. Natural stands could not be used at any of the three Sundarbans plots. One got a result from the tide instead, and two got no verdict.
- Pixels are 20 m wide. Very small plots cannot be judged reliably.
- Natural stands sometimes span a very wide flooding range, which makes the comparison weak.
- Flooding is one cause of failure. Salt, soil, waves, barnacles and grazing need a site visit.
- The risk score is a screening aid, not a survival probability. Its weights are our own draft.
- Carbon figures are rough estimates before leakage, methane, uncertainty and buffer deductions. They are not a promise of credits.
- Tree carbon comes from a local growth curve scaled from Mubarraz Island plantings, not the CDM AR-Tool14 calculation VM0033 requires. AR-Tool14 needs permanent field plots, so it has to be done at validation.
- Soil carbon uses VM0033's default rate, which requires deducting carbon washed in from elsewhere (allochthonous). VM0033 gives no default share for this. Until the user enters one from soil cores or published values, nothing is deducted and the estimate says so. Crown cover, which switches the soil default on, is modelled. Where a plot has been assessed, the estimate shows the measured satellite green cover next to it.
- The flooding analysis looks back 2 years. A separate 10-year Landsat check of green vegetation before planting backs up the "no native vegetation cleared" answer. It cannot see seagrass, algal mats or saltmarsh, and assessments run before this check was added do not have it.
- Natural risk follows the structure of Verra's Non-Permanence Risk Tool v4.2. Hazard scores, the climate factor and the sea-level significance still come from the user and Verra's own calculator. The regional sea-level projection (IPCC AR6, SSP5-8.5) can be fetched free, but the terrain model needed to map area lost at year 100 is not built in.
- Strata are proposed per plot, by flooding band × cover before planting. A plot that spans several bands is not split, and the strata must be checked on the ground.
- Control plots for the VM0033 v3.0 draft are compared on green cover and flooding only. v3.0 is not final.
- Document drafts are starting points for a carbon consultant and an auditor, not submissions. Fees and rules were checked on 19 Dec 2026 and change; each workflow step links its source.
- The Arabic translation was written with AI help and needs review by a native speaker.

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
| `app/` | The app. The satellite method is in `app/assess.py`; project types in `app/project_types.py`, the workflow in `app/workflow.py`, document drafts in `app/documents.py` |
| `docs/` | Research and design notes ([index](../../docs/README.md)) |
| `proof/` | User tests and results ([index](../../proof/README.md)) |
| `data/` | Saved results and source data ([index](../../data/README.md)) |
| `worker/` | Hosting and sign-in |
| `scripts/` | Early data experiments behind the method |

**Hosting.** It runs in one Cloudflare Container behind a Worker (`worker/index.js`, `wrangler.jsonc`). The container sleeps after 10 idle minutes and loses its disk, so the Worker's Durable Object keeps the lasting copy of all projects and assessments. The whole site sits behind one shared password (`worker/auth.js`).

**Analytics.** The hosted site sends usage and screen replays to PostHog (`app/static/analytics.js`). Local runs send nothing. Replays hide form inputs; add `class="ph-no-capture"` to anything else that should stay out of them.

**Deploying.** A push to `main` runs the checks and deploys (`.github/workflows/ci.yml`). It needs the secrets `CLOUDFLARE_API_TOKEN` (Workers Scripts: Edit, Containers: Edit) and `CLOUDFLARE_ACCOUNT_ID`. To change the site password, run `npx wrangler secret put SITE_PASSWORD`; this signs everyone out. For `npx wrangler dev`, put `SITE_PASSWORD=...` in `.dev.vars`.

**Tools used.** Python, NumPy, SciPy, Rasterio, Pillow, Microsoft Planetary Computer, Cloudflare Workers and Containers, and Claude Code for coding and research help.

**Data credits.** Contains modified Copernicus Sentinel data. Mangrove locations from ESA WorldCover 2021 (CC BY 4.0). Landsat imagery courtesy of the U.S. Geological Survey. Sea-level projections from IPCC AR6 (Fox-Kemper et al. 2021; Garner et al. 2021), via NASA's Sea Level Projection Tool. Tides from [Open-Meteo](https://open-meteo.com/) (CC BY 4.0; its free service is for non-commercial use, so a paying product would need a paid plan; see [before we charge customers](../../docs/before-paying-customers.md)).
