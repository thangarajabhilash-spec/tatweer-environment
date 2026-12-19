# Tidewise

**Carbon offset projects, from first site check to issued credits, with every step connected. It starts with mangroves.**

Developing a carbon or restoration project takes three kinds of work that are usually done apart: checking the site, writing the registry documents, and steering the project through a long procedure. Tidewise does all three in one place, **connected so that each step borrows the auditability of the others**:

1. **Derisk.** Check the site before money is spent. For mangroves, Tidewise compares a plot's tidal flooding with nearby natural mangroves using free satellite images, checks ten years of vegetation history, scores the risks and estimates the carbon. Every result keeps its data source and date.
2. **Document.** Those results flow straight into the registry documents. Answer the eligibility questions once, and Tidewise drafts the Project Description, non-permanence risk report, stakeholder engagement plan, listing request, auditor request for proposal, rights letter, monitoring report and Article 6 request, each on the official Verra template it names. Figures carry their source; what Tidewise cannot know is marked [To complete].
3. **Workflow.** Every stage from feasibility to retired credits is on one board: 12 stages and 34 steps, each with what it involves, the documents it needs, who it goes to, typical time, Verra's fees and the source. Steps link to the screen where they are done, and site walks recorded along the way feed the monitoring report.

**Why connect them.** An auditor's job is to check that a project's documents agree with each other and with the evidence. When the site data, the documents and the procedure share one record, a number in the Project Description can be traced to the satellite run or site walk behind it, the same field reads the same in every document, and a change in the data flags the wording that relied on it. We expect that to mean fewer auditor findings and faster validation and approval. **That is a hypothesis we have not yet tested** (see [section 4](#4-impact-and-testable-claims)).

**Why it matters for who can take part.** Our testers kept telling us the barrier is knowledge, not money: which documents, in what order, to whom, citing what. Tidewise carries that knowledge, so a developer, NGO or company without a carbon consultant on staff can get a project to a reviewable first draft and know the next step.

Mangrove restoration is ready today, because blue carbon is Abu Dhabi's priority and the hardest part to derisk. Nine other project types common to UAE developers are researched and shown greyed out: grid solar and wind, renewable energy certificates (I-REC), energy efficiency and district cooling, landfill gas, clean cooking, carbon capture and mineralisation, enhanced rock weathering, biochar and sustainable aviation fuel ([research](docs/research/uae-project-types.md)).

The interface is in English and Arabic (right to left). Registry documents stay in English, because Verra and Gold Standard take submissions only in English.

Tatweer Hackathon Edition 2, Environment track, Al Dhafra.

**For the judges.** What works, how it works, what is new and which data is real: [JUDGES.md](JUDGES.md).

| Criterion | Where the proof is |
|---|---|
| Working MVP (30) | Live site (password in our submission form), [10-minute check](JUDGES.md#check-it-in-10-minutes), [demo video](https://tidewise.kri-canvas.workers.dev/demo) |
| Problem and fit (20) | [Why Al Dhafra](#why-al-dhafra), [the problem](#1-the-problem), [who it is for](#2-who-it-is-for) |
| Evidence from real users (20) | [Five user tests](proof/README.md), [what we learned](proof/feedback-and-learnings.md), [what changed because of them](docs/history/README.md) |
| Novelty (15) | [What is new, and where to see it](JUDGES.md#novelty-what-is-new-and-where-to-see-it) |
| Feasibility and impact (15) | [Feasibility](#5-feasibility-and-deployment), [time to a first draft](#4-impact-and-testable-claims) |
| Partnership bonus | None yet |

**How we got here.** Tidewise began on 14 Dec as a mangrove site check, was tested with four people for Milestone 3, and became a connected carbon project tool on 19 Dec after testers told us the barrier was procedure, not the map. The earlier versions, and what changed each time, are kept in [docs/history](docs/history/README.md).

| | Status on 19 Dec 2026 |
|---|---|
| Working build | Yes, live and hosted: site check, carbon estimate, eight document drafts, workflow board, offline field app for site walks, English and Arabic |
| Tested with real people | Five people, 15 to 18 Dec. Four used the app themselves; three had no prior connection to us. Their feedback changed what Tidewise is ([what we learned](proof/feedback-and-learnings.md)) |
| Accuracy of the site check against past plantings | Early signs only. Of eight real past plantings, five could be run and three got a result. **We estimated every outline, so we need real plot data to test this properly** ([details](proof/README.md#early-backcasts)) |
| Faster validation | Not tested. It needs a project taken through a real validation |
| Demo video | [2 min 17 s, captions on screen, original background music](https://tidewise.kri-canvas.workers.dev/demo), recorded from this version on 19 Dec |

## 1. The problem

**Carbon projects fail or stall on knowledge, paperwork and bad sites, and each of those is handled by a different person, in a different file.**

### Why Al Dhafra

Al Dhafra's coast is where much of Abu Dhabi's mangrove planting happens: Mubarraz Island's causeway plantings since about 1990, the Environment Agency – Abu Dhabi's drone seeding at Mirfa lagoon from 2020, about a million seeds dropped around Al Mirfa in January 2023, and Ghars Al Emarat's 850,000 mangroves across Marawah, Al Mirfa and Jubail Island by 2024 ([sources for each](docs/backcast-sites.md)). Of these, only Mubarraz and the first Mirfa phase have a published survival figure, 26% and up to 48% (self-reported). The planting is real and growing; the evidence that it works, and the paperwork that would let it earn carbon finance, mostly do not exist yet. That is the gap Tidewise works in, and why mangroves are its first project type.

### The procedure is long, and the knowledge is held by few

A Verra project passes through more than a dozen stages before its credits are sold: registry account, stakeholder consultation, Project Description, non-permanence risk report, pipeline listing, public comment, validation with a mandatory site visit, registration, monitoring, verification and issuance ([our map of the lifecycle](docs/research/project-lifecycle.md)). Each stage has its own documents, fees and counterpart. Validation includes a mandatory site visit and a list of findings to answer, and Verra's registration review then allows up to three rounds of 90 days each.

The people we tested with described the same gap from three sides. A social worker called the sector "kind of opaque". A development-sector worker said most NGOs and people on the ground "don't know all of this". An EY climate change and sustainability consultant who has worked in the UAE said Gulf clients "have the money, but they don't have the actual tech or skill", and want someone to do it for them ([feedback](proof/feedback-and-learnings.md)).

### The documents must agree, and today they are written apart

The Project Description, the risk report, the monitoring reports and the evidence behind them are written at different times, often by different consultants, in Word and spreadsheets. An auditor checks that they agree. Every mismatch is a finding to answer, and every round of answers costs months.

### Bad sites are found out too late

The project rests on the site. Mangroves are often planted where the tide is wrong for them, and the mistake only shows once the saplings die.

At Mubarraz Island in Al Dhafra, more than **500,000** grey mangrove seedlings were planted over about 30 years. About **26%** survived; the best results came from channels dug to give the right tidal flooding ([Erftemeijer et al., 2020](https://doi.org/10.1071/MF19289)). A later trial there moved 300 mangroves into a new tidal channel: after a year 31% were alive, and **trees flooded about six hours a day survived half as well as those flooded about three: 19% against 41%** ([Erftemeijer et al., 2021](https://doi.org/10.1071/MF20381)).

**What Tidewise would have shown.** Mirfa lagoon, also in Al Dhafra, was drone-seeded by the Environment Agency – Abu Dhabi in 2020, with "up to 48%" success reported. Run with only the images from before the seeding, Tidewise puts the plot about 4 cm below mean sea level and under water about 57% of the time, past the 33 to 56% measured at natural Abu Dhabi mangroves, and flags it at the wet edge with "survey the height, consider raising the bed". We estimated the outline and the survival figure is self-reported, so this is one example, not a validation ([backcasts](proof/README.md#early-backcasts)). It is in the example project, and in the demo video.

| Place | What was planted | What happened | Was flooding or ground level a cause? |
|---|---|---|---|
| Sri Lanka, 23 project sites | 1,000 to 1,200 ha | About 200 to 220 ha succeeded. **9 sites had no surviving plants** | Partly, with grazing and poor aftercare ([Kodikara et al., 2017](https://doi.org/10.1111/rec.12492)) |
| Philippines, several studies | *Rhizophora* on mudflats, sandflats and seagrass | High death rates, and stunted survivors | Yes, often planted too low on the shore (Samson and Rollon, 2008, *Ambio* 37(4)) |
| Fujairah, UAE | Seedlings planted in 2018 | 28% alive two years later | Partly: shallow soil and limited tidal flooding ([The National, 2026](https://www.thenationalnews.com/news/uae/2026/03/20/from-sea-turtles-to-praying-mantises-fujairahs-planted-mangroves-are-a-hotbed-of-marine-life)) |
| Charkop, Mumbai, India | About 84,000 saplings on 19 ha | Reported as all dead | Unclear ([Free Press Journal, 2019](https://www.freepressjournal.in/mumbai/mumbai-massive-loss-in-mangrove-saplings-in-last-4-years)) |
| Pakhiralay, Sundarbans, India | About 200,000 seedlings (estimate) | Residents think 30,000 at most are left | No: erosion and grazing ([Mongabay India, 2022](https://india.mongabay.com/2022/09/the-reality-of-saving-young-mangroves-in-the-sundarbans/)) |

A carbon project on a failing site loses its credits, and the buffer pool pays for it. Derisking the site is the first document an auditor should be able to trust. Full evidence: [docs/literature-review.md](docs/literature-review.md).

## 2. Who it is for

| | Who | Their situation | What Tidewise gives them |
|---|---|---|---|
| **1** | **Carbon offset project developers**, including Gulf companies and NGOs new to carbon | Budget and intent, but the procedure, documents and evidence live across spreadsheets, Word files and calls. Once registered, the project faces a verification audit at every monitoring period, for decades | Everything needed to register and track a project in one place: site check, drafts on the registry's templates, the workflow to issued credits, ongoing site data from field walks, and a project record ready for each audit |
| **2** | **Carbon project consultants** | Paid per project, and their turnaround is spent gathering data from clients and cross-checking documents | Faster first drafts from the client's own data, documents that agree with each other, and one view of where each client's registration stands |
| **3** | *Later:* **environmental, health and safety (EHS) and restoration projects** that need no credits, such as compensation planting required by a permit | Must show a regulator or their own board that planting is done and surviving | The same site checks, site data, workflow and record. Tidewise already reports stored carbon for projects not seeking credits |

**Evidence for each:** an Assistant Manager in EY's climate change and sustainability practice, which does carbon offset work for Middle East clients, tested it as a consultant would (group 2), and described the Gulf developers they advise (group 1). Two testers who work with Andaman NGOs spoke for NGOs reaching carbon finance (group 1). None has taken a project through validation themselves, so the need is indicated, not confirmed. Group 3 is a direction, not yet tested.

## 3. The solution

A project opens on three tabs, in the order of the work: **Derisk, Workflow, Documents**.

1. **Create a project** and choose its type (mangrove restoration today). Draw or upload plots (KML or GeoJSON).
2. **Derisk.** For each plot, Tidewise measures how often it floods across up to 60 clear Sentinel-2 passes, compares that with natural mangroves nearby, and says whether it is too wet, too dry or in range. It checks ten years of Landsat history for cleared vegetation, scores the risks, proposes strata, and estimates carbon with the deductions VM0033 requires stated. Site walks, on a phone that works offline, record the project's own measurements over time.
3. **Workflow.** The registry procedure as a board. Each step says what it needs, who it goes to, the fee and the source, and links to where it is done in Tidewise. Record a step when it happens; add your own stages, steps and roles.
4. **Documents.** Each draft opens on its **Questions**, each asked once and shared across documents, with a **Document** view of the official template: figures from the site check fill in, fields shared between documents carry across with a link to where they were first entered, and every gap and every piece of suggested wording can be edited. Tables take extra rows, and maps and photos attach from site data or upload. Preview, print or download.
5. **Project record.** Saved versions of every draft and the proof behind them (permits, rights agreements, consultation minutes, lab results, survey files) in one place for the auditor. Each record is dated, linked to the document it supports and fingerprinted with SHA-256; records can be withdrawn with a reason but never deleted. Proof attaches to the exact field or question it backs (a PD can need hundreds), and a field shared between documents keeps its proof in each.
6. **Ready for CCP-labelled credits.** The ICVCM's Core Carbon Principles label is decided for the program and methodology; the project supplies the attributes. A CCP section of the questionnaire asks for up to three SDG goals, each with a measured indicator and value (area restored and removals fill in from the project's own data), and they become the PD's SDG table. The host country and its Article 6 authorising body are found from the plots' location (MOCCAE for the UAE), and the letter of authorisation request is addressed to them automatically.

**How the steps lean on each other**

| From | To | What is carried, and why an auditor cares |
|---|---|---|
| Site check | Project Description | Flooding verdict, strata, vegetation history, site map and carbon estimate, each with its data source and date |
| Site check | Risk report | Natural risk factors and the sea-level projection |
| Site walks | Monitoring report | Every measurement, dated and tied to its plot |
| One document | Another | The same project ID, proponent, dates and landholder everywhere, with a link back to the source document |
| Changed data | Edited wording | Wording written against old numbers is flagged as out of date |
| Workflow | Documents and people | Each step names the document it needs and who receives it |
| Documents | Project record | A version is saved whenever a draft is marked reviewed, next to the proof files it rests on |

## 4. Impact and testable claims

| Claim | How to test it | Evidence so far |
|---|---|---|
| **Faster to a first draft:** the site data, shared fields and questionnaire fill much of the Project Description; what is left is the facts only the developer holds | Time developers drafting a PD with and without Tidewise | Not yet timed with a user. Of the PD's 44 gaps, the questionnaire and site data fill 23; the other 21 are facts such as the organisation, permits, agreements and consultation outcomes |
| **Traceable:** every figure in a Tidewise draft points to where it came from (a satellite run, an answer, a site walk) or is marked [To complete] | Open any draft, pick any figure, find its source | Built and checkable in the app today. Not yet reviewed by an auditor |
| **Consistent:** a field shared by several documents reads the same in all of them, and data changes flag stale wording | Change the project ID or a plot, reopen the other documents | Built and checkable today |
| **Lowers the knowledge barrier:** someone with no carbon background can go from a new project to a full set of draft documents and name the next registry step | Give the task to people without carbon experience and time them | Not yet timed. Three of five testers named procedural knowledge, not money, as the barrier |
| **Faster validation:** connected, traceable documents draw fewer auditor findings and fewer review rounds | Take projects through validation with and without Tidewise and count findings (CARs and CLs) and review rounds | **Not tested.** This is our central hypothesis and the claim we most want to be proven wrong on quickly |
| **Site check:** the flooding verdict matches what happened at past plantings | Run past plantings blind, then compare with known outcomes | Two comparable results so far, both at the lower edge with partial survival. **Too few to support the claim** |

If auditors do not find connected drafts any easier to check, the core of the pitch is wrong, and we will say so here.

## 5. Feasibility and deployment

- **Data cost: none.** Sentinel-2, Landsat, ESA WorldCover and the IPCC sea-level projections are open, served free without an account.
- **Running it:** one small web app. It runs on a laptop, or hosted in a single Cloudflare container with the data kept in a Durable Object.
- **Who runs it:** the project developer, or a consultant working for several developers. Registry rules change, so each workflow step names its source and the date we checked it; keeping those current is the main upkeep.
- **What it does not replace:** the auditor, the site visit, soil cores, permanent field plots and a carbon consultant's sign-off. Drafts are starting points.

**Main obstacles**
- Registries change their rules and templates; VM0033 v3.0 is in consultation now.
- Tree carbon uses a local growth curve, not the AR-Tool14 calculation VM0033 requires at validation.
- The site check needs expert and field checking before anyone relies on it.
- Planting required by a law or permit generally cannot earn credits. Tidewise leaves such plots out of the credit estimate and counts them as stored carbon instead.

### What would move this forward most

- **A project developer or auditor to try it on a real project**, and tell us which findings it would have avoided.
- **Real plot data for past plantings:** the boundary, the planting date and a survival count, failures included. We would fix the method, run it blind, and publish how often it was right.

## 6. Scalability

- **More project types.** The three steps are the same for every type; only the site check and the templates change. Nine UAE-relevant types are already researched with their methodologies, intake questions and deal-breakers.
- **More registries and countries.** Stages, steps and roles are data, and users can change them. Gold Standard and the Global Carbon Council (Qatar) are mapped in our research.
- **More places.** The satellite data covers most of the world's coasts, and the site check compares each plot with local mangroves, so a new region needs no new model. Accuracy still has to be checked in each region.
- **More people on one project.** Documents are meant to be shared: a review mode where auditors, regulators and partners comment without editing, like Google Docs' suggestion mode, is designed ([collaboration](docs/collaboration.md)).

### The market

| Figure | Value | Source |
|---|---|---|
| Voluntary carbon market, 2024 | USD 535 million, of which forestry and land use USD 342.5 million | [Ecosystem Marketplace, State of the Voluntary Carbon Market 2025](https://www.ecosystemmarketplace.com/publications/2025-state-of-the-voluntary-carbon-market-sovcm/) |
| Projects on the Verra registry | 5,417 | Verra Registry public search, pulled 19 Dec 2026 |
| New Verra projects a year | About 400 (2020 to 2026 average, by submission date), about 180 of them land use | Same pull |
| Developers with more than one Verra project | About 530, holding 2,354 projects (names matched roughly) | Same pull |
| UAE mangrove target | 100 million mangroves planted by 2030 | [UAE pledge at COP26, in its updated NDC](https://www.thenationalnews.com/uae/environment/2021/11/09/cop26-uae-pledges-to-plant-100-million-mangroves-by-2030) |

These size the work, not our revenue: every new project repeats the site check, the documents and the procedure. We start with developers who already run several projects, and with companies starting restoration projects.

## 7. Evidence and limits

**Evidence**
- [Carbon project types in the UAE](docs/research/uae-project-types.md): what is registered, and the methods and questions for each type
- [Carbon project lifecycle](docs/research/project-lifecycle.md): every stage from feasibility to retirement, with documents, people and fees
- [Templates and real projects](docs/research/document-templates.md): the official template structures and the real projects the drafts draw on
- [Literature review](docs/literature-review.md): why plantings fail and what satellites can measure
- [Past planting sites](docs/backcast-sites.md): 20 candidates for checking the tool, with reported outcomes
- [Carbon methodology review](docs/methodology-requirements.md): Verra and Gold Standard requirements
- [Proof log](proof/README.md): user tests and early results, including a wrong verdict

**Limits**
- Satellites pass at about the same time of day, so they see only part of the tidal range.
- Dense canopy, or land beside the natural stands, can hide the flooding. Natural stands could not be used at any of the three Sundarbans plots. One got a result from the tide instead, and two got no verdict.
- Pixels are 20 m wide. Very small plots cannot be judged reliably.
- Natural stands sometimes span a very wide flooding range, which makes the comparison weak.
- Flooding is one cause of failure. Salt, soil, waves, barnacles and grazing need a site visit.
- The risk score is a screening aid, not a survival probability. Its weights are our own draft.
- Carbon figures are rough estimates before leakage, methane, uncertainty and buffer deductions. They are not a promise of credits.
- Tree carbon comes from a local growth curve scaled from Mubarraz Island plantings, not the CDM AR-Tool14 calculation VM0033 requires. AR-Tool14 needs permanent field plots, so it has to be done at validation.
- Soil carbon uses VM0033's default rate, which requires deducting carbon washed in from elsewhere (allochthonous). VM0033 gives no default share, so credit projects deduct a stated, conservative 50% estimate (based on Garcias-Bonet et al. 2019) until the user enters a value from soil cores or published studies. Projects not seeking credits see stored carbon without this deduction. Crown cover, which switches the soil default on, is modelled. Where a plot has been assessed, the estimate shows the measured satellite green cover next to it.
- The flooding analysis looks back 2 years. A separate 10-year Landsat check of green vegetation before planting backs up the "no native vegetation cleared" answer. It cannot see seagrass, algal mats or saltmarsh, and assessments run before this check was added do not have it.
- Natural risk follows the structure of Verra's Non-Permanence Risk Tool v4.2. Hazard scores, the climate factor and the sea-level significance still come from the user and Verra's own calculator. The regional sea-level projection (IPCC AR6, SSP5-8.5) can be fetched free, but the terrain model needed to map area lost at year 100 is not built in.
- Strata are proposed per plot, by flooding band × cover before planting. A plot that spans several bands is not split, and the strata must be checked on the ground.
- Control plots for the VM0033 v3.0 draft are compared on green cover and flooding only. v3.0 is not final.
- Document drafts are starting points for a carbon consultant and an auditor, not submissions. Fees and rules were checked on 19 Dec 2026 and change; each workflow step links its source.
- The Arabic translation was written with AI help and needs review by a native speaker.

**Hard questions**

*Why not just hire a carbon consultant?* Many will, and Tidewise is meant to make that work faster and cheaper, not to replace it. For developers who cannot yet justify one, it gets them to a reviewable first draft and tells them what comes next.

*Will a registry accept these documents?* Not as they are. They follow Verra's templates and say where every figure came from, but a person must complete the gaps, an auditor must validate them, and some calculations (AR-Tool14, soil cores) need field data Tidewise does not have.

*Doesn't connecting everything just spread one error everywhere?* It can. That is why every figure points to its source and edited wording is flagged when the data under it changes, so an error is found once and fixed once.

*Why not just ask an expert about the site?* You should. Tidewise helps decide which plots deserve an expert's time, and gives them two years of flooding history to start from.

*What if it is wrong?* A wrong verdict could send planting to a worse place, so we treat it as a prompt for a site check, never as approval to plant.

*What is new here?* Each piece exists somewhere: satellite flooding maps, document templates, project trackers. We found no tool that connects a site check to the registry documents and the procedure, so each can be traced to the others, and no open tool that turns satellite flooding into a mangrove site decision in the Gulf. That describes our search, not proof that none exists.

## 8. Run it and check it

You need Python 3 and an internet connection. We run it on Python 3.14.

```
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
.venv/bin/python app/server.py
```

Open http://localhost:8790 (the first start can take up to 30 seconds). The Abu Dhabi example project is ready, with its site checks done. Or create a project, draw a plot on a tidal flat, add a planting date and run the assessment. Data is kept in `data/app.db`.

| Folder | What is in it |
|---|---|
| `app/` | The app. The satellite method is in `app/assess.py`; project types in `app/project_types.py`, the workflow in `app/workflow.py`, document drafts in `app/documents.py` |
| `docs/` | Research and design notes ([index](docs/README.md)) |
| `proof/` | User tests and results ([index](proof/README.md)) |
| `data/` | Saved results and source data ([index](data/README.md)) |
| `worker/` | Hosting and sign-in |
| `scripts/` | Early data experiments behind the method |

**Hosting.** It runs in one Cloudflare Container behind a Worker (`worker/index.js`, `wrangler.jsonc`). The app's files are served from Cloudflare's nearest location; the container sleeps after 10 idle minutes and loses its disk, so the Worker's Durable Object keeps the lasting copy of all projects and assessments. The whole site sits behind one shared password (`worker/auth.js`).

**Analytics.** The hosted site sends usage and screen replays to PostHog (`app/static/analytics.js`). Local runs send nothing. Replays hide form inputs; add `class="ph-no-capture"` to anything else that should stay out of them.

**Deploying.** A push to `main` runs the checks and deploys (`.github/workflows/ci.yml`). It needs the secrets `CLOUDFLARE_API_TOKEN` (Workers Scripts: Edit, Containers: Edit) and `CLOUDFLARE_ACCOUNT_ID`. To change the site password, run `npx wrangler secret put SITE_PASSWORD`; this signs everyone out. For `npx wrangler dev`, put `SITE_PASSWORD=...` in `.dev.vars`.

**Tools used.** Python, NumPy, SciPy, Rasterio, Pillow, Microsoft Planetary Computer, Cloudflare Workers and Containers, and Claude Code for coding and research help.

**Data credits.** Contains modified Copernicus Sentinel data. Mangrove locations from ESA WorldCover 2021 (CC BY 4.0). Landsat imagery courtesy of the U.S. Geological Survey. Sea-level projections from IPCC AR6 (Fox-Kemper et al. 2021; Garner et al. 2021), via NASA's Sea Level Projection Tool. Tides from [Open-Meteo](https://open-meteo.com/) (CC BY 4.0; its free service is for non-commercial use, so a paying product would need a paid plan; see [before we charge customers](docs/before-paying-customers.md)).
