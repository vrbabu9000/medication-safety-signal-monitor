# Manager test, round 4: Medication Safety Monitor (E-tool)

Tester lens: 💼 healthcare manager (pharmacy services director, not a pharmacist). Date: 28 Nov 2026. Screens: overview, chrome, recalls, changes, cost, cost-loads, cost-load, sources. Compared with [round 1](manager-test-round1.md).

## 1. Overview in 15 seconds
- Understood: 2 urgent (Class I) recalls are due today (fentanyl patch, morphine syringe). 25 recalls touch our 13 drugs. 36 side effects are not on the label. Nobody has reviewed anything today. The data is 16 days old and 3 of 5 sources are overdue.
- I would tell my boss: "Two urgent recalls need a stock check today. The feed is 16 days stale, so treat everything else as last month's picture."
- How sure: 80% (up from 70%). Highlights now talk about safety, not cost. One date ("10 Nov · 16 d") is used everywhere.
- Still a jolt: "A bone cancer ≥ 29×" next to morphine. Without a plain line I read it as "morphine causes bone cancer".

## 2. Cost screen: 3/5
- Is it cheap? Yes, but I had to hunt. The answer ("≈ $0.116 for all loads since 4 Nov") sits in the top-right corner. The big tiles still default to compute-s.
- "Placeholder rate" and "Cloud floor · not a Foundry price" are honest. Good. I still cannot say "this costs us about $X a month" to finance.
- Tile insight lines, one by one:

| Tile | Insight line | Clear to me? |
|---|---|---|
| Last load ≈ 155 | ▲ 1.9× typical · no new data | Yes. "Paid more, got nothing." But which load, which date? |
| Since 4 Nov ≈ 8,343 | ≈ 10,882 a month so far | Half. A month of what, compute-s? Projection or actual? |
| Costliest load ≈ 401 | FDA side-effect reports · ▲ 5.0× typical | Yes. |
| Costliest pipeline ≈ 1,182 | Labels: AI reader · 14% of all | Yes alone, but the AI card below says "33% of all, with model". Which is it? |
| Runs with no result 13 of 121 | 5% of cost spent | Mostly. "No result" = failed or skipped? Savings card says 8 failed, 5 no-change. Say that here. |

- Biggest confusion: "Since 4 Nov ≈ 8,343" (pipelines) vs "All project compute Total ≈ 4,953, Pipelines ≈ 1,703". Pipelines cannot be 8,343 and 1,703 at once. The windows differ (4 Nov vs 10–27 Nov) and one is "estimate", one "exact", but I only work that out by squinting. This kills trust in every cost number.
- "Pipelines only 34% of it": I do not know what "screen queries" or "indexing" are, or whether I can cut them.
- "Loads 75" here vs "Data loads 14" on Changes. Same word, different counts.

## 3. Date control: 4/5
- Yes, I would know it can change. Blue border, calendar icon, ▾ and arrows all say "click me". Static "Schedule: Manual" now looks static. Clear win.
- Gap: two dates sit side by side ("Newest data pull 10 Nov" and "VIEW DATE 26 Nov"). I am not sure what changes if I pick 15 Nov: the data, or only the "days old" counts? A short tag under it would help.

## 4. Pull now: would use, would not yet trust
- Five identical buttons, no cost, no sign it is practice mode in the table itself. I would hesitate to click.
- I need to see, before I confirm: what it pulls, about how long, about how much ($ and compute-s), what it will change on screen, and a clear "Practice: nothing really runs" label. After: did it work, what is new.
- A "Pull all overdue (3)" button would match how I think: "fix what is late".
- Small: "Site ↗" wraps onto two lines; "21 d" wraps with "d" alone below.

## 5. Fixed since round 1 / still open
| Round 1 issue | Now |
|---|---|
| Conflicting "last load" dates | Fixed: one date (10 Nov · 16 d) on top bar, Key numbers, Highlights |
| No dollars | Fixed in part: $ switch + placeholder rate. Not yet a monthly $ line |
| No incremental savings proof | Fixed in part: "write only changes −43%", but tagged "Model", not measured |
| No trend | Fixed in part: recall/changes per month. Still no open/decided/overdue workload trend |
| Cost on Overview, H-codes | Fixed |
| Empty space on Overview | Fixed |
| Pipeline-map spaghetti | Fixed: only lines that ran, names readable |
| Badge counts change between screens | Open: Overview badge 4 on Overview, 3 on Recalls/Changes |
| "Example" tag on Decided 1/61 | Open: still makes me doubt the number |
| "≥ N×" jargon | Open |
| Amber overuse | Open: amber on most "Next step" cells, Sources rows, Recall list |
| Owners / team capacity / outcomes | Open |
| Green "✓ 21 d" | Better: "Within cycle" added; layout wraps |

## 6. Top 5 fixes (ranked)
1. **Cost, top cards:** make the two pipeline totals agree or say why. Put the window in the label: "Pipelines, 4–26 Nov (estimate) ≈ 8,343" and "All compute, 10–27 Nov (exact) ≈ 4,953". Or show one window for both.
2. **Cost, Unit and price:** lead with the money answer in big type: "≈ $0.12 so far · ≈ $0.16 a month at placeholder rate". Make "$" the default for managers.
3. **Sources, Pull now:** add a "Practice" tag on the column header and a confirm box: "Pull Drug labels? Runs 3 pipelines · ≈ 140 compute-s · ≈ $0.002 · Practice: nothing really runs." Add "Pull all overdue (3)".
4. **All screens, red badges:** one count per queue that never changes between screens. Overview badge = sum of the queue badges, stated in its "?".
5. **Overview, side-effect column:** replace "≥ 29×" with plain words: "reported far more often than expected (29×)" in the popover, and add "reports, not proof" under the column title so "A bone cancer" does not read as cause.
