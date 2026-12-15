# UX journey and screen spec

Build spec for the mangrove site-screening and blue carbon app. Written 14 Dec 2026 against the existing app (`app/server.py`, `app/assess.py`, `app/static/index.html`) and `docs/methodology-requirements.md` (called "the requirements map" below).

Copy rules: sentence case, plain verbs, no emojis, no all-caps labels. Text in `code style` is exact UI copy.

## 1. Decisions and risks to read first

| # | Decision or risk | What we do |
|---|---|---|
| 1 | **Carbon registration sits on the project, not the plot.** Verra and Gold Standard register projects; plots are parcels of the project area. | Toggle on the project. Each plot gets a checkbox `Include in carbon project area` (default on), so a project can leave out plots planted under a permit. |
| 2 | **Legally required planting fails additionality.** UAE is high-income; a permit, EIA or compensation condition fails regulatory surplus (VCS Standard v5.0 §3.13.1; requirements map caveat 1). Most of our developer users are in this group. | Each plot records `Why is this being planted?`. If the answer is a permit or law, the plot is excluded from the carbon area by default, and the Credits screen shows a blocking warning instead of an estimate. Never show a USD figure for mandated plots. |
| 3 | **Nothing may imply credits are guaranteed.** | Tool-made numbers are always labelled `Indicative estimate, not verified`. They are drawn in a different style from verified and issued numbers and are never summed with them. USD is only `quantity x your price`; we ship no default price. |
| 4 | **The owner's stage order differs from Verra's.** In Verra, the validation audit comes before registration; verification comes after. | Keep the five stage names. The validation audit is recorded as a step inside `Registration`. `Audit and verification` means the verification audit of a monitoring period (section 6). |
| 5 | **The "PDD" is a pre-feasibility draft.** Verra's document is a Project Description, submitted digitally in Project Hub. The tool fills a minority of sections. | Button says `Generate PDD draft`. Every page of the output carries `Draft for the proponent to review. Not submitted to any registry.` We never contact Verra, a VVB or anyone else. |
| 6 | **Gold Standard is probably not available** for flats that were never mangrove; VM0033 v3.0 draft may narrow eligibility too. | Shown as methodology cards with a status, not hidden (section 5.5). |
| 7 | **The risk score is not a survival probability.** No risk has been validated against outcomes yet, including tidal flooding. Season, sapling-age and sea-level rules are placeholder thresholds that need an expert to confirm. | Score label reads `Screening score`, with the line `A screening aid, not a prediction of survival.` Rule-based risks carry a `Rule of thumb` tag. |
| 8 | **The indicative estimate does not use NDVI.** NDVI is greenness, not crown cover, and the VM0033 soil carbon default depends on crown cover. | Crown cover is entered by the user. The tool does not infer it. |

## 2. Information architecture

Single-page app, hash routes, left side nav (collapses to icons under 900 px).

| Nav item | Route | Purpose |
|---|---|---|
| Home | `#/home` | Summary of projects and credits |
| Projects | `#/projects`, `#/projects/:id`, `#/projects/:id/plots/:plotId` | Project list, project map with plots, plot assessment |
| Credits | `#/credits`, `#/credits/:projectId` | Registration setup, questionnaire, PDD draft, stage tracker |
| Settings | `#/settings` (pinned to the bottom of the nav) | Risks and weights, carbon price, expert feedback log |

The existing map screen becomes the project screen (map) plus the plot screen (results). Its look, map tiles, overlay, verdict strip and chart stay as they are.

## 3. Data model

Store as JSON files under `data/store/` (one file per entity type is enough). IDs are short random strings. All dates ISO `YYYY-MM-DD`.

**Project**: `id`, `name` (user-defined, required), `region` (`Abu Dhabi` | `India` | `Other`), `notes`, `created_at`, `carbon_intent` (`yes` | `no` | `undecided`, default `undecided`).

