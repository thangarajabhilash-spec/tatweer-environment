# How Tidewise evolved

Tidewise changed shape twice in six days, each time because of what people told us. Nothing is hidden: the earlier versions are kept below, and every change is in the git history.

| Date | What Tidewise was | What changed it |
|---|---|---|
| 14 Dec 2026 | **Marsad**, a shortlist of possible dark vessels for marine protection | We doubted it was a real problem for anyone in Al Dhafra, and dropped it before building much. A fishing catch log was also considered and rejected |
| 14 Dec | **Tidewise, a mangrove site check.** Draw a plot, and free satellite images say whether it floods too much, too little or about right compared with nearby natural mangroves | Mangrove planting in the Gulf often fails on tidal flooding ([literature review](../literature-review.md)) |
| 15 Dec | The site check, hosted, with reports, a first carbon paperwork draft and an offline field walk. **Milestone 3:** four user tests and one expert review | The tests found a real fault: we rejected satellite images with cloud anywhere in the scene. Fixed the same evening. Our first backcast called a mangrove site "too wet"; we fixed the method and kept the miss on record ([proof log](../../proof/README.md)) |
| 15 Dec | [Frozen copy of the Milestone 3 README](2026-12-15-milestone-3-readme.md) | |
| 18 Dec | An Assistant Manager in EY's climate change and sustainability practice, which does carbon offset work, tested it | Gulf clients "have the money, but they don't have the actual tech or skill"; the tool works "in one single direction" ([notes](../../proof/tester-5.md)) |
| 19 Dec | **Carbon project development, in three connected steps:** derisk, document, workflow. Mangroves stay as the first project type | Three testers had put the gap in procedure and paperwork, not the map ([why](../../proof/feedback-and-learnings.md#what-all-five-sessions-changed-from-a-site-check-to-a-connected-project-tool)) |
| 19 Dec | Each project gets Derisk, Workflow and Documents tabs; every document its own screen; everything not pure project data editable; your own stages, steps and roles; fields shared across documents; maps and photos; ongoing site data from walks | Our own walkthroughs of the screens |
| 19 Dec | [Frozen copy of the README before the connected pitch](2026-12-19-site-check-pitch-readme.md) | |
| 19 Dec | **The carbon model, after an adversarial review.** The deduction for carbon washed in from elsewhere, a ten-year Landsat history, Verra's natural risk score with an IPCC sea-level projection, strata, control plots, and flags for answers we used to collect but never check | A reviewer listed where the estimate would not survive an auditor. What we fixed and what remains a limit is in the [README](../../README.md#7-evidence-and-limits) |
| 19 Dec | **The pitch:** each step borrows the auditability of the others, which we expect to speed validation, and the procedure is carried for people without a carbon consultant | Today's [README](../../README.md) |


## Change log since Milestone 3

Every commit after the Milestone 3 submission (15 Dec 2026), with why it was made. Click a commit to see exactly what changed.

| Date | Commit | What changed | Why |
|---|---|---|---|
| 15 Dec | [`280753a`](https://github.com/thangarajabhilash-spec/tatweer-environment/commit/280753a1928dbdb1361a8c26c1d1ab713385ff59) | Update feedback-and-learnings.md |  |
| 18 Dec | [`9ed4ea9`](https://github.com/thangarajabhilash-spec/tatweer-environment/commit/9ed4ea9b8bd6b0aa79feeede0b5a630413760cdb) | Log tester 5: sustainability consultant session (18 Dec) | Fifth user test |
| 19 Dec | [`e2a2239`](https://github.com/thangarajabhilash-spec/tatweer-environment/commit/e2a223937600bb11062b16970ab56a28c75e9c1f) | Carbon project development: derisk, document, workflow; project types; Arabic | Testers 3, 4 and 5 put the barrier in procedure and paperwork |
| 19 Dec | [`fefcfd6`](https://github.com/thangarajabhilash-spec/tatweer-environment/commit/fefcfd69a1571653ebfaf23f73cd189480c24d84) | Projects become Home; type-first New project; Derisk, Workflow, Documents | Our own walkthrough: the project, not the map, is the unit of work |
| 19 Dec | [`21d5fec`](https://github.com/thangarajabhilash-spec/tatweer-environment/commit/21d5fec76727597b5fa5a0a487973cb98e502a25) | Breadcrumbs, type sub-screens, step recording on the board, people by role | Navigation between screens was hard to follow |
| 19 Dec | [`e999124`](https://github.com/thangarajabhilash-spec/tatweer-environment/commit/e99912447d3db85289b6488b2a99813c778c39df) | Documents: suggested wording is editable, tables take your own rows | Anything in a draft that is not pure project data must be editable |
| 19 Dec | [`323a8b7`](https://github.com/thangarajabhilash-spec/tatweer-environment/commit/323a8b71c61c81cb59eac6c0a09045c9544b5ee2) | Own stages, steps and roles; shared fields; images; site data; carbon review fixes | An adversarial review of the carbon model; requests for own stages, roles and site data |
| 19 Dec | [`456b801`](https://github.com/thangarajabhilash-spec/tatweer-environment/commit/456b80194edc8e2f4b9c8a48b5170053548bef27) | Estimate washed-in carbon; stored carbon for non-credit projects; readable site map | The washed-in carbon deduction needed an estimate; non-credit projects need their stored carbon |
| 19 Dec | [`7fe3df6`](https://github.com/thangarajabhilash-spec/tatweer-environment/commit/7fe3df6a3b4d075e11e8b74e6ece13886dd5a552) | Cite the allochthonous estimate (Chicago); site-data link lands below the breadcrumb | The estimate needs a citable source |
| 19 Dec | [`9a77293`](https://github.com/thangarajabhilash-spec/tatweer-environment/commit/9a772939ea59ed5685b927cf06f639f9be3ef641) | Preview a document as it will print, from its own screen | Users wanted to see a document as it will print |
| 19 Dec | [`57e3559`](https://github.com/thangarajabhilash-spec/tatweer-environment/commit/57e355976028bc193b2695e122b9f734e9800855) | Serve the app's files from the nearest Cloudflare location; keep parsed site checks in memory | The live site felt slow: files now come from the nearest location |
| 19 Dec | [`47018bb`](https://github.com/thangarajabhilash-spec/tatweer-environment/commit/47018bb5da03a48f025503a13442eb95ec1b1795) | Pitch: connected derisk, documents and workflow; tester 5 consent and what their feedback changed | Tester 5's feedback written up; the pitch rewritten around connected steps |
| 19 Dec | [`aa73c03`](https://github.com/thangarajabhilash-spec/tatweer-environment/commit/aa73c039e2bbe800e6798dda1984a82e3c1d90d6) | Keep the project's evolution visible: timeline and frozen earlier READMEs |  |
| 19 Dec | [`1db1020`](https://github.com/thangarajabhilash-spec/tatweer-environment/commit/1db1020e56e2991050ca265d831f895aa916f0d6) | Add JUDGES.md: how to check it, data flow, technical notes, novelty, what is real |  |
| 19 Dec | [`1b03a0c`](https://github.com/thangarajabhilash-spec/tatweer-environment/commit/1b03a0cc4dcfc84c9df8913ebeb9e11665f62045) | Why Al Dhafra; tester 5 contacted cold; live access for judges |  |
| 19 Dec | [`e6c648b`](https://github.com/thangarajabhilash-spec/tatweer-environment/commit/e6c648b5162b8ac5820641b13f267f486ac72b03) | Tester 5: Assistant Manager, EY Climate Change and Sustainability Services |  |
| 19 Dec | [`1aed5aa`](https://github.com/thangarajabhilash-spec/tatweer-environment/commit/1aed5aa1fd16ec7e3e999f848c1c05fe2fa5db48) | History: name tester 5's practice |  |
| 19 Dec | [`767d695`](https://github.com/thangarajabhilash-spec/tatweer-environment/commit/767d6957376701918af9cd58929f416aa4ae0df6) | Project record for audit; more of the PD filled from data | An auditor needs the proof in one place, and the PD should ask only what data cannot answer |
| 19 Dec | [`1305435`](https://github.com/thangarajabhilash-spec/tatweer-environment/commit/1305435813c3a91294d8ae3d5adef316c7ac7175) | CCP section in the questionnaire: SDG goals with measured indicators and values, host country and Article 6 authority found from the plots | A CCP label needs quantified SDG impacts and host-country authorisation; a separate reading step added work, not answers |
| 19 Dec | [`56035f0`](https://github.com/thangarajabhilash-spec/tatweer-environment/commit/56035f0fc56eb364762071026b1be16164ecef3e) | Documents open as Questions: each field asked once, shared across documents | Fill-in-the-blanks repeated the same facts within and between documents |
| 19 Dec | [`55be00c`](https://github.com/thangarajabhilash-spec/tatweer-environment/commit/55be00c9a254ee962aa4f40d3a9ce344f6e4c41c) | Proof attaches per question with a paperclip; the whole-document proof section is gone | A PD can rest on hundreds of proofs, so proof belongs on the question it supports |
| 19 Dec | [`e284113`](https://github.com/thangarajabhilash-spec/tatweer-environment/commit/e284113ab37c8d2b5a3b37a9708480808d8ace45) | Demo video | Judges asked to see it working |

Later commits are in the [full history](https://github.com/thangarajabhilash-spec/tatweer-environment/commits/main).

## What stayed the same

- **The site check is still the foundation.** The flooding method, the backcasts and their misses are unchanged; the check now feeds the documents instead of ending at a verdict.
- **Honesty about evidence.** Every version separates what was tested from what is hoped. The accuracy of the site check and the speed-up in validation are both still untested.
- **Free to run.** Open satellite data, no paid APIs.

## What we dropped, and why

| Dropped | Why |
|---|---|
| Marsad (dark vessels) | Not convinced it was a real local problem |
| A fishing catch log | Not a strong enough need |
| The site check as the whole product | Testers wanted the procedure handled, not a better verdict |
| A chat assistant for the documents | It would have cost money to run; a guided questionnaire does the job free |
