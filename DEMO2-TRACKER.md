# 🗺️ Demo 2 tracker — one glance

_Updated: 2026-11-18 · Compass v59 · Full plan: [demo2-plan-v1](docs/10-delivery/demo2-plan-v1.md) · Feedback: [Demo 1 note](docs/03-meetings/2026-11-09-demo1-boss-feedback.md) · Hours: [BACKLOG](docs/10-delivery/BACKLOG.md)_

**Goal:** at Demo 2 you can answer, from the screen and from memory, *what it costs, why each number is right, and how the officer works through her morning.*

## The 6 milestones (M = milestone, done when its gate passes)
| M | Name | In plain words | Answers feedback point | Status |
|---|---|---|---|---|
| **M1** | Trust | Make every number defensible. Find the weird PRR, explain it, rank so small counts can't top the list | 3 · PRR outlier (Etter) | 🟢 Built · teach-back parked |
| **M2** | Cost | Find the compute logs, cost what one data change reruns, cut waste | 1 · logs & cost per change · 4 · DE cost thinking | 🟢 Built · teach-back parked |
| **M3** | Workflow | Research how a pharmacy safety officer really works, before designing the screen | 5 · workflow-first UI | 🟢 Design approved: **Morning Run** v2.1 (D056 accepted 2026-11-18) · teach-back optional |
| **M4** | Ontology | Walk through every ontology choice; try 1–2 refactors that cut cost, measured | 2 · ontology in depth + refactor | 🟢 Gate passed: walk-through + cost per type ([diagram 47](docs/diagrams/png/47-ontology-cost-v1.png)); **R1 built + measured**: no-change rebuild → 5/5 jobs Aborted, 0 new versions, jobs 10–19 s vs 31–38 s (O7); next-day indexing check pending · R2/R3 next |
| **M5** | UI | New worklist screen (React + OSDK, or Workshop v2): colours, "2 of 126 reviewed", critical flags, "?" help, outlier / cost / lineage panels | 5 · workflow-first UI (+ shows 1 and 3 on screen) | 🟡 **Slice 1 built + tested live** ([A027](docs/05-approaches/A027-morning-run-react-v1.md)): scan list (29 items) → cards → decisions VALID in practice mode → batch (52) → finish + P&T packet; Under the hood live (7 calls · 194 objects · 3.5 s). **Slice 2 (11-19):** D052 props on Signal + SDK 0.2.0 + outlier check row **live on all 5 signal cards** (IC025 in words; sender share explained); 4 UI concepts rejected by you (crammed) → A028 dropped, D058 withdrawn → **design rules v1 + 6 wireframes** ([A029](docs/05-approaches/A029-wireframes-v1-calm.md)), → **calm v1 prototype** (W1 + W3 in colour, [A030](docs/05-approaches/A030-calm-v1-morning-check.md)): 0 clicks to her 3 answers, 1 click per decision, 0 red on a quiet day. **Workflow agreed (11-25, D059):** [workflow + expectations v1](docs/02-design-thinking/tool-expectations-and-workflow-v1.md): cases, not a daily inbox; earlier designs stay paused. [Screen inventory v1](docs/02-design-thinking/screen-inventory-v1.md): 9 screens, 7 need a Case object. **Case object sized + spike C0 passed (D060 accepted, [A031](docs/05-approaches/A031-case-object.md)):** ≈ 13 h, replaces R3; one Action creates Case + step with a shared id from our app. **C1/C2 done (D060 v2):** MSSM Case saved, edits-only, 4 links. **C3 done (2026-11-26):** 6 case Actions saved. **C4 done:** SDK 0.4.0, Open = VALID in practice mode. **C5 done:** case data layer + 16 tests. **C6 done:** recall (7 steps) + signal (5 steps) lifecycles saved on TEST cases. Wireframes S1/S3/S5 dropped (A032). **3 colour site designs** ([A033](docs/05-approaches/A033-site-designs-v1.md), [compare](docs/02-design-thinking/site-designs-v1/index.html)), waiting on your pick. **Round 2 (A + C kept, B parked):** [UI spec v2](docs/02-design-thinking/site-designs-v2/UI-SPEC.md) (standard UI fonts, one word list, research-backed) → [A v2](docs/02-design-thinking/site-designs-v2/A-shift-board/index.html) + [C v2](docs/02-design-thinking/site-designs-v2/C-formulary-matrix/index.html) on the full live lists ([A034](docs/05-approaches/A034-site-designs-v2.md)); **round 3** (true freshness, real ledger) + 💊 [persona test](docs/02-design-thinking/site-designs-v2/persona-test-round3.md): pick A base + C grid; waiting on you. Next: C7 cost check (2026-11-28) → persona click test → colour → React → C5–C7 → wireframes S1/S3/S5, then T5.5 |
| **M6** | Demo | New story, cue card, deck, red-team drill, 2 rehearsals | 7 · much stronger Demo 2 | 🔴 Not started |