**Plot**: `id`, `project_id`, `name`, `polygon` (lon/lat ring), `area_ha`, `source` (`drawn` | `kml` | `geojson`), `planting_date`, `date_status` (`planned` | `actual`), `sapling_age_months` (integer, 0 = propagule), `purpose` (`permit` | `voluntary` | `csr` | `carbon`), `in_carbon_area` (bool), `crown_cover_pct` (optional, user-entered), `assessment_id`, `checklist` (map of risk key to `{status, note, by, date}`).

**Assessment** (the current result JSON, plus): `plot_id`, `mode` (`forward` | `backcast`), `imagery_start`, `imagery_end`, `run_at`, `risks` (list of `{key, status, value_text, source}`), `score`, `score_label`, `assessed_count`, `enabled_count`. Existing fields are kept unchanged: `verdict`, `site_F`, `reference_band`, `move`, `ndvi`, `canopy_seen`, `overlay`, `passes_used`, `plot_ha`.

**RiskConfig** (one per workspace): list of `{key, enabled, weight}`; `price_usd_per_tco2e` (null until set); `score_bands` (`[25, 60]`).

**CarbonRegistration** (zero or one per project): `project_id`, `already_registered` (bool), `registry` (`Verra VCS` | `Gold Standard` | `Other`), `methodology` (for example `VM0033 v2.1`), `registry_project_id`, `price_usd_per_tco2e` (optional override), `crediting_years` (default 20), `current_stage`.

**QuestionnaireAnswer**: `project_id`, `question_no` (1 to 29), `value`, `status` (`prefilled` | `confirmed` | `answered` | `unknown` | `empty`), `source_text` (for example `From 3 plot assessments, 14 Dec 2026`), `updated_at`.

**CreditStageEvent** (append-only): `id`, `project_id`, `stage`, `step` (optional), `date`, `quantity_tco2e` (optional), `quantity_kind` (`indicative` | `ex_ante` | `verified` | `issued`), `vintage_from`, `vintage_to`, `evidence_ref` (free text: document name or link), `note`, `created_at`.

**Feedback** (existing row, unchanged, plus `plot_id`): `assessment_id`, `tester_name`, `tester_role`, `outcome`, `agrees`, `useful_fix`, `notes`, `saved_at`, and the snapshot fields already written by `server.py`.

## 4. Risks, statuses and score

### 4.1 Risk list

| Key | Label | Source | Default weight | Status rule |
|---|---|---|---|---|
| `flooding` | Tidal flooding vs natural stands | Satellite (exists) | 40 | In band = ok. Outside by up to 0.10 of frequency, or reference band wider than 0.5 = watch. Further outside = high. No reference = not assessed. |
| `age_flooding` | Sapling age for this flooding | Rule on `sapling_age_months` and `flooding` | 10 | Under 6 months and wetter than band = high; under 6 months and in band = watch; else ok. Rule of thumb. |
| `season` | Planting season and heat | Rule on planting month | 10 | Abu Dhabi: June to September = high; May and October = watch; else ok. India: not assessed until a rule is agreed. Rule of thumb. |
| `slr_margin` | Room for sea-level rise | Derived from where `site_F` sits in the band | 10 | In the wettest third of the band or wetter = watch; too wet = high; else ok. A proxy, not a projection. |
| `recruitment` | Natural mangroves nearby | `reference_patches` | 10 | 3 or more stands = ok; 1 or 2 = watch; none = high. |
| `substrate` | Substrate | Checklist | 5 | User sets status |
| `waves` | Wave and current exposure | Checklist | 5 | User sets status |
| `barnacles` | Barnacles and fouling | Checklist | 3 | User sets status |
| `grazing` | Grazing (camels, goats, crabs) | Checklist | 3 | User sets status |
| `burial` | Sediment burial or erosion | Checklist | 2 | User sets status |
| `habitat` | Seagrass, mudflat or bird habitat conflict | Checklist | 2 | User sets status. A `high` here also raises a flag on Credits (PD §2.4). |

### 4.2 Statuses and score

