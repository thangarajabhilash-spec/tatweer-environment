# User feedback and what we learned

Four people tested Tidewise on 15 December 2026, in recorded video calls of 11 to 26 minutes. Three of them used the app themselves.

**In short:** people understood the idea and liked the link from planting site to carbon credits. They struggled with our labels and colours. One tester's plots failed, which led us to a real fault in how we chose satellite images. We fixed it the same evening.

**What this does not show:** whether our verdicts are right. No tester checked a planting whose outcome they knew.

## Who tested it

| Tester | Background | Connection to the team | Who used the app | Length |
|---|---|---|---|---|
| 1 | Ecologist. Three years in the Andaman Islands, including mangrove plot monitoring | **Close personal connection to the team lead** | A team member, with the tester directing and asking questions | 22 min |
| 2 | Product Designer | **Colleague or contact of the team lead** | The tester | 11 min |
| 3 | Social worker. Four years in the Andaman Islands on waste, water and livelihoods. No mangrove planting experience | None before this | The tester | 26 min |
| 4 | Five years in the development sector, about four on environmental work. Has worked in the Andaman Islands. Limited mangrove knowledge | None before this | The tester | 21 min |

All four agreed to share their words, but not their names, so the recordings are not linked. Quotes come from automatic transcripts, with filler words removed.

None of them is a developer, planting contractor or carbon project proponent, the users we built this for. Only Tester 1 has worked directly with mangroves, and they are not independent of the team.

## What worked

- **Linking a site to funding.** Tester 3 called credits "my favorite part". Tester 4 called it "a good end to end sort of a solution where you can figure out the location where you want to do the plantation and get the funding for it."
- **Making carbon credits less closed off.** Tester 3 finds the sector "kind of opaque". Tester 4 said of the credits steps that most environmental NGOs and people on the ground "don't know all of this".
- **Asking for a site walk.** Tester 3 liked the amount of "ground truthing", such as ground type and wave exposure.
- **Overall.** Tester 3: "quite a usable platform". Tester 4: "it sounds to be something that will be useful". These are kind words at the end of a call, not a commitment to use it.

## What went wrong

| What happened | Tester | What we learned | Status |
|---|---|---|---|
| Two plots in the Andaman Islands failed. The tester asked, "Is it something because of my internet?" | 3 | At least one failed for lack of clear satellite images. We were rejecting images with cloud anywhere in the scene, even when the plot was clear | **Fixed** |
| The message said "Failed" and offered "Try again", which could not help | 3 | A limit of the method must not look like a crash | **Fixed.** It now says "Too cloudy to judge" |
| A third plot was 1,331 ha, over our 500 ha limit | 3 | Show the size and the limit while drawing | Open |
| A message about an earlier plot stayed on screen | 3 | Clear old messages when the user moves on | Open |
| "No natural stands nearby" was labelled only "High". "This is a little confusing" | 2 | Say "High risk", and why | Open |
| "I thought the green one here meant it's a good spot" | 4 | Green marks natural mangroves on our map, but people read it as "plant here" | Open |
| "Why is this all red?" on a new project in India | 4 | The map opens on the Abu Dhabi desert, whatever region was chosen. We think this is what they saw | Open |
| "Tidal flooding" and "fouling" were unclear | 1 | Explain terms where they appear | Open |

## What they asked for

| Request | Tester | Our view |
|---|---|---|
| A beginner's guide to carbon credits, with terms such as Gold Standard explained | 3 | **Do next.** It matches what Tester 4 said about NGOs |
| Type in GPS points instead of drawing | 1 | **Do next.** Field teams already carry GPS |
| A sentence or two on each species' habitat | 1 | Do next, small |
| Say why a result is good or bad | 1 | Partly done. Results show the numbers behind them, in language that is still too technical |
| A place for local knowledge | 1 | Later |
| Check how many past plantings would have failed these checks | 3 | **Our most important test.** It needs real plot boundaries and survival counts |
| Use the same idea for planting on land | 4 | Not now. The method depends on tides |

## The main lessons

1. **Testing found a fault we had missed.** We had put the Andaman failures down to clouds. Our own filter was part of the cause. At one site there, clear images went from 16 to 32.
2. **The fix has a limit.** The three Andaman spots we re-checked now get past the clouds but still get no verdict, because they are already forest and leaves hide the water. [Details](../docs/backcast-sites.md#cloudy-sites).
3. **NGOs and community groups may be a user group we overlooked.** Testers 3 and 4 both raised it. Tester 3's concern was that restoration money "is not coming into the people's hand who are living and taking care of these mangroves". Two people are a lead, not proof of demand.
4. **Something similar exists on land.** Tester 4 once worked at an NGO with a mapping tool for choosing watershed and planting sites. They said it did not link to credits, and they had not heard of one for mangroves.
5. **Experts may need this less.** Tester 1 said many field scientists already judge sites by intuition. The value may be greater for teams without that experience.

## What we still do not know

- **Are the verdicts right?** We need past plantings with real boundaries, planting dates and survival counts.
- **Would our intended users use it, or pay for it?** We have not tested with any of them.
- **Would these testers use it for a real decision?** We did not get a clear answer.
- **Does it work well in Abu Dhabi for someone who knows the coast?** Nobody with local planting experience has tried it.

Next, we will test with someone who has planted mangroves in Abu Dhabi, and ask how a site turned out before showing them our verdict.

## Later session: a sustainability consultant (18 December)

Tester 5 is an Assistant Manager in EY's Climate Change and Sustainability Services (CCaSS) practice, which does carbon offset work for clients. They have worked in the UAE and advise clients in the Middle East and the UK. They ran a check themselves in a 31-minute call. We had no connection to them before: we contacted them cold on LinkedIn. [Full notes](tester-5.md).

This is the first tester from the people who do this work today: their practice advises companies on carbon offsets, including in the Middle East. That makes them close to two of our user groups, consultants and the companies they serve. Their points were about the business more than the screens:

- **Size the niche.** They asked what share of carbon credit projects are mangrove planting, and we could not answer.
- **Gulf buyers want turnkey help.** Their Middle East clients "have the money, but they don't have the actual tech or skill", and want someone to do the work for them. That points to a tool plus a service, not software alone.
- **Standard flood maps.** Risk assessments they see use 100-year flood zone maps, which we do not show.
- **Nearby markets.** UK Biodiversity Net Gain, and in India, afforestation linked to construction. They named AiDash as a company to study.

They called it "just a starting phase" with "good advantage for the clients", and offered to bring future client needs to us. That is an offer of introductions, not a commitment.

## What all five sessions changed: from a site check to a connected project tool

Three testers, independently, put the gap somewhere other than the map:

- **Tester 3** called the carbon sector "kind of opaque" and asked for a beginner's guide.
- **Tester 4** said most environmental NGOs and people on the ground "don't know all of this" about the credit steps.
- **Tester 5** said Gulf clients "have the money, but they don't have the actual tech or skill", and want someone to do the work for them.

None of them asked for a better flooding verdict. They asked, in different words, for the procedure and the paperwork to be handled. So on 19 December Tidewise became a carbon project tool in three connected steps: **derisk** the site, **document** it on the registry's templates, and **run the workflow** to issued credits. Each step feeds the next, so a figure in a document points back to the satellite run or site walk it came from, and each workflow step points to the document it needs.

**What this rests on:** three conversations, not a market study. One of the three, at EY's climate change and sustainability practice, works where carbon offset projects are advised on today; none has taken a project through validation themselves. The next test is with someone who has taken a project through validation.