Order (changed by you, 17 Nov): M1 → M2 → **M3 → M5 design + OSDK check** → M4 → M5 wiring → M6. Each M ends with a **teach-back** (you explain it in 2 minutes).

## What each M has produced so far
| M | Key results | Decisions |
|---|---|---|
| M1 | Outlier = Fentanyl · Anaesthetic complication neurological, PRR 89,943, 244 reports from one sender. Now ranked by IC025; 12 single-source clusters shown, not ranked; NAION still #2 | D052 |
| M2 | **Per-load compute ledger ([A035](docs/05-approaches/A035-compute-ledger.md)):** 🟢 **built**: `/ledger` = 121 loads since 4 Nov ≈ 14,100 compute-s (calibrated estimate), by day and cause, 13 wrote nothing; no schedules (builds by hand). Next: S4 accuracy test with C7 (28 Nov). Logs: Resource Management + dataset History + our run log. Per change: FAERS ≈ 1,340 compute-s, DailyMed ≈ 1,275. Monthly ≈ 43K → 24.5K. Incremental measured: Foundry is 96–99% fixed cost, so full rebuild stays | D053 (L1), D054 (L2), D055 (run log) |
| M5 | **Fix round 2 (28 Nov):** ✅ 9 persona fixes: since-yesterday answer, loads out of feed, lawyer / reason-for-use flags + cleaner top rows, reports-not-proof, $ default, badge hovers, recall lots + NDC + class date, report source links, one date ([A045](docs/05-approaches/A045-insight-tiles-and-date-control.md)) | D069 v2 |
| M5 | **FAERS analytics → Foundry (28 Nov):** ✅ live: 4 datasets built in `pipelines_clean`; F-A3 286/286 locally, Foundry check 9/9 (Σ 74,580, semaglutide 20 Apr 7,725, 8 spikes / 4 batches); tie-order bug fixed | — |
| M5 | **Insight tiles + date field + persona round 4 (28 Nov):** Cost = label → value → insight, unit switch; date = bordered field with ‹ › ([A045](docs/05-approaches/A045-insight-tiles-and-date-control.md)). Persona: [manager](docs/02-design-thinking/site-designs-v2/E-tool/manager-test-round4.md) Cost 3/5, date 4/5; [safety officer](docs/02-design-thinking/site-designs-v2/E-tool/safety-officer-test-round4.md) "since yesterday" + weak side-effect rows open | — |
| M5 | **Foundry check (28 Nov, read only):** ✅ weekly view inputs in Foundry = prototype, 8/8 counts equal (SQL console, nothing saved). Build in Foundry (F-A1–F-A3, ≈ 5 h) on your go | — |
| M5 | **Cost $ + Pull now (28 Nov):** Cost opens with Unit and price (compute-s, $0.05/compute-h placeholder) and $ on every number (A044); Sources ↻ Pull now with estimate + practice run (A043); Drugs weekly view checked (13/13 totals, 4 weeks recounted). Foundry: most inputs exist; outcomes + indications need new clean outputs | D071, D072 |
| M2 | **Ledger recalibrated (28 Nov, D070):** ✅ one rate 1.53 per job-second → ≈ 8,343 since 4 Nov (−41%); costliest load FAERS pull ≈ 401; AI reader ≈ 1,182. Design E Cost: All project compute (exact, 10–27 Nov). Out-of-sample check on next read (T1.8) | D070 |
| M2 | **C7 + ledger test (28 Nov, read only):** ❌ ledger +28% vs Foundry for 10–27 Nov (1,703 exact vs 2,181), 5/27 datasets within ±15%. Cause: calibrated on per-dataset rows that include data health; Foundry charges a steady ≈ 1.5 compute-s per job-second. Fix D070 proposed (one Transforms-only rate; 21/27 in sample). Case 157 / Triage 181 compute-s: ≈ 110 re-index per edit day. Pipelines = 34% of project compute | D070 |
| M5 | **Round 3 slice 3 built (28 Nov):** Side effects Queue + Trends (serious share, reporter mix, spike weeks by sender, possible duplicates 17 of 36, merged names), Drugs (13-drug table, report profile, new in Q2), Report follows the date; B5 + B6 fixed in the prototype; all round 3 must items done | D069 |
| M5 | **Round 3 slice 2 built (28 Nov):** Recalls Trends (expected band, drugs × months, reasons), Changes from source dates, Cost per day by stage, Sources freshness + next expected; all follow the as-of date; slice 3 (Side effects, Drugs) waiting | D068 |
| M5 | **Round 3 slice 1 built (28 Nov, [A042](docs/05-approaches/A042-as-of-date-and-tab-analytics.md)):** as-of date in top bar drives Overview + Timeline (≈ 2 ms per drag frame); recalls exact from 900 intervals; FAERS by publish date; chart draws to the date; Help AI before → after (4 real examples); slices 2–3 waiting | D067 accepted |
| M5 | **Design E round 3 plan (27 Nov, [A042](docs/05-approaches/A042-as-of-date-and-tab-analytics.md)):** one as-of date for every tab, analytics per tab, 9 bugs (DQ47–DQ53), AI before/after examples; must ≈ 42 h in 3 slices; waiting for your go | D067 proposed |
| M5 | **Design E round 2 (27 Nov, [A039](docs/05-approaches/A039-interaction-states-and-help-guide.md)–[A041](docs/05-approaches/A041-ai-reader-cost-and-rate-unit.md)):** whole-box hover in each box's own hue; "?" after titles; detailed Help guide with annotated screenshots + live tour; **Timeline** (as-of slider, weekly reports + recall lane, spikes, report rate per drug and side effect; Foundry transform ≈ 95 compute-s per FAERS load, estimate); Add drug v2 (RxNorm search, cost first) | D064–D066 |
| M2 | **AI reader cost (27 Nov):** Claude Sonnet 5.5 via AIP; pipeline ≈ 4,096 + model tokens ≈ 2,310 (measured) ≈ 6,400 compute-s; 9 runs all by hand (3 model, 5 cached, 1 failed); cache −80%; rate box now $ per compute-hour | D064 |
| M5 | **Design E (27 Nov, [A037](docs/05-approaches/A037-design-e-tool.md)):** a tool, not a report: text generated from data (D062), unread badges + reviewed today (D063), "?" + Help guide, Inter + 60/30/10 colours (all text ≥ 4.5:1). 💼 7/10 → fixes; 🧐 numbers all match data | D062, D063 |
| M2 | **Cost drill-down (27 Nov):** 75 loads (121 runs) listed by cost with a pipeline map each; costliest load 4 Nov 21:41 ≈ 1,203 = AI reader rebuilt by hand; AI reader = 29% of all compute; types read from code | A037 |
| M5 | **Design D (27 Nov, [A036](docs/05-approaches/A036-merged-design-manager-view.md)):** A + C merged, written for a healthcare manager: 5 key figures, 13-drug grid, 5 insights, 2 decisions, How it works. Waiting on your review | D061 |
| M3 | Research + [journey map and scored features](docs/02-design-thinking/officer-journey-and-features-v1.md): her morning is a queue; Must F1–F10 ≈ 18.5 h. **Now:** [Morning Run v2.1](docs/02-design-thinking/screen-layout-v2-morning-run.md): scan list → one card at a time → decide → finish (P&T packet) + **Under the hood** (cost incl. this session, left-out ledger, health) ([wireframe 46](docs/diagrams/png/46-morning-run-v1.png)). Superseded: persona test 1 → [layout v1](docs/02-design-thinking/screen-layout-v1.md): **Today page shows rows, not counts**; drawer = source → why this number → decision; counters only on real work; one freshness line; cost on its own page ([wireframe](docs/diagrams/png/45-today-wireframe-v1.png)) | **D050 + D056 accepted** · A024, A025 |