- Four statuses: `OK`, `Watch`, `High`, `Not assessed`. Each is a text chip with a colour (green, amber, red, grey). The word is always shown; colour is never the only signal.
- Points: ok 0, watch 50, high 100. `score = sum(weight x points) / sum(weight)` over risks that are enabled and assessed. Round to an integer.
- Labels: 0 to 24 `Low`, 25 to 59 `Moderate`, 60 to 100 `High`. Floor: if `flooding` is high, the label is never lower than `Moderate`. If `flooding` is switched off or has zero weight, show `Tidal flooding is switched off` beside the score.
- Always show coverage: `Screening score 62 of 100, high. 6 of 11 risks assessed.`
- Display on the plot screen: score line, then one row per enabled risk: label, status chip, one line of value text (for example `Wet on 71% of passes; natural stands sit at 28 to 46%`), source tag (`Satellite`, `Rule of thumb`, `Checklist`). Checklist rows have a three-way control `OK / Watch / High` and a note field. Changing one recomputes the score in the browser and saves.
- Map risk layer: each plot polygon is filled by its score label colour, outlined by `flooding` status. Selecting a plot shows the existing wet-frequency overlay and reference stands. Layer control: `Screening score`, `Tidal flooding`, `Reference stands`.

## 5. Screens

### 5.1 Home (`#/home`)

Layout: one row of four figures, then two lists side by side.

- Figures: `Projects`, `Plots assessed` (n of total), `Plots at high risk`, `Credits issued` (tCO2e; shows `None yet` when zero). Under the last figure: `Indicative estimates are not included.`
- Left list, `Plots that need attention`: plots with label high or with no assessment, newest first, each linking to the plot.
- Right list, `Carbon projects by stage`: project name, current stage, latest quantity with its kind label.
- Footer strip, `Backcast check`: `Experts reviewed 9 past plantings. The verdict matched in 7, partly in 1.` Link: `See feedback` (to Settings, Expert feedback).
- Primary action: `New project`.
- Empty state: `No projects yet. Create a project, draw a plot, and get a tidal flooding check in about five minutes.` Buttons: `New project`, `Run a quick backcast`.
- Error: `Could not load your projects. Check that the server is running, then reload.`

### 5.2 Projects list (`#/projects`)

Table: name, region, plots, highest score label, carbon stage (or `Not for carbon`), last updated. Row click opens the project.

- Primary action: `New project`. Dialog fields: `Project name` (required), `Region`, `Notes`. Button: `Create project`.
- Secondary: `Run a quick backcast` creates or opens a project named `Backcast reviews` and starts the add-plot flow with the date set to past. This keeps the current one-screen expert test working.
- Empty state: same copy as Home.
- Row menu: `Rename`, `Delete project` (confirm: `Delete this project and its 4 plots? Assessments and feedback already saved are kept in the feedback log.`).

### 5.3 Project (`#/projects/:id`)

Layout: map fills the left two-thirds (existing Leaflet map); right panel holds the project header and plot list.

- Header: project name (click to rename), then `Registered for carbon offsets` with `Yes / No` (maps to `carbon_intent`). Choosing `Yes` shows the link `Set up in Credits`. Help text: `Registries register whole projects. You choose which plots count below.`
- Plot list rows: name, area, planting date with `Planned` or `Actual`, score chip, flooding verdict in words (`Too wet`, `Too dry`, `In band`, `No reference`).
- Primary action: `Add plot`, with two choices:
  - `Draw on map`: existing polygon tool.
  - `Import file`: accepts `.kml`, `.geojson`, `.json`. Each polygon becomes one plot named from the feature name. Hint: `Shapefile import is coming later. Export to KML or GeoJSON for now.`
- After the shape exists, the plot form opens in the right panel:
  - `Plot name`
  - `Planting date` with `Planned / Actual`. The app sets this from the date and lets the user change it only when the date is today or earlier.
  - `Sapling age at planting (months)`. Hint: `Enter 0 for propagules planted directly.`
  - `Why is this being planted?` Options: `Required by a permit or law`, `Voluntary`, `CSR or community planting`, `For carbon credits`.
  - Button: `Run assessment`.
