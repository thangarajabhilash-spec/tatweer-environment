# Proof log

What we have tested, with whom, and what happened. Misses stay in.

## User tests

Milestone 3 asks for "your working core, tested with at least 2 real people" ([schedule](https://tatweerhackathon.com/schedule)).

| # | Role | Connection to the team | Date | Who used the app | Recording | Notes | What we changed |
|---|---|---|---|---|---|---|---|
| 1 | Ecologist, three years in the Andaman Islands, including mangrove plot monitoring | **Close personal connection to the team lead** | 15 Dec 2026 | A team member, with the tester watching and asking questions | Held by the team | [Notes](tester-1.md): wants typed GPS points, species habitat notes and a place for local knowledge | Nothing yet |
| 2 | Product designer | **Colleague or contact of the team lead** | 15 Dec 2026 | The tester | Held by the team | Found some labels confusing, such as a bare "High" | Nothing yet |
| 3 | Social worker, four years in the Andaman Islands. No mangrove planting experience | None before this | 15 Dec 2026 | The tester | Held by the team | Two plots failed. Wants a beginner's guide to carbon credits | Cloudy sites: image selection and error message |
| 4 | Five years in the development sector, about four on environmental work. Has worked in the Andaman Islands. Limited mangrove knowledge | None before this | 15 Dec 2026 | The tester | Held by the team | Read green on the map as "good spot". Liked the link from site to funding | Nothing yet |
| 5 | Assistant Manager, EY Climate Change and Sustainability Services (CCaSS), a practice that does carbon offset work. Has worked in the UAE; Middle East and UK clients. Not a mangrove specialist | None before this: contacted cold on LinkedIn | 18 Dec 2026 | The tester | Held by the team; consent given before recording | [Notes](tester-5.md): asked how big the mangrove share of carbon credits is, and about 100-year flood zone maps. Suggested UK Biodiversity Net Gain | **Changed direction, with Testers 3 and 4:** from a site check to derisk → documents → workflow ([why](tester-5.md#what-we-changed-because-of-this)) |

**In short:** five people, including an Assistant Manager in EY Climate Change and Sustainability Services with experience in the GCC, three who have worked in the Andaman Islands (two of them for three and four years) and a product designer.

**Read the full write-up: [user feedback and what we learned](feedback-and-learnings.md).**

**Conflicts of interest.** We declare any personal, family or work connection between a tester and the team. Tester 1 has a close personal connection to the team lead, and Tester 2 is a colleague or contact. Their feedback is useful but not independent. Testers 3, 4 and 5 had no prior connection to the team lead; Tester 5 was contacted cold on LinkedIn. None of the sessions supports a claim about accuracy.

**Adding a session**
1. Follow the [test script](milestone3-test-script.md).
2. Copy [tester-template.md](tester-template.md) to `tester-1.md`, `tester-2.md` and so on.
3. Fill in the row above. Use a name only if the tester agreed to it.

Someone who only watched a video or read a report goes under "Expert reviews", not here.

## Expert reviews

These people did not use the app, so they do not count as user tests.

| # | Role | Connection to the team | Date | What they saw | What they said |
|---|---|---|---|---|---|
| 1 | Former forest service officer, mainly posted in Rajasthan, India | Contact of the team lead, who had not spoken to them before | 15 Dec 2026 | Demo video and written brief, reply by WhatsApp | "Nothing as such on your model. Seems to be a sensible approach." |

**How much weight this carries.** The officer told us they have no experience with mangrove planting, which Rajasthan does not have, and that most of our questions were outside their scope. This is a general forestry view of the approach. It does not support any claim about accuracy or about mangroves.

They added that in Rajasthan the main challenge is lack of water, so planting there needs water conservation and drought-resistant species.

## Early backcasts

A backcast checks a past planting using only images from before its planting date. We tried eight real plantings on 15 Dec 2026. **We estimated every outline, and some dates, from published descriptions, so this is not a validation.**

| Site | Planting date used | Tidewise result now | First result | Reported outcome |
|---|---|---|---|---|
| Jubail Island, Abu Dhabi | 17 Jan 2022 | In range, close call: under water on 46% of 35 passes, natural stands 40 to 50% | Same | No survival figure |
| Mirfa lagoon, Al Dhafra | 1 Nov 2020 | Lower edge of the range, by tide: under water about 57% of the time | No verdict: too few natural stands within 10 km | Up to 48% success, self-reported |
| Gobardhanpur (G-Plot), Sundarbans | 1 Jul 2018 | Lower edge of the range, by tide: under water about 64% of the time | Too wet, then no verdict | About half the saplings survived, by the planters' own estimate |
| Pakhiralay, west of the ghat, Sundarbans | 1 Aug 2020 | No verdict: already green before planting | Same | Washed away in March 2022 |
| Pakhiralay, neighbouring stretch, Sundarbans | 1 Aug 2020 | No verdict: natural stands hemmed in by land, and no tide data | No verdict | Damaged by grazing |
| Kishorinagar, North Andaman | 10 Jul 2024 | No verdict: already green before planting | Not run: too few clear satellite passes | No survival figure |
| Two sites on Minicoy | 5 Jun 2025 | Not run: too few clear satellite passes | Same | No survival figure |

"By tide" means we compared the plot with rebuilt tide levels, because nearby natural mangroves could not be used. The limit we use is 56% of the time under water, measured at one Abu Dhabi site. Both plots read slightly past it but within our margin of error, so Tidewise says "lower edge" rather than "too wet". We added this after the first results, then ran all five sites again on fresh images and got the same results.

**What this shows:** two sites have both a result and a reported outcome. Tidewise put both at the lower edge of the range, and both had partial survival. That is encouraging, but it is not proof:

- **We estimated the outlines.** Moving one by a few metres could change the result.
- **We refined the method while testing.** We already knew Gobardhanpur's outcome when we adjusted the error margin, so it does not count as a fair test. That leaves Mirfa at most.
- **The survival figures are self-reported.**

### What we got wrong

Our first version called Gobardhanpur **too wet**, yet mangroves cover the outlined ground today. It was reading farmland and forest behind embankments as if the tide reached them.

We changed the method the same day. It now leaves out that land, and gives no verdict when more than 15% of the stands' edge is on it. The 15% limit comes from only 11 plots and has not been tested elsewhere. This stops a false answer. It does not show that the tool gets such sites right. The site's current result comes from the tide check we added later.

Sources and how each outline was placed: [data/real_sites.json](../data/real_sites.json) and [docs/backcast-sites.md](../docs/backcast-sites.md).

### What we need: real plot data

For each past planting: **the plot boundary, the planting date and a survival count**. Failed plantings are as useful as successful ones, and plots in Abu Dhabi would help most.

With those we can fix the method first, run it without looking at the outcomes, and publish how often it was right, misses included.