## Open "on-screen" debts (Etter / boss will look at the screen)
- Outlier badges and "why is this number big" trace → M5 (needs D052 properties on Signal)
- ✅ Cost panel (this session + 30 days + per change) and Left-out ledger: in the app (A027)
- ✅ Colours with words, critical first, counters on the scan list · "?" help still to add

## Facts that shaped the design
- Only 25 of 126 active recalls match our products; 45 of the other 101 had no readable NDC; 4 are Class I (local)
- 883 of 1,952 signals are not ranked: 596 not clinical, 184 mostly mass reports, 98 maybe in label, 5 one company

## Parked for you
- Teach-back M1 (T3.L): script in [A021](docs/05-approaches/A021-outlier-handling-robust-ranking.md#teach-back-2-minutes) — say _"Quiz me for the M1 teach-back"_
- Teach-back M2 (T1.L): script in [A022](docs/05-approaches/A022-compute-cost-observability.md#teach-back-2-minutes-t1l) — say _"Quiz me for the M2 teach-back"_
- Commit: nothing committed since v45

## Codes you'll see in replies
| Code | Means |
|---|---|
| M1–M6 | Milestones above |
| T1.x · T2.x · T3.x · T4.x · T5.x · T6.x | Tasks inside M2 · M4 · M1 · M3 · M5 · M6 (numbering from the old workstreams W1–W6) |
| T#.L | That milestone's teach-back |
| F1–F15 | Screen features in the [scored list](docs/02-design-thinking/officer-journey-and-features-v1.md#part-2--scored-feature-list-t43) (Must F1–F10) |
| L1–L5 | Cost levers in [A022](docs/05-approaches/A022-compute-cost-observability.md) (L1 DailyMed write-on-change ✅, L2 one FAERS path ✅, L3 delete access test, L4 index fewer object types, L5 AI cache ✅) |
| D### | Decision ([DECISIONS](docs/06-decisions/DECISIONS.md)) · A### approach file · O# optimization-log entry · DQ## data-quality issue |