- Empty state (no plots): map centred on the region, panel text `Draw the planting area or import a file. One plot per planting block works best.`
- Loading (per plot, the app stays usable): row shows `Reading two years of satellite passes. About five minutes the first time.` with a step line that changes: `Finding clear passes`, `Measuring flooding`, `Comparing with natural stands`, `Checking greenness`. The user can add more plots meanwhile; runs queue one at a time.
- Errors, shown on the plot row with `Try again`:
  - Import: `This file has no polygons we can read. Use KML or GeoJSON with polygon shapes.`
  - Too large or too small: `Plots must be between 0.1 and 500 ha. Split large areas into blocks.`
  - No imagery: `Not enough clear satellite passes for this place and period.`
  - Server: `The assessment did not finish. Your plot is saved.`

### 5.4 Plot assessment (`#/projects/:id/plots/:plotId`)

Layout: map on the left with this plot selected; results in the right panel, in this order.

1. **Header**: plot name, area, date, sapling age, then the mode line:
   - Planned date: `Planned planting. Risks are read from the latest two years of imagery, to 14 Dec 2026.` Button: `Run again with latest imagery` (shown when `imagery_end` is over 30 days old).
   - Actual date: `Past planting. Risks are read only from imagery before 3 Mar 2023, then compared with what happened since.`
2. **Screening score** and risk rows (section 4.2).
3. **Suggested fix**: existing text (move X m in direction Y, feeder channel, or look beyond flooding), with `Show on map`.
4. **Since planting** (actual dates only): existing NDVI chart, canopy line and the existing note about young seedlings. For planned dates this section is replaced by `Greenness tracking starts after the planting date.`
5. **What actually happened** (actual dates only): the existing feedback form, unchanged fields and copy (`How did the planting do?`, `Does the verdict match?`, `Would the fix have helped?`, `What we got wrong, or what we missed`). Button: `Save feedback`. After saving: `Feedback saved.` and the answers stay visible with `Edit`.
6. **Plot settings**: edit date, age, purpose; `Include in carbon project area` checkbox; `Delete plot`.

Changing the date or shape shows `These results are for the old date. Run the assessment again.` Mode switches automatically when a planned date passes: the header then offers `The planting date has passed. Confirm it as actual and run the backcast.`

### 5.5 Credits (`#/credits` and `#/credits/:projectId`)

**List**: one row per project with `carbon_intent = yes`: project, registry and methodology, current stage, quantity with kind label, value. Top right: `Price per tCO2e (USD)` input, saved to RiskConfig; hint `Your own assumption. Used only to convert quantities to USD.` Until a price is set, the value column reads `Set a price`.
Empty state: `No projects are marked for carbon offsets. Turn it on from a project page.` Button: `Go to projects`.

**Project credits page**, four parts in order:

**A. Setup.** Question `Is this project already registered?` with `Yes / No`.
- Yes: fields `Registry`, `Methodology and version`, `Registry project ID`. Button: `Save and track credits`. The page skips to part D at stage `Registration` with step `Registered`.
- No: continue to B.

**B. Which methodology applies.** Three cards, each with a status chip, two or three reasons, and a source link to the requirements map.

| Card | Status | Reasons shown |
|---|---|---|
| Verra VM0033 v2.1 | `Likely applies` | Covers replanting native mangroves on tidal flats. Active now; will be retired about 12 months after v3.0 is released. |
| Verra VM0033 v3.0 (draft) | `In revision` | May exclude flats that are naturally bare and were never mangrove. A government mangrove plan may be the route in. Plan for this if validation is after late 2027. |
| Gold Standard mangrove methodology | `Likely not eligible` unless question 7 is answered yes | Only areas that were mangrove before. Mud flats are listed as ineligible. |

Above the cards, when any included plot has purpose `permit`, or question 15 is yes: a red banner `Planting required by a permit or law is unlikely to qualify for credits in the UAE. Leave those plots out of the carbon area, or get legal advice before going further.` Action: `Review plots`.

