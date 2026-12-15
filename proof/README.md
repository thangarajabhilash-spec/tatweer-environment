# Proof log

What we have tested, with whom, and what happened. Misses stay in.

## User tests

Milestone 3 asks for "your working core, tested with at least 2 real people" ([schedule](https://tatweerhackathon.com/schedule)).

| # | Role | Connection to the team | Date | Who used the app | Recording | Notes | What we changed |
|---|---|---|---|---|---|---|---|
| 1 | Mangrove conservation background (session pending) | **Partner of a team member** | | | | | |
| 2 | Pending | | | | | | |

**Conflicts of interest.** We declare any personal, family or work connection between a tester and the team. Tester 1 is the partner of a team member. Their feedback draws on real subject knowledge, but it is not independent, so we do not use it alone to support any claim about accuracy or demand.

**Adding a session**
1. Follow the [test script](milestone3-test-script.md).
2. Copy [tester-template.md](tester-template.md) to `tester-1.md`, `tester-2.md` and so on.
3. Fill in the row above. Use a name only if the tester agreed to it.

Someone who only watched a video or read a report goes under "Expert reviews", not here.

## Expert reviews

None yet.

## Early backcasts

A backcast checks a past planting using only images from before its planting date. We tried eight real plantings on 15 Dec 2026. **We estimated every outline, and some dates, from published descriptions, so this is not a validation.**

| Site | Planting date used | Tidewise result | Published outcome |
|---|---|---|---|
| Jubail Island, Abu Dhabi | 17 Jan 2022 | In range, borderline: under water on 46% of 35 passes, natural stands 40 to 50% | No survival figure |
| Mirfa lagoon, Al Dhafra | 1 Nov 2020 | No verdict: too few natural stands within 10 km | Up to 48% success, self-reported |
| Pakhiralay, west of the ghat, Sundarbans | 1 Aug 2020 | No verdict: already green before planting | Washed away in March 2022 |
| Pakhiralay, neighbouring stretch, Sundarbans | 1 Aug 2020 | No verdict: natural stands hemmed in by land | Damaged by grazing |
| Gobardhanpur (G-Plot), Sundarbans | 1 Jul 2018 | No verdict: natural stands hemmed in by land | About half the saplings survived |
| Kishorinagar, and two sites on Minicoy | 2024 and 2025 | Not run: too few clear satellite passes | No survival figure |

**Result: no verdict has been confirmed or refuted by a known outcome yet.**

### What we got wrong

Our first version called Gobardhanpur **too wet**, yet mangroves cover the outlined ground today. It was reading farmland and forest behind embankments as if the tide reached them.

We changed the method the same day. It now leaves out that land, and gives no verdict when more than 15% of the stands' edge is on it. The 15% limit comes from only 11 plots and has not been tested elsewhere. This stops a false answer. It does not show that the tool gets such sites right.

Sources and how each outline was placed: [data/real_sites.json](../data/real_sites.json) and [docs/backcast-sites.md](../docs/backcast-sites.md).

**Next:** ask experts for plots with known outlines and outcomes, ideally in Abu Dhabi.
