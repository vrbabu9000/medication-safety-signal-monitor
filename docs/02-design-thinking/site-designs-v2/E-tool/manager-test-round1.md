# Manager test, round 1: Medication Safety Monitor (E-tool)

Tester lens: 💼 healthcare manager (pharmacy services director, not a pharmacist). Date: 27 Nov 2026. Screens covered: overview, recalls, signals, changes, report, cost, the load map for `ab1cdf7f` (most expensive load), help, sources.

## 1. Reading the Overview in 15 seconds
What I understood: there are 2 urgent (Class I) recalls (morphine syringe, fentanyl patch) that need a stock check today. 25 recalls touch our formulary. The data is 16 days old.
What I could tell my boss: "Two urgent recalls today. The data feed is stale, so the tool runs by hand right now."
How sure: about 70%. The red block is clear. The right-hand "Highlights" column is not.

## 2. Insights
**Got:**
- The urgent recalls, with a due date, and which drugs they affect.
- Opioids carry more recalls than GLP-1 drugs (16 vs 9).
- One FDA action (eye nerve damage with semaglutide) is not on the label yet.
- The data is stale: 2 of 4 sources are overdue.
- The team's progress: 1 of 61 items decided.

**Wanted but could not find:**
- A trend over time: are recalls or open items going up or down week to week?
- Workload and owners: who is assigned, what is overdue per person, how long a decision takes.
- Cost in dollars or per month. Only "compute-s" is shown.
- Any outcome: did the tool catch something earlier than our current process?

## 3. Confusing labels
- "≥ 29×": the "?" explains it ("IC025"), but that is still jargon for me.
- "Compute-s": the glossary fixed it ("no dollar price"). It still does not answer "is this cheap?"
- "Last load 10 Nov · 16 d" (top bar) vs "Last load ≈ 129 · 18 Nov" (H5 and Cost). These conflict, and the "?" did not settle which one is right.
- "H1 … H7" codes, shown in the order H5, H7, H6. These are internal codes with no meaning to me.
- "Read with care", "Reviewer mark", "Example": the "?" partly helps.
- "✓ 21 d" in green on Sources: green next to "21 days" reads like a contradiction.

## 4. Cost screen
- **Most expensive load:** yes. 4 Nov 21:41, about 1,203 compute-s, run by hand, "Top cost" tag.
- **Pipeline behind it:** yes. "Labels: AI reader".
- **Did incremental save money?** I cannot tell. The costliest pipeline overall (4,096) is an incremental one. Incremental pipelines total about 8,068 against about 6,027 for full rebuilds. Nothing shows a before/after comparison.
- **Pipeline map:** the columns read well. The 30+ grey crossing lines are spaghetti, and box names are cut off ("Labels: match to produ…").

## 5. Productivity
- Red badges as "unopened urgent items": this makes sense. But the counts change between screens (Overview shows 4, then 3), which erodes trust.
- "Reviewed today 0" next to "Decided 1/61 Example": the "Example" tag makes me doubt the number is real.
- The queue works for one person. It does not show team capacity or owners.

## 6. Visual quality: 7/10
1. Big empty white space below the formulary and Highlights panels. The page looks unfinished.
2. Hierarchy: the Highlights numbers (≈ 4,096) look as important as the patient-safety items. Cost does not belong on the safety front page.
3. Colour noise: amber triangles appear on almost every row, so "warning" stops meaning anything. A dark toast stays on top of every screen.

## 7. Top 5 fixes (ranked)
1. Use one "last load" date everywhere (top bar, H5, Cost), and say "data refresh" vs "rebuild".
2. Add a cost-savings line: incremental vs full, before/after for the same pipeline, in compute-s and approximate dollars.
3. Add a 4–8 week trend strip (open, decided, overdue) for a manager view.
4. Move cost Highlights off the Overview. Replace H-codes with plain labels.
5. Cut amber overuse (only real exceptions) and fill or shrink the empty panels. Calm the pipeline-map lines (show only the lines that ran).
