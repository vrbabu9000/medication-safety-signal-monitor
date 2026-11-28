# A042 — One as-of date for every tab + analytics on every tab

| | |
|---|---|
| **Date** | 2026-11-27 |
| **Design-thinking stage** | Define → Ideate |
| **Area** | App (design E) + data |
| **Status** | Slices 1–2 built 2026-11-28 (Prototype → Test); slice 3 waiting |
| **Builds on** | [A040](A040-timeline-and-report-rates.md), [A037](A037-design-e-tool.md) |
| **Decisions** | D067 (proposed) |

## Your review (27 Nov, evening)
- The timeline belongs on every tab, not only a separate screen. The date sits next to "Today", and changing or dragging it refreshes fast.
- The chart must draw data only up to the date, not fade the rest.
- Work progress per day must be tracked.
- Think like an analytics tool on each tab: monthly counts, expected range, which drugs are affected.
- AI reader before/after examples in Help.
- Product name as text next to the logo.
- Try adding a drug and check the cost.

## Before / Now / Why
| Before | Now (plan) | Why |
|---|---|---|
| Timeline is one tab; other tabs show today only | One global as-of date in the top bar drives every tab; each number is tagged exact / ≈ / today only | Your ask; honest about what cannot be rebuilt |
| Chart fades weeks after the date | Chart draws only to the date, on fixed axes | Your ask |
| As-of cuts FAERS at quarter end | As-of uses the FAERS publish date | Measured: it showed Q2 data before ≈ 30 Jul |
| Recalls as-of knew only today's 25 open recalls | All 900 recall intervals; open-on-date exact | Measured: 7 shown vs 10 true on 30 Jun 2025 |
| Tabs list items, few charts | Per tab: monthly counts with an expected band, serious share, batch marks, cost per day, source freshness | 4 agent reviews |
| Help says the AI finds other wording | Before/after card with 4 real examples; honest wording | Measured: AI flips 0 verdicts today; synonyms do |

Speed was measured, not assumed: Overview render 1.9 ms, full tab switch 3.3 ms, recalls-open lookup 0.8 ms. Target < 50 ms.

## Result
Plan: [00-PLAN](../02-design-thinking/site-designs-v2/E-tool/analytics-review/00-PLAN.md). Product name added to the top bar (done). Add-drug dry run for tapentadol: 47 FAERS primary-suspect reports, 0 recalls, 14 labels.

## Verdict
Trying (waiting for your go on slice 1).

## Slice 1 result (2026-11-28, your go)
| Built | Measured |
|---|---|
| **As-of date button** in the top bar ("As of · Thu 26 Nov 2026" → amber "Past view" + ↺ Today); popover with slider (12 months), date input (back to 2019), ±1 d / ±1 wk, jumps and events; `?asof=` in the URL | Real mouse drag: ≈ 2 ms per frame; Overview redraw 1.3–3 ms; Timeline 2–15 ms (target < 50) |
| **Overview follows the date**: status, key numbers, formulary grid, highlights, 12-month recall trend; tags Exact / ≈ Approx / Today only in past view | 15 Jul 2026: 1 Class I open, 21 on formulary (100 for 13 drugs), 32 not on label (Q1 file only) |
| **B1** all 900 recall intervals (`asof.js`, 79 KB, from `tools/timeline/asof_export.py`) | 30 Jun 2025: 8 open (10 if the 2 "Completed, no end date" counted open) |
| **B2** FAERS counted from its publish date (Q1 28 Apr, Q2 30 Jul, file time, estimate) | 15 Jul 2026 chart: Q1 bars + hatched "Q2 file out 30 Jul" |
| **B3** chart draws only to the date on fixed axes (no fade); spikes, drug table, selected week obey the date | 3 spikes on 15 Jul vs 8 today |
| **B4** "of 126 active · US" → "of 126 open · 13 drugs" | — |
| **B7** Help: new entry "AI label reader: before → after" (4 real examples) + honest wording in 2 entries; new entry "As-of date" | 37 / 37 AI terms found by word search |
| Product name in top bar; other screens show an amber "This screen shows today" strip in past view | — |
| Help screenshots re-shot (all callouts found); home, timeline, overview-past PNGs refreshed | — |
Screens: [overview-past.png](../02-design-thinking/site-designs-v2/E-tool/overview-past.png), [timeline.png](../02-design-thinking/site-designs-v2/E-tool/timeline.png).

## Slice 2 result (2026-11-28, your go)
New file `analytics.js` (replaces the Recalls, Changes, Cost and Sources renderers); `asof.js` now also carries event id, firm, reason group and label versions (315 KB).
| Tab | Built | Measured on 26 Nov |
|---|---|---|
| **Recalls** | Queue / **Trends** switch. Queue follows the date (past view lists recalls open then, decisions read-only, decided/closed only if done by then). Trends: 6 tiles, **per month vs expected** (36 months, formulary vs other makers, band = median–p90 since Jan 2019, Events / Recall numbers toggle, amber above range), **which drugs × 12 months** heatmap, **why** (reason groups) + top firms | 25 open on formulary, 126 for 13 drugs; expected 1–3 events a month; median 442 days open; Class I 251 days to class (II 37) |
| **Changes** | Rebuilt from source dates (B9): last-30-days tiles, **changes per month** (24 months: recalls reported, ended, label versions), feed with filters (recalls, labels, FDA actions, loads) | 30 days to 26 Nov: 0 recalls reported, 1 label version, 1 FDA action, 14 loads |
| **Cost** | **Cost per day** stacked by stage + running total; tiles and loads list follow the date; failed vs no-change split (B8) | Raw 4,107 · Clean 2,045 · Ontology 3,097 · AI 4,096 · Checks 750 compute-s (estimate); 8 failed · 5 no change |
| **Sources** | Status from pulls by the date; 5th source "Drug products"; **Next expected** column; **data age per source** strip (8 weeks) | 3 of 5 overdue; FAERS Q3 2026 file expected ≈ 30 Oct (estimate) and not loaded |
Redraw time on every screen and date: 0.8–8 ms. 14 screens × 3 dates: no errors. Help: 7 new entries (recall trends, expected range, which drugs, why, last 30 days, changes per month, cost per day, data age) and 2 updated; Help screenshots re-shot, all callouts found.
Unit choice (you did not pick): **events** by default, recall numbers one click away (D068).
Screens: [recalls trends](../02-design-thinking/site-designs-v2/E-tool/s2-recalls-trends.png), [recalls past](../02-design-thinking/site-designs-v2/E-tool/s2-recalls-past.png), [changes](../02-design-thinking/site-designs-v2/E-tool/s2-changes.png), [cost](../02-design-thinking/site-designs-v2/E-tool/s2-cost.png), [sources](../02-design-thinking/site-designs-v2/E-tool/s2-sources.png).
