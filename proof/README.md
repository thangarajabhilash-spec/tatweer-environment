# Proof log

What we have tested, with whom, and what happened. Misses stay in.

## User tests

Milestone 3 asks for "your working core, tested with at least 2 real people" ([schedule](https://tatweerhackathon.com/schedule)).

| # | Role | Date | Who used the app | Recording | Notes | What we changed |
|---|---|---|---|---|---|---|
| 1 | Pending | | | | | |
| 2 | Pending | | | | | |

**Adding a session**
1. Follow the [test script](milestone3-test-script.md).
2. Copy [tester-template.md](tester-template.md) to `tester-1.md`, `tester-2.md` and so on.
3. Fill in the row above. Use a name only if the tester agreed to it.

Someone who only watched a video or read a report goes under "Expert reviews", not here.

## Expert reviews

None yet.

## Early backcasts

A backcast checks a past planting using only images from before its planting date. These two runs are from 15 Dec 2026. **We estimated both plot outlines and dates from published descriptions, so this is not a validation.**

| Site | Planting date used | Plot under water | Natural stands nearby | Verdict | Seen since | Reading |
|---|---|---|---|---|---|---|
| G-Plot, Indian Sundarbans (21.62 N, 88.39 E) | 1 Jul 2018 | 73% of 22 passes | 0% | Too wet | Strong green cover | **Mismatch.** The tool warned against ground that is now green |
| Abu Dhabi coast (24.54 N, 54.49 E) | 17 Jan 2022 | 46% of 35 passes | 40 to 50% | In range, borderline | No clear gain | **Unclear.** About 60% of the outline was already mapped as mangrove in 2021 |

**What the mismatch suggests.** The ground around the natural stands almost never appeared wet, so the accepted range shrank to nearly zero. Any plot that floods would be called too wet. The outline may also be wrong, or the green cover may not come from the planting. We have not established which.

**Next**
- Ask experts for plots with known outlines and outcomes.
- Decide how the tool should treat a range this narrow.