**C. Questionnaire.** The 29 questions from the requirements map, in its sections A to H as an accordion with a progress line `12 of 29 answered`. Each question shows a tag: `Filled by the tool` (user must press `Confirm`), `You answer`, or `Not computed yet` (answer by hand or choose `Don't know yet`). First-build pre-fill: Q1 (areas, centroids, geolocation file), Q3 (flooding frequency and reference band per plot), Q14 (flooding verdict per plot, labelled as screening), Q15 (from plot purpose). Red-flag questions (7, 8, 11, 15, 21) show the reason beside the answer.
- Action available at any time: `Generate PDD draft`. Opens a preview with the Verra PD v5.0A headings; §§1.1, 1.3, 1.12, 1.14, 3.1 and 3.2 are filled from plots and answers; every other section reads `Proponent to supply`. Page one lists red flags and `Field data still needed`.
- `Export draft` is enabled when every question is answered or marked `Don't know yet`. Until then the button is disabled with `17 questions left`. Exports: PDF (browser print), plus `Download plot boundaries (KML)`.
- Loading: `Building the draft from 3 plots and 29 answers.` Error: `The draft could not be built. Your answers are saved.`

**D. Credit tracker.** A horizontal five-step bar, then a ledger table of CreditStageEvents (date, stage, step, quantity, kind, value, evidence, note). Button: `Record progress`. See section 6.

Fixed footer on this page: `Estimates here are for planning. Only a registry can issue credits, after an independent audit.`

### 5.6 Settings (`#/settings`)

Three tabs.

- `Risks and weights`: one row per risk from 4.1 with a switch, a weight (0 to 100) and the source tag. Live line: `Weights add up to 100.` or `Weights add up to 85. Scores are scaled, so this is fine.` Buttons: `Save`, `Reset to defaults`. Saving recomputes every plot's score without re-running imagery. At least one risk must stay on: `Keep at least one risk switched on.`
- `Carbon price`: `Price per tCO2e (USD)`, with the same hint as on Credits.
- `Expert feedback`: table of all feedback rows (site, planting date, verdict, outcome, match, reviewer role, date) with the tally line from Home and `Download all feedback (CSV)` (existing endpoint). Empty state: `No expert reviews yet. Run a backcast on a past planting and ask someone who knows the site.`

## 6. Credit stages

Only moving forward is offered by default; `Record progress` also has `Correct an earlier entry`, which appends a correcting event and never deletes one.

| Stage | Entered when | Steps inside | Records | Quantity kind allowed |
|---|---|---|---|---|
| 1. Pre-registration | Registration set up, not yet registered | Questionnaire, PDD draft | Draft export date | `Indicative` (tool) |
| 2. Registration | User records pipeline listing | `Listed`, `Validation audit under way`, `Validation completed`, `Registered` | Date per step; registry project ID; VVB name; validation report reference | `Estimated in project description` (typed in by the user from the validated document) |
| 3. Audit and verification | User records the start of a monitoring period audit | none | Monitoring period from and to; VVB name; monitoring report reference | none new |
| 4. Verification completed | User records the verification report | none | Report date and reference; verified quantity | `Verified` |
| 5. Credits issued | User records issuance | Repeats per vintage | Issuance date; quantity issued; vintage; buffer withheld; serial range or registry link | `Issued` |

Rules:
- Stages 4 and 5 need a date, a quantity and an evidence reference before `Save` is enabled. Stage 2 `Registered` needs the registry project ID.
- Stages 3 to 5 repeat for each monitoring period; the bar shows the latest, the ledger shows all.
- `Indicative`: grey italic number with a dashed outline and the label `Indicative estimate, not verified`. Formula for included plots: `area_ha x 1.46 x 44/12 x cover factor x years`, where the cover factor is 0 below 15% crown cover, 1 at 50% or more, and scaled in between (confirm the exact scaling against VM0033 v2.1 §8.1.4.2.3 before coding). Crown cover is the user's entry; if missing, show `Enter expected crown cover to see an estimate` instead of a number. Tooltip: `Soil carbon default only. Leaves out tree biomass, methane, deductions and the buffer. Arid Gulf mangroves may earn less.`
- `Verified` and `Issued`: solid numbers, typed in by the user from registry documents, with the evidence reference shown beside them. Totals on Home and the Credits list sum `Issued` only; `Verified` is shown separately; `Indicative` and `Estimated in project description` are never summed into totals.
- Value: `quantity x price`, labelled `At your price of USD 18 per tCO2e`. Indicative values carry the indicative style.

