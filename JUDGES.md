# For the judges: Tidewise working MVP

Everything needed to check Tidewise in one place: what works, how it works, what is new, and which data is real. The pitch and the evidence behind it are in the [README](README.md).

## Try it now

| | |
|---|---|
| **Live app** | **https://tidewise.kri-canvas.workers.dev**. The password is in our submission form. Nothing to install |
| **Demo video** | **https://tidewise.kri-canvas.workers.dev/demo**, 2 min 17 s, plays in the browser, no password |

Open the **Abu Dhabi** example project: its site checks are done and it is set up as a credit project, so every tab has real results. The [10-minute check](#check-it-in-10-minutes) below works on the live app; running it on your own machine is optional.

| Criterion | Where to look |
|---|---|
| Working MVP (30) | [The live app and video](#try-it-now), [check it in 10 minutes](#check-it-in-10-minutes), [how it works](#how-it-works) |
| Problem and fit (20) | [README §1 to §2](README.md#1-the-problem): mangrove planting failures at Mubarraz Island, Al Dhafra, and the knowledge barrier in carbon project procedure |
| Evidence from real users (20) | [Five user tests and what each changed](proof/README.md), [what we learned](proof/feedback-and-learnings.md), [how the product changed because of them](docs/history/README.md) |
| Novelty (15) | [What is new, and where to see it](#novelty-what-is-new-and-where-to-see-it) |
| Feasibility and impact (15) | [README §5 to §6](README.md#5-feasibility-and-deployment): free data, one small app, who runs it, who benefits |
| Partnership bonus | **None yet.** We have no agreement with an Al Dhafra entity, and claim no bonus |

## See it working

Screens from our Abu Dhabi project on 19 Dec 2026. The [demo video](https://tidewise.kri-canvas.workers.dev/demo) (2 min 17 s, captions on screen, background music) walks through the same screens end to end.

**Derisk:** each plot's flooding against nearby natural mangroves, its risk and the next step, a button on to the workflow once a site is checked, then site data from walks. Each plot page can rerun its assessment with fresh satellite images.
![Derisk tab](docs/screenshots/derisk.jpg)

**Workflow:** every registry stage and step, with what it needs, who it goes to and where Tidewise does it.
![Workflow tab](docs/screenshots/workflow.jpg)

**A document:** the Project Description on Verra's template. The strata and the sea-level projection come from the site check and IPCC data; orange fields are what a person must still fill, with a paperclip to attach proof to each; dotted text is suggested wording they can edit. This is the Document view; the same fields are also asked as Questions.
![Project Description screen](docs/screenshots/document-pd.jpg)

## Check it in 10 minutes

Use the [live app](https://tidewise.kri-canvas.workers.dev) and start at step 1. To run it on your own machine instead, you need Python 3 and an internet connection, no account or key:

```
git clone https://github.com/thangarajabhilash-spec/tatweer-environment && cd tatweer-environment
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
.venv/bin/python app/server.py
```

Then open http://localhost:8790 (the first start can take up to 30 seconds while it loads the example projects). On either, the **Abu Dhabi** example is ready to explore. Then:

1. **New project** → Mangrove restoration → name it, region Abu Dhabi.
2. **Open map**, draw a small plot on a tidal flat near Mirfa or Jubail, set a planting date, and **run the site check**. It fetches real satellite images live and takes about 1 to 5 minutes, showing progress.
3. **Derisk tab:** the flooding verdict against nearby natural mangroves, ten-year vegetation history, risks, and the carbon estimate with every deduction stated. Add a row of site data (for example salinity).
4. **Workflow tab:** 12 stages and 34 steps to issued credits. Open a step: what it needs, who it goes to, the fee, the source, and a link to where Tidewise does it. Try **Change stages and steps**.
5. **Documents tab:** answer the eligibility questionnaire, then open the **Project Description**. Flooding results, strata, the site map and the carbon figures are already in it, each with its source. It opens on **Questions** (each asked once, shared across documents); switch to **Document** to see it on the template. Fill the project ID, then open the **Letter of authorisation request (Article 6)**: the same ID appears there, marked as coming from the PD, and the letter is addressed to the UAE's climate ministry because the plots are in the UAE. Click the paperclip beside any question to attach a proof file. Click **Preview**, then **Save a version**. Scroll to **Project record** on the Documents tab: the version and the proof are there with their SHA-256 fingerprints.
6. **Field app** (`/field/`, works offline on a phone): walk a plot, record measurements; they appear on the plot and in the Monitoring Report.
7. Switch to **العربية** for the Arabic interface.

**Or use the hosted version:** https://tidewise.kri-canvas.workers.dev, with the password given in our submission form. It runs the same code and already holds our test projects (Abu Dhabi and the Sundarbans), so the site checks are done and you can go straight to the Derisk, Workflow and Documents tabs.

## How it works

```mermaid
flowchart LR
  subgraph OD["Open data, fetched live and free"]
    S2[Sentinel-2 images<br/>Planetary Computer]
    LS[Landsat, 10 years]
    WC[ESA WorldCover<br/>natural mangroves]
    TD[Open-Meteo tides]
    SL[IPCC AR6 sea level]
  end
  subgraph PE["People"]
    Q[Eligibility questionnaire]
    FW[Field app site walks<br/>offline]
    ED[Edits in documents]
  end
  P[(Project record<br/>plots, answers, site data,<br/>shared fields, board)]
  S2 & WC & TD --> A[Site check<br/>assess.py, tide.py]
  LS --> A
  A --> R[Risks and strata<br/>risks.py, carbon.py]
  SL --> R
  A --> P
  Q --> P
  FW --> P
  ED --> P
  R --> E[Carbon estimate<br/>carbon.py]
  P --> E
  P --> D[8 document drafts<br/>documents.py]
  E --> D
  R --> D
  P --> W[Workflow board<br/>workflow.py]
  D --> W
  W -- links to where each step is done --> P
```

Every arrow into the documents keeps its source: a figure from the site check names the satellite run and date; a field shared between documents names the document it was first entered in; wording a person edited is flagged if the data under it changes.

## Technical notes

| Part | File | What it does |
|---|---|---|
| Site check | `app/assess.py` | Counts how often a plot is under water across up to 60 clear Sentinel-2 passes from the two years before planting, and compares it with the open ground beside natural mangroves within 3 to 10 km (leaves hide the water, so it reads the edge). Also runs the ten-year Landsat vegetation history |
| Tide fallback | `app/tide.py` | When natural stands cannot be used, places the plot within the tidal range from rebuilt tide levels |
| Risks | `app/risks.py` | Turns the check and plot facts into risk statuses and a screening score |
| Carbon | `app/carbon.py` | The VM0033 questionnaire, red flags, the estimate (trees, soil, washed-in carbon deduction), Verra's natural risk score, strata and control plots |
| Documents | `app/documents.py` | Builds each draft on its Verra template. In the app, each value is a token: a gap to fill, a value from data, a value inherited from another document, editable suggested wording, an added table row or an image slot |
| Project record | `add_record` in `app/server.py`, `recordsSection` in `app/static/carbon.js` | Saved draft versions and proof files with date, linked document and SHA-256; withdrawn with a reason, never deleted |
| Workflow | `app/workflow.py` | The registry procedure as stages and steps, merged with the project's own stages, steps and order |
| Field app | `app/static/field/` | Offline web app for site walks; keeps walks on the phone until you submit them with a connection |
| Server and storage | `app/server.py`, `app/store.py` | Python standard-library HTTP server; SQLite holding JSON documents |
| Hosting | `worker/`, `wrangler.jsonc` | A Cloudflare Worker with sign-in, the app in one Cloudflare Container, data kept in a Durable Object, files served from the nearest edge |

No framework, no build step: Python with NumPy, SciPy, Rasterio and Pillow; plain JavaScript and CSS. Each push to `main` builds the container, starts it, checks the API, and deploys (`.github/workflows/ci.yml`).

## Novelty: what is new, and where to see it

1. **Connected steps, so each borrows the others' auditability.** Site check → documents → workflow share one record. Every figure in a draft points back to where it came from, shared fields read the same in every document, and edited wording is flagged when its data changes. *See it:* the Project Description and the Letter of Authorization in the app; the token system in `app/documents.py` (`TC`, `E`, `_shared`).
2. **The registry procedure carried for people without a consultant.** Every step says what it needs, who it goes to, its fee and its source, and links to the screen that does it. *See it:* the Workflow tab; `app/workflow.py` and `DO_IN_APP` in `app/static/carbon.js`.
3. **A site check against local natural mangroves, not a fixed threshold.** The plot's flooding is compared with the open ground around nearby natural stands, with a tide fallback. *See it:* any plot's Derisk results; `app/assess.py`.

**What already exists.** Registry portals hold submitted documents; ratings firms assess projects after the fact; monitoring firms (one tester named AiDash) watch sites by satellite; consultants write the documents by hand. Satellite flooding mapping is established science. We found no tool that drafts registry documents from a site check and ties them to the procedure, and no open tool that turns flooding into a mangrove site decision in the Gulf. That describes our search, not proof that none exists.

## What is real

| Part | Status |
|---|---|
| Satellite images (Sentinel-2, Landsat, WorldCover) | **Live.** Fetched from Microsoft Planetary Computer for each check |
| Tides and sea-level projection | **Live.** Open-Meteo and IPCC AR6 data, fetched on demand |
| Flooding verdicts, risks, strata, vegetation history | **Live**, computed from that data for whatever plot is drawn |
| Document drafts, project record, workflow board, field app, site data | **Live**, built from the project's own data as you use it |
| Plot outlines in our test projects (Jubail Island, Mirfa lagoon, Sundarbans) | **Sample.** We estimated them from published descriptions; real boundaries were not available |
| Past planting outcomes used in backcasts | **Reported** by planters or the press, not measured by us ([details](proof/README.md#early-backcasts)) |
| Carbon estimate | **Modelled.** Tree carbon from a growth curve fitted to Mubarraz Island plantings, soil from VM0033's default, washed-in carbon at a stated 50% estimate. Indicative, not verified |
| Fees, rules and procedure | **Researched**, checked on 19 Dec 2026, each step citing its source |
| Nine other project types (solar, biochar and others) | **Research only**, shown greyed out. Not usable yet |
| Review and comment mode for shared documents | **Designed, not built** ([plan](docs/collaboration.md)) |
| Arabic interface | **Live**, translated with AI help, not yet reviewed by a native speaker |
| User tests | **Real.** Five recorded sessions, 15 to 18 Dec ([proof](proof/README.md)) |
