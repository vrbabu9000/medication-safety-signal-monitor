# A037 — Design E: a tool, not a report (generated wording, new visual system, queues, cost drill-down, help)

| | |
|---|---|
| **Date** | 2026-11-27 |
| **Design-thinking stage** | Prototype → Test |
| **Area** | App |
| **Status** | Trying: built, manager-tested and evaluator-reviewed (round 1) |
| **Replaces** | [A036](A036-merged-design-manager-view.md) design D as the base (D kept as history) |
| **Decisions** | D062 (generated text), D063 (unread / reviewed, proposed) |

**Open:** [design E](../02-design-thinking/site-designs-v2/E-tool/index.html) · [home 1440](../02-design-thinking/site-designs-v2/E-tool/home.png) · [home 1280](../02-design-thinking/site-designs-v2/E-tool/home-1280.png) · [copy rules](../02-design-thinking/site-designs-v2/E-tool/UI-COPY-RULES.md) · [notes](../02-design-thinking/site-designs-v2/E-tool/NOTES.md) · [manager test](../02-design-thinking/site-designs-v2/E-tool/manager-test-round1.md) · [evaluator](../02-design-thinking/site-designs-v2/E-tool/evaluator-round1.md)

## What changed
| Before (D) | Now (E) | Why |
|---|---|---|
| Prose written by Claude: "2 high-risk recalls affect our drugs.", "What the data tells us", "Decisions for you" | Labels and numbers only. Every changing value comes from `buildSummary()`: status rule S1, highlights H1–H7, queue Q1, badge B1. No "our/we/you"; ≤ 6 words a line; long text only in "?" and Help | You: "the data summary is something you write… this is a tool" |
| IBM Plex Sans, ad-hoc spacing | Inter (tabular numbers); type scale 12/13/14/16/20/28/40; 8-pt spacing; one card pattern | You: "better font, spacing, labelling" |
| Colour by habit | 60/30/10: slate neutrals / navy rail / blue accent for interaction only; red / amber / green for status only, each with text, fill and border steps and a shape; a separate one-hue teal scale for cost. All text pairs ≥ 4.5:1 (checked) | You: "proper colour theory" |
| No progress per queue | Queue bar on Recalls and Side effects: Unread · Reviewed today · Decided n / N + progress bar; Mark all read | You: "productivity tool" |
| No notifications | Red rail badges (Overview, Recalls, Side effects, Changes) count urgent items not yet opened, and count down on open; dot on unread rows; toast "1 new since last load" | You: "notifications 1, 2, 3 in red that reduce once checked" |
| "?" only on some items | "?" at the top left of every major header; popover = 1–2 lines + **Learn more →** Help guide (quick start, screen guide, FAQ, glossary, sources), one `HELP` object | You: "help on every major header + link to a detailed guide" |
| Cost = by-day and by-cause tables | Cost screen: last load, total, costliest load, costliest incremental pipeline, wrote-nothing; Loads list (sort by cost, Top cost tags, filter new data / by hand); each load opens a pipeline map (Raw → Clean → AI → Ontology → Checks), cost-shaded nodes, ↻ incremental marks, per-pipeline table; Pipelines-all-loads table | You: "which load was expensive, which ontology diagram, which incremental pipeline" |
| — | Drugs → + Add drug (mock) | You: "can a user add a drug" → [A038](A038-add-a-drug.md) |

## Facts the cost module surfaced (from the 26 Nov ledger, 75 loads)
- Most expensive load: 4 Nov 21:41, ≈ 1,203 compute-s, one pipeline: **Labels: AI reader** (incremental), rebuilt by hand.
- The 3 most expensive loads are all the AI reader rebuilt by hand. Across all loads it is the costliest pipeline: ≈ 4,096 over 9 runs (29% of 14,095).
- Last load: 18 Nov 23:19, 5 ontology pipelines, ≈ 129, wrote nothing (the R1 write-on-change runs).
- 13 pipeline runs wrote nothing, ≈ 445.

## How we tested it
- Screenshots of every screen at 1440×900; home also at 1280×800.
- Copy audit: no "our/we/you" in the page. Contrast: 16 pairs, all ≥ 4.5 after one fix (mid-teal lightened).
- 💼 Manager persona and 🧐 Evaluator (round 1), then a fix round. See below.

## Round 1 test → fixes (same day)
| Finding | Source | Fix |
|---|---|---|
| "Incremental" tag = has the `@incremental` decorator, not what the code does (AI reader and labels pull rewrite all rows) | 🧐 #1, checked in code | 4 honest types read from the code: **Skips if unchanged** (labels pull, app objects), **Cached** (AI reader), **New data only** (FAERS state), **Full rebuild**. Help rewritten |
| Two "last load" dates (10 Nov chip vs 18 Nov run) | 💼 #1, 🧐 #2 | Chip = "Newest data pull" (from loads with new source data); Cost "Last load" says "no new data" |
| Cost on the safety front page; H-codes shown | 💼 #4 | Cost highlights moved to Cost; codes only in a tooltip; added "Oldest open recall" and a recall-by-month trend |
| No savings proof, no $ | 💼 #2 | Savings card: runs that skipped writing (measured) + monthly model 43,000 → 24,500 (labelled Model); "$ per 1,000 compute-s" box converts with your contract rate (no invented price) |
| Amber everywhere | 💼 #5 | "Read with care" is now a grey ⓘ, amber only for due items and FDA action; Sources "✓ Within cycle · 21 d" |
| Map "spaghetti", cut names | 💼 #5 | Only lines touching pipelines that ran; wider nodes |
| Badge count jumped 4 → 3 on opening a screen | 💼 #5 | Items are read only when clicked; queues open on "Select an item · Open first unread" |
| Typed-in numbers | 🧐 #3 | Filter counts, overdue chip, data-pull dates computed; 126 nationwide kept as a named constant with its source |
| "Affects us / Not us" | 🧐 #5 | "Affects stock / No match" |
| 21 runs at default rate hidden | 🧐 #6 | Shown under "Since 4 Nov"; explained in Loads help |
| Morphine "1 Class III" clipped to "1 Class I" | 🧐 #7 | Recalls cell wraps |
| Empty help entries | 🧐 #8 | All filled |

**Still open:** NAION FDA notice link (date not verified here, shown as "Source link to add"); a 4–8 week trend of open / decided needs real case history; team owner and workload view (💼); why the AI reader rebuilt 9 times (🧐: check prompt-version history).

## Verdict
Trying. Round 1 fixed; ready for your review.