## 7. Key journeys

**A. Contractor screening a planned planting**
1. Home, `New project`, name `Mirfa phase 2`, region Abu Dhabi.
2. `Add plot`, `Import file`, picks a KML with three blocks. Three plots appear on the map.
3. For each: sets a date in March 2027 (auto `Planned`), sapling age 8 months, purpose `Required by a permit or law`. `Run assessment`.
4. Waits about five minutes per plot; the queue runs while they fill the next form.
5. Opens the plot with a high score: `Too wet` and the fix `Nearest ground with the right flooding is 140 m north-east`. `Show on map`.
6. Fills the checklist after a site walk (substrate, waves, grazing). Score updates.
7. Redraws the plot on the suggested ground and runs it again. Carbon is never offered because the purpose is a permit.

**B. Proponent preparing VM0033 registration**
1. Opens a project with voluntary plots, sets `Registered for carbon offsets` to `Yes`, follows `Set up in Credits`.
2. `Is this project already registered?` `No`.
3. Reads the three methodology cards. Gold Standard shows `Likely not eligible`.
4. Works through the questionnaire: confirms the tool-filled answers, answers tenure, legal mandate, species, crediting period; marks soil cores `Don't know yet`.
5. `Generate PDD draft`, reads the red flags and the field-data list, then `Export draft` and `Download plot boundaries (KML)`.
6. Sets a price, enters expected crown cover, sees the indicative estimate with its label.
7. Months later: `Record progress`, `Listed`, with date and registry ID, and onward through the stages.

**C. Expert running a backcast for feedback**
1. Home or Projects, `Run a quick backcast`. Lands in `Backcast reviews` with the draw tool active.
2. Draws the plot they know, enters site name and the actual planting date (2021). Sapling age is optional here.
3. `Run assessment`. Sees the pre-planting verdict, the fix, then `Since planting`.
4. Fills `What actually happened`: outcome, whether the verdict matches, whether the fix would have helped, notes. `Save feedback`.
5. The row appears in Settings, `Expert feedback`, and the Home tally updates. This list and its CSV are what we show judges.

## 8. Backend changes

- `POST /api/assess`: add `plot_id`, `sapling_age_months`; when the planting date is in the future, run with the window ending today and return `mode: "forward"`, `imagery_end`. Cache key must include the window end date, so forward runs refresh.
- Compute `risks`, `score` in one function shared by the server (on save) and mirrored in the browser (on weight or checklist change).
- New JSON CRUD: `/api/projects`, `/api/plots`, `/api/config`, `/api/registrations`, `/api/answers`, `/api/credit-events`. `POST /api/import` parses KML and GeoJSON into polygons.
- `/api/feedback` and `/api/feedback.csv` stay as they are; add `plot_id`.

## 9. Scope

**First build (24 hours), in this order**
1. Side nav and routes; projects and plots stored; existing map and result moved into the project and plot screens.
2. Plot form with date, planned or actual, sapling age, purpose; forward mode.
3. Feedback form on past plots; feedback log in Settings; Home tally.
4. Risk rows, score, map fill; Settings switches and weights.
5. GeoJSON and KML import.
6. Credits: setup, methodology cards, permit banner, questionnaire with the four pre-fills, PDD draft as a printable page, stage tracker with manual entries, price.
7. Home figures.

If time runs short, cut from the bottom of this list: Home figures first, then the PDD preview styling, then KML (keep GeoJSON).

**Later**
- Shapefile import; accounts and sharing; India season rule.
- Computed answers for questions 5, 6, 7, 17, 21, 23, 26 (land cover history, historic mangrove extent, shoreline change, migration room, habitat overlap).
- Crown cover from imagery; biomass in the estimate; sea-level projection instead of the band-position proxy.
- VM0033 v3.0 control-plot benchmark; Gold Standard questionnaire variant; digital PD field mapping.
- Background job queue with notifications; re-run schedule for planned plots.
