# 📒 Activity log — read this first when you come back

## ⏩ Pick up here (always current)
| | |
|---|---|
| **Last session** | 2026-11-28 (night) — design E inside the real app on live Foundry data; payload transform; test + fix round 5 (Compass v94) |
| **Where we are** | Demo 2, M5: [design E](docs/02-design-thinking/site-designs-v2/E-tool/index.html) round 3 must items built (all tabs follow the as-of date). Open with a local server: `python3 -m http.server 8765 --directory docs/02-design-thinking/site-designs-v2/E-tool` |
| **Next 3 actions** | 1. (you) Paste + build 3 files in Foundry (`ontology_faers_analytics.py` updated, `app_design_e_build.py`, `app_design_e_payload.py`) · 2. (you) Decide: real write-back, fresh load + schedule, synonym rows, hosting click · 3. (Claude) set the payload RID, re-test, commit message |
| **Waiting on** | Next loads for the T1.8 ledger check · your review of slice 3 · check FAERS Q3 on FDA page · D065 · F1/F2 go · Foundry sender merge go · your commit |
| **Say this to Claude to restart** | _"Read ACTIVITY-LOG; here is my feedback on design E"_ |

---

## 2026-11-28 (night) — Design E in the real app + test/fix round 5
- **Built (agents):** design E unchanged at `localhost:8080/app` ([A046](docs/05-approaches/A046-design-e-in-the-real-app.md), D073 proposed) — recalls/signals live from the Ontology, loads live from the ledger; Foundry transform `app_design_e_payload` (+ `app_design_e_build.py`) rebuilds faers/timeline/asof/recall-codes files from Foundry data, **4/4 strict equal** locally; exporters now break ties A–Z.
- **Hosting:** Developer Console → Website hosting offers a subdomain; not requested (your click).
- **Tested:** QA (20 defects), code review (21, 3 High incl. token reachable from the frame), PV SME (29, 8 must), evaluator (3.2/5).
- **Fixed:** sandboxed frame + postMessage + CSP, escaping, PV must-fixes, QA majors, quarter-safe transforms (15/15 fake-quarter test), 70 app tests. Re-test round 6 ([report](docs/02-design-thinking/site-designs-v2/E-tool/qa-round6-retest.md)): 3 new Majors fixed + 8 minors; 73 app tests.
- **Waiting on you:** Foundry paste + build of 3 files; decisions on write-back, fresh data/schedule, synonym rows, hosting.

## 2026-11-28 (late, 9) — Real app Drugs screen
- Morning Run `/drugs` ([Drugs.tsx](apps/morning-run/src/components/Drugs.tsx), [faers/](apps/morning-run/src/faers/)) reads the 2 F-A1 datasets with the public Datasets `readTable` (CSV); no Ontology change. Live: 351 + 26 rows in 1.1–2.4 s, numbers = prototype. Q1-view insight bug fixed. Tests 27 + 1, type check + lint clean.

## 2026-11-28 (late, 8) — Fix round 2
- 9 fixes from persona round 4 (list in [A045](docs/05-approaches/A045-insight-tiles-and-date-control.md)): Since yesterday on Changes; loads out of the feed; ⓘ lawyers + reason for use, Overview top row skips ⓘ rows; reports-not-proof; $ default + monthly $; badge hovers; recall lots/NDC/class date (85/85, new [recall_codes_export.py](tools/timeline/recall_codes_export.py)); report source links; Timeline = top-bar date. D069 v2. Help shots re-taken (16/16). F-A3 still 286/286.

## 2026-11-28 (late, 7) — FAERS analytics live in Foundry
- You committed + built `clean_faers_outcomes.py` and `ontology_faers_analytics.py` in `pipelines_clean` (one "sync with remote" first).
- Read-only Foundry check: 9/9 equal (rows 432,384 · 84,758 · 351 · 26; Σ reports 74,580 twice; 8 spikes / 4 batches; semaglutide 20 Apr 7,725).

## 2026-11-28 (late, 6) — FAERS analytics transforms for Foundry
- **Written + run locally:** [clean_faers_outcomes.py](foundry/pipelines/clean/clean_faers_outcomes.py) (F-A2: 432,384 outcome rows, 84,758 indication rows, 4 s) and [ontology_faers_analytics.py](foundry/pipelines/ontology/ontology_faers_analytics.py) (F-A1: weekly 351 rows, profile 26 rows, 5 s).
- **F-A3** [check_faers_foundry.py](tools/timeline/check_faers_foundry.py): 286/286 equal with the prototype after two fixes: indications now use the exact D020 match in both; ties broken A–Z (random set order made sender names change between runs).
- **Waiting:** your paste + commit + build in Foundry.

## 2026-11-28 (late, 5) — Insight tiles, date field, persona round 4
- **Built ([A045](docs/05-approaches/A045-insight-tiles-and-date-control.md)):** Cost tiles = label → value → one insight line (× typical, pace a month, share); one unit switch compute-s / $ for every number; as-of date = blue field `‹ VIEW DATE … ▾ ›` + one-time hint; static facts plain text. All 16 Help shots re-taken.
- **Persona round 4:** [manager](docs/02-design-thinking/site-designs-v2/E-tool/manager-test-round4.md) (Cost 3/5, date 4/5: unclear date ranges, wants $ answer up front), [safety officer](docs/02-design-thinking/site-designs-v2/E-tool/safety-officer-test-round4.md) (recalls 30 s; "since yesterday" not answered; weak top side-effect rows; trust gaps). Quick fixes applied: range labels on both cost cards, "At this pace ≈ X / month", failed vs no change split, Pull "Practice" tag. Rest → T5.11.

## 2026-11-28 (late, 4) — Live Foundry check of the weekly view
- Read only, dataset SQL console (3.1 s, nothing saved): 8/8 counts equal Foundry vs prototype (rows of 4 clean datasets, cases kept 784,328, semaglutide week of 20 Apr 7,725 / Novo 7,676, tirzepatide week of 2 Mar 1,198). Recorded in [faers-analytics-in-foundry-v1](docs/04-architecture/faers-analytics-in-foundry-v1.md).

## 2026-11-28 (late, 3) — Cost $ at top, Pull now, weekly view check
- **Cost:** new first card Unit and price: compute-seconds + $ per compute-hour (placeholder $0.05 = cloud vCPU-hour floor; no public Foundry price) + total $; every compute number shows its $ ([A044](docs/05-approaches/A044-dollar-rate-and-units.md), D071 proposed).
- **Sources:** ↻ Pull now per source: pipelines that would run, estimate, practice run ([A043](docs/05-approaches/A043-pull-now-from-sources.md), D072 proposed; real call needs `api:orchestration-write`).
- **Drugs weekly view:** 13/13 weekly sums = totals; 4 spike weeks recounted independently, all equal. Foundry plan: [faers-analytics-in-foundry-v1](docs/04-architecture/faers-analytics-in-foundry-v1.md).
- **Help:** rate + pull entries, shots re-taken (cost, cost-loads, sources).

## 2026-11-28 (late, 2) — Ledger recalibrated (D070)
- **Done:** one rate 1.53 compute-s per job-second (1,703 ÷ 1,110, Transforms only). `ledger.ts` FLAT_RATE (history mode kept), 7/7 tests, type check clean; [recalibrate_snapshot.py](tools/m2_cost/recalibrate_snapshot.py) → `ledger_2026-11-28.json`; loads.js + ai_reader.js regenerated.
- **New numbers:** since 4 Nov ≈ 8,343 (was 14,095); costliest load FAERS pull ≈ 401 (was AI reader ≈ 1,203); AI reader ≈ 1,182 (14%).
- **Design E Cost:** new All project compute card (exact 10–27 Nov, hidden in past views); Help + tour numbers redone; new `cost-loads` Help shot (loads table had moved below the fold).
- **Fix:** screen queries are 1,441 (791 + 650), not 1,461 as first written in A035.
- **Open:** out-of-sample check on next read + monthly model redo (T1.8).

## 2026-11-28 (late) — C7 + ledger accuracy test (S4)
- **Read (read only, you signed in):** Resource Management → Analysis, 10–27 Nov, by resource and source. Saved: [rm_transforms_2026-11-10_27.csv](tools/m2_cost/out/rm_transforms_2026-11-10_27.csv), [c7_compare_2026-11-28.json](tools/m2_cost/out/c7_compare_2026-11-28.json).
- **S4 failed:** transforms exact 1,703 vs ledger 2,181 (+28%); 5/27 datasets within ±15%. Cause: calibration used per-dataset rows that include data health etc.; Foundry charges a steady ≈ 1.5 compute-s per job-second. Fix proposed: D070 (T1.7).
- **C7:** MSSM Case 157 compute-s (114 indexing), Triage Decision 181 (111): ≈ 110 re-index per edited type per edit day. Explains Triage's old 405.
- **Also:** pipelines were 34% of project compute (4.95K); Morning Run app queries 1.43K.
- **Records:** [A035](docs/05-approaches/A035-compute-ledger.md) S4 section, [A031](docs/05-approaches/A031-case-object.md), [case-object-sizing](docs/04-architecture/case-object-sizing-v1.md), DECISIONS (D070 + 4 learnings), COMPASS v84, tracker M2, BACKLOG T1.7.

## 2026-11-28 (evening) — Round 3 slice 3: Side effects, Drugs, Report follow the date
- **Built:** [faers_analytics_export.py](tools/timeline/faers_analytics_export.py) → `faers.js`; `faers-ui.js` replaces the Side effects, Drugs and Report screens. Side effects: Queue + Trends; Drugs: all-13 table, report profile, new in Q2; Report follows the date.
- **PV fixes:** B5 sender names merged (NAION 68 → 96% one company; set at ≥ 50% unchanged); B6 possible duplicates on screen (17 of 36, 5 case series; tramadol trio 10 reports ≈ 3 people).
- **Changed on the fly:** batch rule gained a volume route after the merge (D069); two-drug shared reports split from duplicates (23 → 17).
- **Checks:** 12 screens × 3 dates, no errors; Help shots re-shot, all callouts found; Drugs page up to 53 ms on a past date (layout), others ≤ 30 ms.
- **Records:** [A042](docs/05-approaches/A042-as-of-date-and-tab-analytics.md) slice 3 result · D069 · DQ49–DQ51 handled, DQ57–DQ59 · Compass v83 · T5.7 done, T5.8 added.

## 2026-11-28 (later) — Round 3 slice 2: Recalls, Changes, Cost, Sources follow the date
- **Built:** `analytics.js` (new) — Recalls queue/Trends, Changes from source dates, Cost per day by stage, Sources freshness + next expected; `asof.js` extended (events, firms, reason groups, label versions).
- **Measured:** 0.8–8 ms per redraw; 14 screens × 3 dates no errors; Help screenshots re-shot, all callouts found.
- **Found:** FAERS Q3 2026 file likely out but not loaded (DQ56); reason "Other" 23 of 97 (DQ54).
- **Decisions:** D068 (events as default unit). Records: [A042](docs/05-approaches/A042-as-of-date-and-tab-analytics.md), Compass v82.

---

## 2026-11-28 — Round 3 slice 1: one date for Overview + Timeline
- **Built:** as-of date button + popover in the top bar (`index.html`); Overview follows the date with Exact / ≈ / Today-only tags; Timeline uses the same date, draws only data known by then, tables obey it (`timeline-ui.js`); data `asof.js` from [asof_export.py](tools/timeline/asof_export.py); Help entries "As-of date" and "AI label reader: before → after" (`help-ai.js`).
- **Fixed:** B1 recall survivor bias, B2 FAERS quarter-end cut, B3 tables ignoring date, B4 "126 · US" label, B7 AI overclaim.
- **Measured:** ≈ 2 ms per drag frame; Overview 1.3–3 ms; Timeline up to 15 ms. Help screenshots re-shot, all callouts found.
- **Records:** [A042](docs/05-approaches/A042-as-of-date-and-tab-analytics.md) slice 1 result, D067 accepted (prototype), DQ47/48/52 handled, Compass v81.

---

## 2026-11-27 (night) — Round 3 plan: one date, analytics on every tab
- **Your ask:** timeline on every tab with the date next to "Today", fast refresh, chart drawn only to the date, work tracked per day, analytics per tab, AI reader before/after, product name, try adding a drug.
- **Agents (4 in parallel):** [01 overview + date](docs/02-design-thinking/site-designs-v2/E-tool/analytics-review/01-overview-and-as-of-date.md), [02 recalls + changes](docs/02-design-thinking/site-designs-v2/E-tool/analytics-review/02-recalls-and-changes.md), [03 side effects + drugs](docs/02-design-thinking/site-designs-v2/E-tool/analytics-review/03-side-effects-and-drugs.md), [04 cost + sources + AI](docs/02-design-thinking/site-designs-v2/E-tool/analytics-review/04-cost-sources-ai-reader.md).
- **Plan:** [00-PLAN](docs/02-design-thinking/site-designs-v2/E-tool/analytics-review/00-PLAN.md), [A042](docs/05-approaches/A042-as-of-date-and-tab-analytics.md).
- **Done:** product name in top bar; tapentadol add-drug test ([dry_run.py](tools/add_drug/dry_run.py)).
- **Found:** speed is fine (tab switch 3.3 ms); 9 bugs incl. survivor bias and quarter-end cut (DQ47–DQ53); AI reader flips 0 verdicts.
- **Decisions:** D067 proposed; 3 learnings.

---

## 2026-11-27 (evening) — Design E round 2
- **Your ask:** whole box lights up on hover (colour theory); "?" after the title; detailed Help with screenshots and arrows, a 5-minute demo walkthrough; a timeline / drag to past dates with spikes and report rates per drug and side effect, and its compute cost; AI reader model and cost visible, model swap as future; check the $ rate unit; add drug with cost first, formulary list and RxNorm autocomplete; do next 2–4; document; run agents in parallel.
- **Agents (4 in parallel):** 🔎 research ([R-pricing-naion-rxnorm](docs/12-research/R-pricing-naion-rxnorm-2026-11-27.md)); 🤖 AI reader ([ai-reader-cost-and-rebuilds-v1](docs/04-architecture/ai-reader-cost-and-rebuilds-v1.md), `ai_reader.js`); 🔧 timeline data ([timeline-data-v1](docs/04-architecture/timeline-data-v1.md), `tools/timeline/timeline_export.py`, `timeline.js`, DQ45–DQ46); Help guide (`help-guide.js`, `help-shots/`, `tour.js`, `tools/help_shots/`).
- **Built in design E:** hover rule + "?" after title ([A039](docs/05-approaches/A039-interaction-states-and-help-guide.md)); Timeline screen + drug and side-effect "over time" (`timeline-ui.js`, [A040](docs/05-approaches/A040-timeline-and-report-rates.md)); AI label reader card + runs drawer, $ per compute-hour ([A041](docs/05-approaches/A041-ai-reader-cost-and-rate-unit.md)); Add drug v2 ([A038](docs/05-approaches/A038-add-a-drug.md)); NAION link (FDA DSC 9 Nov 2026).
- **Found:** AI reader = Claude Sonnet 5.5; ≈ 6,400 compute-s incl. model tokens; 9 runs all by hand, 3 called the model; cache −80%. Semaglutide April spike = one company's batch (DQ45). No vendor quotes per 1,000 compute-s.
- **Decisions:** D064 (rate per compute-hour), D065 proposed (timeline rules), D066 (interaction + help). 3 learnings. [Future scope](docs/09-roadmap/design-e-future-scope.md).

---

## 2026-11-27 (later) — Design E: a tool, not a report
- **Your ask:** no written prose; tool wording; better font, spacing, colour theory; reviewed-today and red badges; "?" on every header + a guide; cost per load with an ontology/pipeline map, which load and which incremental pipeline was expensive; can a user add a drug?
- **Built:** [design E](docs/02-design-thinking/site-designs-v2/E-tool/index.html) ([notes](docs/02-design-thinking/site-designs-v2/E-tool/NOTES.md), [copy rules](docs/02-design-thinking/site-designs-v2/E-tool/UI-COPY-RULES.md)); `tools/m2_cost/loads_export.py` → 75 loads, 121 runs, 30-node pipeline graph.
- **Tested:** 💼 [manager test](docs/02-design-thinking/site-designs-v2/E-tool/manager-test-round1.md) 7/10; 🧐 [evaluator](docs/02-design-thinking/site-designs-v2/E-tool/evaluator-round1.md): all numbers match; "Incremental" tag was wrong → fixed to 4 types read from code; 12 fixes applied.
- **Decisions:** D062 (generated text), D063 proposed (unread). 2 learnings. [A037](docs/05-approaches/A037-design-e-tool.md), [A038](docs/05-approaches/A038-add-a-drug.md).

---

## 2026-11-27 — Merged design D, manager view
- **Your ask:** merge A + C, keep A's look and colours; the boss is a healthcare manager, so the demo must let him draw insights (terms, sources).
- **Built:** [design D](docs/02-design-thinking/site-designs-v2/D-merged-manager/index.html) ([notes](docs/02-design-thinking/site-designs-v2/D-merged-manager/NOTES.md)): headline + 5 key figures, C's 13-drug grid, 5 insights with evidence links, 2 decisions for him, How it works screen (flow, word list, what it does not do), sources say who publishes them, requirement codes removed, team voice.
- **Decisions:** D061 (manager overview first; changes D058's first screen). 1 learning.
- **Files:** [A036](docs/05-approaches/A036-merged-design-manager-view.md), INDEX, DECISIONS, COMPASS v77 (+ history v76), tracker.

---

## 2026-11-26 (late) — Site designs v2 (A + C) and the compute ledger plan
- **Designs:** you kept A and C and asked for UI-standard fonts, simple words and more user research. Wrote [UI spec v2](docs/02-design-thinking/site-designs-v2/UI-SPEC.md) (10-problem audit, research → rules, type tokens, word list). Pulled the full live lists read-only from Foundry via a dev page ([DesignData.tsx](apps/morning-run/src/components/DesignData.tsx), route `/design-data`) → [live-data-2026-11-26.json](docs/02-design-thinking/site-designs-v2/live-data-2026-11-26.json). Two designer agents rebuilt A and C; I fixed freshness wording, "checked", the NAION due date and example labels. [A034](docs/05-approaches/A034-site-designs-v2.md).
- **Compute:** answered "what was our plan" from A022 (18,430 compute-s in 30 days; per change FAERS ≈ 1,340, labels ≈ 1,275, recalls ≈ 480). Research ([sources](docs/12-research/foundry-compute-ledger-sources-v1.md)): exact usage exists only in Resource Management, and its dataset export is **ENTERPRISE** (checked read-only in Control Panel). New plan: ledger from dataset transaction receipts, calibrated to the 9 Nov exact numbers ([A035](docs/05-approaches/A035-compute-ledger.md), diagram [50 v2](docs/diagrams/png/50-compute-ledger-v2.png)).
- **Ledger S1 (same evening):** your "Save it" → project access + Datasets/Orchestration read on the app; `/ledger-spike` read every job for 3 datasets back to 4 Nov; measured 2.3–2.6 / 5.3 compute-s per second; found the pilot has no schedules.
- **Ledger S2–S3:** 51 dataset RIDs (project folders, read-only) + lineage → registry; rules + 7 tests; `/ledger` live: 121 loads since 4 Nov ≈ 14,100 compute-s; 105 rebuilds by hand; 13 wrote nothing; nothing since 18 Nov. Chart [51](docs/diagrams/png/51-compute-ledger-by-day-v1.png).
- **Designs round 3:** true freshness, real ledger on Sources, C wording; 💊 persona think-aloud → pick A base + C grid; caught a false "nothing new" (10 Nov tramadol label), fixed.
- **Decisions:** no new D-number; 7 learnings added (export locked, IC025 → "≥ N×", "checked" not "up to date").
|---|
| **Last session** | 2026-11-25 — C0 passed, C1/C2 done: MSSM Case saved (D060 v2, Compass v66) |
| **Where we are** | Demo 2, M5: workflow agreed (D059), [screen inventory](docs/02-design-thinking/screen-inventory-v1.md), MSSM Case object live in Foundry (edits-only, 23 props, links to Recall / Signal / Drug, Triage Decision → Case). No Actions on it yet except Delete |
| **Next 3 actions** | 1. (Claude) C3: Actions open / assess / tick / committee outcome / close / re-open, each also creating a Triage Decision step (`subject_type = case`); you approve the save · 2. (Claude + you) C4: add MSSM Case + new Actions to the app's resources (remove the deleted spike entries), new SDK, fresh sign-in; `npm install` (you) · 3. (Claude) C5 app data layer · still: next-day R1 check, commit (you) |
| **Waiting on** | Your approval of the C3 Ontology save · a pharmacist reader (Q-G) · your commit |
| **Say this to Claude to restart** | _"Read ACTIVITY-LOG; build the Case Actions C3 (D060)."_ |

---


### Previous pick-up box (2026-11-09)
| | |
|---|---|
| **Last session** | 2026-11-09 — Demo 2 plan + branch `demo2`; M1 built; M3 research; M2 cost + lever L1 built (Compass v46) |
| **Where we are** | Demo 1 done. Boss feedback in the [meeting note](docs/03-meetings/2026-11-09-demo1-boss-feedback.md). Demo 2 = 6 gates in [demo2-plan-v1](docs/10-delivery/demo2-plan-v1.md) ([diagram](docs/diagrams/png/40-demo2-plan-v1.png)) |
| **Next 3 actions** | 1. (you) Choose how to settle L2 (one FAERS path) · 2. (Claude) T1.4 crossover: time full vs incremental FAERS at 2/4/6 quarters · 3. (you) 2-minute teach-back on the outlier (A021) |
| **Waiting on** | D050 OK after the T5.0 OSDK spike · pharmacist reviewer · DailyMed new GLP-1 labels (NAION should flip to in label) |
| **Say this to Claude to restart** | _"Read ACTIVITY-LOG and the Demo 2 plan; start M1: find and trace the top-PRR outlier."_ |

---

### Previous pick-up box (2026-11-08)
| | |
|---|---|
| **Last session** | 2026-11-08 — grand tutorial book + live SQL cookbook on local branch `demo-prep` (Compass v41) |
| **Where we are** | Hand-in set unchanged on main. On `demo-prep`: [cue card](docs/12-demo-prep/cuecard.html) (open on 2nd screen, ← →), [narrative](docs/12-demo-prep/narrative.md), [tutorial](docs/12-demo-prep/tutorial.pdf), skill `foundry-demo` |
| **Next 3 actions** | 0. (you) Read the [book](docs/12-demo-prep/book/book.pdf) track by track; decide the 5 open items in [00-review.md](docs/12-demo-prep/book/00-review.md) · 1. (you) Rehearse once with the cue card against live Foundry (the 3 checks: DailyMed "optic", Class I count, stopwatch) · 2. (you) Fix the Foundry project description ("opioids" → 13 drugs) · 3. (you) Commit on `demo-prep` (local only); main still needs its own commit + push |
| **Waiting on** | A rehearsal against live Foundry · pharmacist reviewer |
| **Say this to Claude to restart** | _"Use the foundry-demo skill: rehearse the demo with me, one stop at a time."_ |

---|---|
| **Last session** | 2026-11-06 — README rewritten for outside reviewers, repo-wide link/number check, reviewer sharing guide (Compass v39) |
| **Where we are** | Pilot built and refreshed: the AI now reads the demo drug's labels and its quotes are on page 1 (Workshop v0.10.0). Hand-in set: [R00 Start here](docs/11-handin/reports/pdf/R00-start-here.pdf) → [architecture note](docs/11-handin/architecture-note/architecture-note.pdf) → [deck](docs/11-handin/deck/MSSM-demo-deck.pdf) + [script](docs/11-handin/deck/speaking_script.md) → [demo guide](docs/11-handin/demo/demo-navigation-guide.md) → reports R01–R09 |
| **Next 3 actions** | 1. (you) Invite Etter in Foundry ([guide](docs/10-delivery/sharing-with-reviewers.md)), then send Etter the repo + resume email, ask for Mon Nov 9, 12 PM · 2. (you) One commit + push · 3. (you + Claude) Rehearsal with the 3 checks |
| **Waiting on** | A rehearsal against live Foundry · pharmacist reviewer |
| **Say this to Claude to restart** | _"Read ACTIVITY-LOG and COMPASS; help me rehearse the demo against live Foundry."_ |

---

## Log (newest first)

### 2026-11-26 — Three colour site designs (Compass v72)
- **Your review:** grey case wireframes rejected ("too many card screens"); you want a 15-second home (big picture + summary + lists on one screen) and one screen per requirement. A032 → Dropped.
- **Done:** [brief](docs/02-design-thinking/site-designs-v1/BRIEF.md) with real Foundry data; 3 designers in parallel → A Shift board, B Briefing note, C Formulary matrix (7 screens each); all homes fit 1440×900 (screenshots `home.png`); [comparison page](docs/02-design-thinking/site-designs-v1/index.html); [A033](docs/05-approaches/A033-site-designs-v1.md).

### 2026-11-26 — Case wireframes S1/S3/S5 (Compass v71)
- **Done:** [gallery](docs/02-design-thinking/wireframes-v2-cases/gallery.html), 6 grey screens (S1 busy/quiet, S3 first visit/checklist, S5 decide/committee) with real Foundry items; all 8 inventory click paths within budget; [A032](docs/05-approaches/A032-case-wireframes-v2.md).
- **Open:** W-A–W-D for you.

### 2026-11-26 — C6: case lifecycles saved on TEST cases (Compass v70)
- **Done:** `/case-lifecycle` runner; practice run (opens VALID); save run with your OK: 12 steps on `TEST-C6-RECALL` and `TEST-C6-SIGNAL`, all saved. Read-back: recall 7 steps, 4 of 4 ticks kept, closed; signal 5 steps (to_committee → staff_alert → reopened → closed), closed. New rule `realCases` keeps TEST cases out of screens and reports (`/case-check`: 2 cases, 0 real).
- **Left in Foundry:** 2 closed test cases + 12 steps (audit records).

### 2026-11-26 — C5: app case data layer (Compass v69)
- **Done:** `apps/morning-run/src/cases/rules.ts` (pure rules) + `data.ts` (Foundry reads and the 6 Action wrappers) + 15 unit tests; `/case-check` now runs the layer live: 25 recalls and 36 signals with no case yet; open recall case and open signal case = VALID (nothing saved).
- **Assumptions written in code:** due dates (Class I 1 day … signal 30), committee outcomes counted on cases opened/closed in the month (no committee date on the case).

### 2026-11-26 — C4: app on SDK 0.4.0 with the Case Actions (Compass v68)
- **Done:** Developer Console resources +11 / −3 (Case, 4 links, 6 Actions in; spike leftovers out); SDK 0.4.0 (generator 2.92.0); you ran `npm install` and signed in again; new check page `/case-check`: Open MSSM Case validate-only = VALID; Morning Run home still works.
- **Learned:** restart Vite with `--force` after a new SDK, or the page goes blank (old cached SDK).

### 2026-11-26 — C3: six MSSM Case Actions saved (Compass v67)
- **Done:** built and saved, one at a time with your OK: `open-mssm-case`, `record-mssm-case-assessment`, `tick-mssm-case-checklist-step`, `record-mssm-case-committee-outcome`, `close-mssm-case`, `re-open-mssm-case`. Each = modify/create the Case + create a Triage Decision step (`subject_type = case`, `subject_key` = case id, `evaluation_id` = data version).
- **Decided (within D060 v2):** only Close stamps `closed_at`; committee outcome moves to watching / in_progress; tick sends all 4 dates; state guards are app rules; Re-open keeps `closed_at` and records the new data version.
- **Learned:** no if/then in rule-based Actions; a session expiry with staged edits is survivable (Log in ↗ in a new tab, no reload). See [DECISIONS](docs/06-decisions/DECISIONS.md) learnings, [A031](docs/05-approaches/A031-case-object.md).

### 2026-11-25 — Generic project rules prompt
- **Made:** [generic-project-rules-prompt.md](docs/13-reuse/generic-project-rules-prompt.md): paste-ready, zero-context version of this project's working rules (reply shape, Compass, activity log, decisions vN, approaches, diagrams, git). Not tied to a project type.
- **Not changed:** Compass, decisions, hand-in set.

### 2026-11-25 — C1/C2: MSSM Case saved, edits-only (Compass v66)
- SQL (Object mode) reads Action edits without a dataset → **D060 v2**: Case is edits-only; step key = Triage Decision `subject_key` with `subject_type = case`. C1 seed transform dropped; local `compute_case_seed` + `case_id` column removed again (tests 7/7).
- Ontology save (131 edits, you approved): MSSM Case (23 props, 7 timestamps), 4 links, Delete MSSM Case; generic Create/Modify not generated; spike type + 2 Actions removed. Near-miss: a noted RID was the real Create Triage Decision Action; caught before deleting.
- Diagram [49 v2](docs/diagrams/png/49-case-object-v2.png). Learnings logged.

### 2026-11-25 — Spike C0 passed; D060 accepted (Compass v65)
- Spike type **MSSM Case Spike** (edits-only, no dataset) + Action with 2 rules saved in Ontology Manager (you approved).
- From the React app: validate-only VALID; one real apply added Case Spike `0a03f2d9…` and Triage Decision `335472b9…` with `subject_key` = case id. Spike case deleted via its Action.
- First call gave 404: the app needs the type in its resources, a new SDK version (0.3.0) and a fresh token. Learning logged.
- The "3rd" Triage Decision explained: a real 2026-11-09 click ("too high PRR"). D060 → Accepted (change row, A031 result, INDEX, tracker, backlog).

### 2026-11-25 — Workflow agreed; screen inventory v1; Case object sized (Compass v63–v64)
- You agreed all 7 workflow questions (Q-A–Q-G) as recommended → **D059** (case-based workflow); D056 (daily Morning Run) superseded.
- Workflow doc marked agreed; E16 (tasks for others) out for Demo 2; recall steps 3–6 = checklist with dates.
- New [screen inventory v1](docs/02-design-thinking/screen-inventory-v1.md): 9 screens (Home, recall list + case, quarterly review + signal case, watch list, committee report, drug page, trust/audit), paths with click counts, reads/writes per screen. Finding: 7 of 9 screens need a **Case** object.
- Learning logged: our daily-inbox rhythm came from us, not the research or data cadence.
- **Case object sized** ([sizing](docs/04-architecture/case-object-sizing-v1.md), [A031](docs/05-approaches/A031-case-object.md), diagram 49): option C (she opens cases by Action) over A (grow Triage Decision) and B (pipeline-created); 22 properties, 4 links, 6 Actions; ≈ 13 h; D060 proposed, would replace D057 R3; spike C0 gates it.
- Files: [tool-expectations-and-workflow-v1.md](docs/02-design-thinking/tool-expectations-and-workflow-v1.md) · [screen-inventory-v1.md](docs/02-design-thinking/screen-inventory-v1.md) · [DECISIONS](docs/06-decisions/DECISIONS.md) · COMPASS v63.

### 2026-11-19 (later) — Design paused; workflow first
- You: no current design proceeds; understand the workflow first. Re-read research v1 + journey map against the designs.
- Wrote [tool expectations + workflow v1](docs/02-design-thinking/tool-expectations-and-workflow-v1.md): what we got wrong (recall = 7-step case; signals = quarterly review → committee; we are a cross-check, not the first alarm; monthly report; drill-down dropped), WF1–WF6, requirements E1–E17, review of every part, questions Q-A–Q-G. Diagram [48](docs/diagrams/png/48-officer-workflows-v1.png). Compass v62.
- Waiting on: your answers to Q-A–Q-G.

### 2026-11-19 — M5 slice 2 started + UI design sprint
- Ontology Manager: mapped the 7 D052 columns on MSSM Signal (32/32); Developer Console: SDK **0.2.0** published; `package.json` → `^0.2.0`.
- Cards: "Outlier check" row (Few reports / Ratio unstable / One sender, each with a reason; IC025 in words); fresh signals sort by IC025. Typecheck clean. After your `npm install`: **live on all 5 signal cards** (no flags today; Lilly 85% explained as its usual share).
- 4 parallel design agents → [ui-concepts-v1](docs/02-design-thinking/ui-concepts-v1/) (A–D, prototype + concept each) → [A028](docs/05-approaches/A028-ui-concepts-v1-four-lenses.md); **D058 proposed** (answer sheet + trust card). Compass v60.
- Your review: all 4 too crammed, not from her side → A028 **dropped**, D058 **withdrawn**. New [design rules v1](docs/02-design-thinking/design-rules-v1.md) + [wireframes v1](docs/02-design-thinking/wireframes-v1/gallery.html) (6 grey layouts, quiet day, 2 item screens) → [A029](docs/05-approaches/A029-wireframes-v1-calm.md). Compass v61.
- Calm v1 (frontend-design skill): [design plan](docs/02-design-thinking/calm-v1/design-plan.md) + [prototype](docs/02-design-thinking/calm-v1/prototype.html), W1 + W3 in colour; auxiliary-label stickers, Atkinson Hyperlegible, 60-30-10; self-test passes (0-click answers, 0 red on a quiet day, phone OK) → [A030](docs/05-approaches/A030-calm-v1-morning-check.md).

### 2026-11-18 (6) — M5 slice 1: Morning Run in React (Compass v59)
- [apps/morning-run](apps/morning-run) `src/run/`: run builder, query log, cards, batch, finish, Under the hood. Tested live on localhost in practice mode; all decisions VALID, none saved. [A027](docs/05-approaches/A027-morning-run-react-v1.md) with 4 screenshots.
- Live counts: 29 items (2 Class I first), batch 52, couldn't tell 49, signals 1,952 → 1,070 ranked; session 7 calls · 194 objects · 3.5 s.
- Found: the Signal object type lacks the D052 columns (IC025, outlier flags) → slice 2.

### 2026-11-18 (5) — D057 approved; R1 built and measured (Compass v58)
- `ontology_objects.py`: `@incremental` + `write_all_if_changed` → `ctx.abort_job()` when every output is unchanged. Unit tests 7/7; local no-change run aborts 4/4 jobs.
- Foundry: first build failed safely (lightweight outputs have no `abort()`); fixed; no-change rebuild → 5/5 jobs Aborted, 0 new versions on all 9 datasets, jobs 10–19 s vs 31–38 s. O7 logged. Next-day indexing check pending.
- Foundry code repo: 2 commits on `pipelines_clean` master (paste verified by SHA-1 in the page).

### 2026-11-18 (4) — M4: ontology walk-through + cost per object type (Compass v57)
- [Walk-through](docs/04-architecture/ontology-walkthrough-v1.md): every object type, key, link and the Action, with the why and what we turned down; at-scale notes for the teach-back. Diagram [47](docs/diagrams/png/47-ontology-cost-v1.png).
- Resource Management (30 days): Ontology indexing 3.91K + queries 4.95K ≈ transforms 9.14K. Indexing per type 165–504, not tied to size; Workshop module 3.95K of queries (mostly our build/test days).
- Refactors proposed ([A026](docs/05-approaches/A026-ontology-write-on-change.md), D057): R1 write on change, R2 AE Stat dataset-only, R3 recall decision link. Open: why Triage Decision indexed 405.

### 2026-11-18 (3) — D050 approved (Compass v56)
- You approved D050: the Morning Run is built in React + OSDK. Hosting in Foundry is tried before M6; Workshop custom widget is the fallback.

### 2026-11-18 (2) — T5.0 hands-on: React + OSDK works (Compass v55)
- Developer Console on; app **MSSM Morning Run** (public client) + SDK `@mssm-morning-run/sdk` 0.1.0 (9 object types + triage Action). Local app [apps/morning-run](apps/morning-run): live data, 6 calls ≈ 1.7 s; triage Action validated (no write) for a signal and a recall.
- Cost data: Resource Management gives compute per resource per day (Export); automatic dataset sync is excluded from our plan; the officer's Workshop screen = 3.95K of 23.02K compute-s in 30 days.
- You generated your own token; Claude never handled it.

### 2026-11-18 — D056 approved; T5.0 docs check (Compass v54)
- You approved the Morning Run (D056 Proposed → Accepted). Gate M3 passed.
- T5.0 step 1 (researcher, public docs): React + OSDK fully supported in Foundry; Developer Tier unverified (one forum report of hosting "Page Not Found"); Actions + aggregations confirmed; **no public compute-usage API** (Orchestration API gives build times only); Workshop custom widgets are the fallback.
- Files: [A025](docs/05-approaches/A025-osdk-feasibility-spike.md), COMPASS v54 (history v53).

### 2026-11-17 (4) — Morning Run redesign (Compass v53)
- You rejected layout v1: "multiple pages is not a workflow… be more innovative", asked for a cost tab (incl. the cost of loading it) and a view of data left out and why.
- New design [Morning Run v2](docs/02-design-thinking/screen-layout-v2-morning-run.md): one guided run + Under the hood (cost, left out, health). Pushed back: live per-load cost is not available from Resource Management (daily, lagging) → measure queries in the app and calibrate; and "minimal clicks" = zero navigation clicks, decisions stay deliberate.
- 💊 Dana test 2: "a mix, net better" → v2.1 (red never capped, scan first, batch stop rules, richer cards, lookup). Data: 25 of 126 active recalls match our products; 45 of the other 101 unreadable. D056 proposed; A024 updated; wireframe [46](docs/diagrams/png/46-morning-run-v1.png).

### 2026-11-17 (3) — Persona test of the layout (Compass v52)
- Ran the 💊 safety-officer persona (Dana) as a subagent on layout draft v0 (she wrote her own arrangement first). Top changes: rows not counts on Today; evidence before decision; "new since yesterday" + "changed after you reviewed"; counters only on real work; health as one line.
- Wrote [layout v1](docs/02-design-thinking/screen-layout-v1.md), [A024](docs/05-approaches/A024-worklist-screen-today-page.md), wireframe [45](docs/diagrams/png/45-today-wireframe-v1.png). Checked her questions in our data: 126 recalls = our 13 ingredients (some match no product); change feed separates new / changed; label check records versions and sections searched.

### 2026-11-17 (2) — UI track first: M3 journey map + scored features (Compass v51)
- You chose the UI track before M4. Drafted [journey map + scored feature list](docs/02-design-thinking/officer-journey-and-features-v1.md) (T4.2, T4.3) and diagram [44](docs/diagrams/png/44-officer-journey-v1.png).
- Must list F1–F9 (~16 h): queue home, progress counters, critical colours, recall review Action, triage, outlier badges, "why this number", "?" help, health/cost strip. Waiting on your approval.

### 2026-11-17 — Feedback status check; teach-backs parked
- You asked for Etter's feedback and what is fixed. Status table added to the [Demo 1 feedback note](docs/03-meetings/2026-11-09-demo1-boss-feedback.md#status-of-each-point-as-of-2026-11-17): point 3 (outlier) and point 1 (compute logs) fixed with evidence; point 4 mostly; points 2, 5, 7 open.
- M2 and M1 teach-backs parked at your request (scripts in A022 and A021).
- Git: nothing committed since v45 (32 changed files waiting).
- New [DEMO2-TRACKER.md](DEMO2-TRACKER.md): one-glance view of M1–M6 and the codes; CLAUDE.md now links it at the end of every reply and keeps it current.

### 2026-11-10 (3) — New DailyMed label sent downstream (Compass v50)
- Foundry sign-in had expired; you signed in. Rebuilt by hand, in order: clean_labels → label_product_map → AI extraction → ontology_objects → signals → changes → monitoring + run log. Raw pulls not rerun.
- **Result:** labels 1,321 → 1,322 (new **tramadol hydrochloride** label); change feed +17 (2 label + 15 D052 ranking events); signals unchanged; AI 0 model calls; monitoring all pass except DQ38. Run log build 3 shows exactly these changes ([A023](docs/05-approaches/A023-run-log-observer.md)).

### 2026-11-10 (2) — T1.2 run log (Compass v49)
- **Design changed while building (D055):** a Foundry dataset has one producer, so "every transform appends to one log" is impossible. Built one observer transform instead: [monitoring_run_log.py](foundry/pipelines/monitoring/monitoring_run_log.py) → `monitoring_run_log`. Unit tests 6/6 ([test_run_log.py](tools/m2_cost/tests/test_run_log.py)).
- **Foundry:** new file in `pipelines_clean`, committed, built twice: build 1 = 10 rows all "first run"; build 2 = 10 more, all unchanged; AI 21/21 from cache; DailyMed no change. History kept (20 rows). [A023](docs/05-approaches/A023-run-log-observer.md).
- **Seen:** `clean_label_versions` still 1,321 → the new label is not downstream yet.

### 2026-11-10 — T1.4 FAERS crossover (Compass v47)
- **Downloaded** 4 public FAERS quarters (2025q1–q4, 276 MB zips) to `prototypes/data/_faers_bench/` (git-ignored); with 2026q1–q2 = 6 quarters.
- **Built** [faers_crossover.py](tools/m2_cost/faers_crossover.py): runs the real full and incremental transform functions, parquet I/O, median of 2.
- **Measured (O5):** data work full 1.94 → 5.74 s, incremental 1.44 → 3.35 s (2 → 6 quarters); outputs identical at 6 quarters. Foundry calibration: 96–99% of build time is fixed cost.
- **Decision:** D054 proposed, then **approved by you** — full rebuild stays, incremental no longer built. Foundry: monitoring check `faers.incremental_quarters` (hard-coded pass) replaced by `faers.quarters_loaded` (2, pass); history 105 rows kept. No schedules exist in the pilot. Chart [43](docs/diagrams/png/43-faers-crossover-v1.png). A022, A015, DECISIONS (2 learnings), BACKLOG updated.

### 2026-11-09 (5) — Lever L1 built in Foundry (Compass v46)
- **You chose L1 + L2.** L1 built (D053): [raw_dailymed_spl.py](foundry/pipelines/raw/raw_dailymed_spl.py) skips writing when nothing changed and logs every run to `raw_dailymed_pull_log`; [monitoring.py](foundry/pipelines/monitoring/monitoring.py) reads freshness from the log. Unit test 6/6. Two Foundry commits (raw ingest, clean repos).
- **Measured (O4):** build 1 found 1 new label (1,321 → 1,322) and wrote; forced build 2 → index + XML **Aborted**, 59 s (was 1 m 25 s), 0 downstream reruns. Monitoring: freshness pass, history kept (84 rows).
- **Corrected:** saving is ≈ −48% on the DailyMed item (not −66%). Diagram [42 v2](docs/diagrams/png/42-ripple-cost-v2.png).
- **Not done:** L2 (needs the T1.4 crossover first); new label not yet propagated downstream.

### 2026-11-09 (4) — M2 Cost first pass (Compass v45)
- **Found the compute log** (read-only, Claude in Chrome): Resource Management → Analysis (project filter) and each dataset's History. Project: 18,430 compute-s in 30 days (transforms 42%, indexing 16%, LLM 13%, screen queries 18%, Contour 10%). No dollars on Developer Tier.
- **Ripple cost** ([lineage_cost.py](tools/m2_cost/lineage_cost.py) + [measured CSV](tools/m2_cost/foundry_usage_2026-11-09.csv)): FAERS quarter ≈ 1,340, DailyMed ≈ 1,275, recalls ≈ 480 compute-s per change. Monthly ≈ 43K, 89% daily DailyMed. Write-up [A022](docs/05-approaches/A022-compute-cost-observability.md), diagram [42 v1](docs/diagrams/png/42-ripple-cost-v1.png), optimization log O4–O6 candidates.
- **Not changed:** Foundry pipelines.

### 2026-11-09 (3) — D052 built in Foundry (Compass v44)
- **You approved D052.** Built via Claude in Chrome in repo `pipelines_clean` (one Foundry commit, 2 files): new [clean_faers_senders.py](foundry/pipelines/clean/clean_faers_senders.py) → `clean_faers_case_senders`; [ontology_signals.py](foundry/pipelines/ontology/ontology_signals.py) with IC025 rank, outlier flags, cluster caution. Both builds passed.
- **Foundry SQL:** 1,952 signals, ranked 1,073 → **1,070**, 12 single-source clusters, NAION semaglutide #2, Mylan fentanyl row unranked. Rule key unchanged, so triage decisions stay linked.
- **Not rebuilt:** change feed + monitoring (next build logs ~15 rule-caused signal changes). numbers.json (hand-in) left frozen.

### 2026-11-09 (2) — M1: the PRR outlier traced and prototyped (Compass v43)
- **Outlier:** Fentanyl · Anaesthetic complication neurological, PRR 89,943 (a = 244, c = 1; CI low 12,624). All 244 reports from **Mylan EU**, 5 batches, children, same 3 anaesthesia drugs, no age or event date. Not a formulary risk; our person-key fold can't see it (DQ44).
- **Prototype** ([outlier_prototype.py](tools/m1_outliers/outlier_prototype.py), local outputs, syn_v3): IC025 rank + flags + single-source cluster rule. ≤4-report signals in per-drug top-10s **20 → 2**; 4 clusters leave the ranking (1,072 → 1,068); NAION ranked #1 → #2. Write-up [A021](docs/05-approaches/A021-outlier-handling-robust-ranking.md), diagram [41 v1](docs/diagrams/png/41-outlier-handling-v1.png), **D052 proposed**, DQ44, 2 learnings.
- **M3 T4.1 done:** [officer-workflow-research-v1.md](docs/02-design-thinking/officer-workflow-research-v1.md) (recall = 7-step worklist; Class I + formulary = critical; triage Dismiss / Monitor / Escalate with reason; audit every click; ~15–25 min/morning saved, an estimate).
- **FDA, 9 Nov 2026:** class-wide NAION warning required for GLP-1 RAs; our pilot already ranks NAION as not in label (learning logged).
- **Not changed:** Foundry, numbers.json.

### 2026-11-09 — Demo 1 debrief + Demo 2 plan v1 (Compass v42)
- **Logged:** boss feedback ([meeting note](docs/03-meetings/2026-11-09-demo1-boss-feedback.md)): incremental setup + compute cost per change; ontology in depth + cost refactor; PRR outlier (sorted by PRR) and how we know metrics are right; data-engineering cost; officer workflow UI (colours, "X of Y reviewed", critical flags, "?" help, outlier/cost/lineage reachable, React linked to Palantir).
- **Decided (your answers):** UI = React + OSDK (new **D050**, proposed until the T5.0 spike); no fixed Demo 2 date; Claude finds the outlier row.
- **Made:** [demo2-plan-v1.md](docs/10-delivery/demo2-plan-v1.md) (6 gates, ~18 h you, ~80 h Claude) · diagram [40 v1](docs/diagrams/png/40-demo2-plan-v1.png) · BACKLOG v5 (Demo 2 rows; H2 superseded) · 2 learnings in DECISIONS · Compass v42 (history v41 saved).
- **Branch (D051):** Demo 2 work on `demo2` from main; the project record (Compass, decisions, logs, approaches, diagrams) copied over from `demo-prep`; the demo-prep pack itself stays on local `demo-prep`. Links into `docs/12-demo-prep/` only work on that branch.
- **Git gotcha:** after `git switch` was refused (dirty files), `git checkout demo-prep -- <files>` silently overwrote the uncommitted D051 edits; Claude re-applied them on `demo2`.
- **Not changed:** Foundry, numbers.json, hand-in set.

### 2026-11-08 (2) — Grand tutorial book + live SQL (Compass v41)
- **Book** ([book.html](docs/12-demo-prep/book/book.html) · [book.pdf](docs/12-demo-prep/book/book.pdf), 263 pages): 01 ground zero · 02 data sources attempt by attempt · 03 every transform · 04 ontology in depth · 05 how our thinking changed · 06 AIP/LLM before vs after · 07 SQL cookbook. Written by 7 parallel agents; 1 reviewer fixed 25 issues and left 5 open ([00-review.md](docs/12-demo-prep/book/00-review.md)). Builder [build_book.py](tools/demo_prep/build_book.py) (markdown 3.7 added to .venv).
- **SQL live (read-only, Claude in Chrome):** 20 queries, screenshots in `docs/12-demo-prep/shots/sql/`. All match numbers.json except: Class I active = 6 (new), 20 vs 22 change events (time zone?), `method` reserved alias.
- **Cue card:** timer and Start button removed; shows stop N / 23. A6 now says 6 Class I.

### 2026-11-08 — Demo-prep pack on local branch `demo-prep` (Compass v40)
- **Made** ([A020](docs/05-approaches/A020-demo-prep-skill-and-cue-card.md), D049): skill [foundry-demo](.claude/skills/foundry-demo/SKILL.md); single content file [content.py](tools/demo_prep/content.py) + builder [build_all.py](tools/demo_prep/build_all.py); [cuecard.html](docs/12-demo-prep/cuecard.html) (23 stops, timer); [tutorial.html](docs/12-demo-prep/tutorial.html) / [.pdf](docs/12-demo-prep/tutorial.pdf) (12 chapters); [narrative.md](docs/12-demo-prep/narrative.md) + 5 [explainers](docs/12-demo-prep/explainers/); diagram [39 v1](docs/diagrams/png/39-demo-prep-pack-v1.png).
- **Foundry (read-only, Claude in Chrome):** 32 captures; triage form opened and cancelled; nothing built, saved or edited.
- **Seen:** card 3 = 22 (was 26 on 5 Nov; rolling 30 days); project description still says "Pilot focus: opioids"; 2 object types at project root. 3 learnings added.
- **Not changed:** numbers.json, hand-in PDFs, deck.

### 2026-11-06 (13) — README for outside reviewers + repo check (Compass v39)
- **README rewritten** ([README.md](README.md)): "Reviewing this project? Start here" path (R00 → note → R02 → R06 → R07 → R09), headline numbers from [numbers.json](docs/11-handin/numbers.json), a data engineering table, "Run it yourself", known gaps (pharmacist, self-scored AI, syn_v3 ahead of Foundry). Old status was Compass v22.
- **Repo check:** every relative link in .md files resolves, except in the archived `proposals/2026-10-28-codex-draft/` (not adopted; left as is) and COMPASS history snapshots (root-relative links; archival). Stale numbers fixed: [rehearsal-plan.md](docs/11-handin/demo/rehearsal-plan.md) "AI on 2 labels" → 5; [foundry/README.md](foundry/README.md) status table; COMPASS "(proposed)" labels on decisions accepted 6 Nov, and a duplicate v38 change-log row (now v39).
- **New:** [sharing-with-reviewers.md](docs/10-delivery/sharing-with-reviewers.md). Checked in Foundry: plan allows 5 users; invite via Control Panel → Manage users → Add new user; org `kestrel` gets Viewer on the project by default; Workshop link recorded.
- **Not changed:** numbers.json, hand-in PDFs, Foundry.

### 2026-11-06 — Reusable kickoff prompt for a website project
- **Made:** [website-project-kickoff-prompt.md](docs/13-reuse/website-project-kickoff-prompt.md): paste-ready prompt that carries this project's rules (manual git, Compass, activity log, decisions vN, approaches, diagrams, personas, backlog) to a website repo, plus a new technical-scoping section (SCOPE.md).
- **Not changed:** Compass, decisions, hand-in set. Outside the Soragence hand-in.

### 2026-11-06 — Batch decision: 12 accepted, D041 v2 built, duplicate link deleted (Compass v38)
- **Decisions:** you accepted D006, D015 (target only; benchmark stays cut), D025–D029, D037, D045–D048, and D041 v2 ([DECISIONS](docs/06-decisions/DECISIONS.md) change rows). Pharmacist stays a documented gap.
- **D041 v2 in Foundry** ([A019](docs/05-approaches/A019-widen-ai-to-semaglutide.md)): `PILOT_SETIDS` + 3 semaglutide labels → 21 sections, 745/745 quotes grounded; 12 model calls (44,869 + 26,226 tokens), then a forced rebuild made 0 calls (21/21 cached, O1b). Signals unchanged (1,952 / 1,073; change feed 0 signal changes). NAION: labels also read by AI = 3; the AI found retinopathy terms but no optic-nerve term. Monitoring run 3: grounded 1.0, 0 section errors.
- **Workshop v0.10.0:** page 1 has a new table "What the AI read in these labels" (reaction · section · word-for-word quote · label). First version squeezed the triage button; fixed with *Enable scrolling* on the evidence section. Screens: [app-1d](docs/11-handin/screens/app-1d-naion-ai-read-3.jpg), [app-1e](docs/11-handin/screens/app-1e-ai-quotes-panel-naion.jpg).
- **Ontology:** duplicate Signal → Drug link type deleted after checking no Workshop variable used it; 10 MSSM link types.
- **Docs:** [numbers.json](docs/11-handin/numbers.json) updated (D041 v2 keys), optimization log O1b, [eval](eval/ai-eval-v1.md) D041 v2 section, ontology/AI READMEs, 4 learnings; hand-in reports, deck, demo guide and diagrams refreshed by one agent.

### 2026-11-06 (12) — syn_v3: Allodynia → "dysesthesia" (Compass v38)
- **Changed:** [label_synonyms.py](foundry/pipelines/ontology/label_synonyms.py): new medium row, Allodynia removed from the rejected list, `SYN_VERSION = "syn_v3"`. Local only.
- **Measured (local re-run):** signals 1,952 (same) · ranked 1,073 → 1,072 · possibly in label 108 → 109. Only Tirzepatide · Allodynia (#5) changed status ([A014 update](docs/05-approaches/A014-label-faers-synonym-table.md)).
- **Found:** 27 ranked signals in other drugs swapped rank because of tied chi² (no tie-break) → [DQ43](docs/07-data-quality/data-issues-register.md), learning in DECISIONS.
- **Not done:** Foundry push and re-freezing [numbers.json](docs/11-handin/numbers.json). The hand-in set still quotes syn_v2 numbers on purpose.

### 2026-11-05 (evening, 11) — F01 run v2: 3 more public sources
- **Re-ran the 6 samples** with Europe PMC, FDA "Potential Signals of Serious Risks" (70 quarterly pages, 785 rows) and OnSIDES v3.1.1 (85 MB, CC BY 4.0). New tool [research_sources.py](tools/lit_review/research_sources.py). Results: [rerun-v2-multi-source.md](docs/12-features/ai-literature-review/samples/rerun-v2-multi-source.md).
- **Result:** no verdict flipped. FDA listed NAION (Q4 2024) and Dysaesthesia (Q1 2024) for the GLP-1 class, so samples 01 and 04 are stronger. Europe PMC: 0 new on-topic papers.
- **Learned:** FDA's list is the best add-on. FDA wording ≠ MedDRA terms, so a formulary-wide check needs a mapping table (like A014). OnSIDES has thin GLP-1 coverage (tirzepatide: 0 US labels).
- Compass not bumped (exploration only).

### 2026-11-05 (evening, 10) — Exploring F01: AI review backed by papers
- **Idea:** no pharmacist reviewer is available, so: an AI reads PubMed for the officer's watch list and writes a cited verdict; a pharmacist signs it later. New [feature folder](docs/12-features/ai-literature-review/README.md), [A018](docs/05-approaches/A018-ai-literature-review.md) (Trying, not in pilot scope).
- **Samples (6):** 2 real (semaglutide NAION, tirzepatide allodynia) · 1 plausible, FAERS evidence only (semaglutide cyclic vomiting) · 3 noise or not enough evidence (fentanyl anaesthesia-context term, morphine Ewing's = confounding by indication, buprenorphine SMA syndrome). [FINDINGS](docs/12-features/ai-literature-review/FINDINGS.md).
- **Learned:** tirzepatide · Allodynia is probably a synonym miss (Zepbound label lists "dysesthesia"); syn_v3 row proposed, not added (DECISIONS learning).
- **Cost:** ~$0.09/review on Opus 5.5 (estimate); 25-signal watch list ≈ $2.20 + ~50 pharmacist minutes ([cost-estimate](docs/12-features/ai-literature-review/cost-estimate.md)).
- **New tool:** [tools/lit_review/fetch_evidence.py](tools/lit_review/fetch_evidence.py) (NCBI E-utilities, free). PubMed connector not connected; same database.
- Compass not bumped (exploration only; no phase, scope or decision change).

### 2026-11-05 (day, 9) — Hand-in Phase D: review → fix loop (Compass v37)
- **Reviews** (all in [docs/11-handin/reviews](docs/11-handin/reviews/)): first-time reader (no front door, mixed label meanings, no drug-safety primer); fact-check (6 wrong · 17 stale · 7 inconsistent · 3 unsourced); 💊 safety officer (traces stopped one click short of the source; recall wording implied inventory data; unmeasured "under two minutes"); cohesion check (17 wording mismatches, all numbers consistent); evaluator re-score v2.
- **Fixed:** one wording for every term ([phase-d-fix-brief](docs/11-handin/reviews/phase-d-fix-brief.md)); new [R00 Start here](docs/11-handin/reports/pdf/R00-start-here.pdf); R01 drug-safety primer; R04 now a click-by-click user guide + editor guide; label legend fixed in the style kit; architecture note corrected (still 1 page); deck: DailyMed click + openFDA tab are now required trace stops; demo guide: ripple table checked against the code.
- **Diagrams v2:** 30 (O3 measured), 32 (label checks in code order), 36 (demo map, 23 stops), 37 (ripple map: decisions stay linked, no stale flag = known gap).
- **Learned:** NAION is a known positive — EMA PRAC (6 Jun 2025) and WHO (27 Jun 2025) call it a very rare semaglutide side effect; our 3 US labels do not mention it (DECISIONS learning). The real proposed list is 12 decisions, not 6. An existing triage decision gets no "stale" flag when its evidence changes.
- **Register:** DQ04 and DQ06 marked "left as a known gap"; DQ38 34% (Foundry) vs 35% (profile) noted. Optimization log: partitioning row (D048, proposed).
- **Moved:** style sample PDF to [tools/handin/sample](tools/handin/sample/R00-sample.pdf), out of the hand-in folder.

### 2026-11-05 (morning, 8) — Baseline gate passed; O3; hand-in agents (Compass v36)
- **O3 (D047):** DailyMed pull reuses XML already held for the same setid + version → 1 m 23 s (was 3 m 23 s), 2 downloads (was 1,321). O3a column pruning tried, no real gain, reverted. [Optimization log](docs/08-optimization-log/optimization-log.md).
- **AI eval:** [eval/ai-eval-v1.md](eval/ai-eval-v1.md): strict recall 35/35, precision ≤ 35/37, F1 0.97 (target 0.85), grounded 448/448; limits stated.
- **Gate:** full downstream rebuild (8 builds) → counts equal, 0 new change events, AI 0 model calls, 2 triage decisions survive, Data Health checks passed; 5/5 random flags traced to FAERS rows and label text. [baseline-gate.md](docs/11-handin/baseline-gate.md), [numbers.json](docs/11-handin/numbers.json), 13 [screenshots](docs/11-handin/screens/README.md).
- **Workshop v0.8.0:** module title MSSM, page 2 section titles.
- **Agents:** style kit done ([tools/handin](tools/handin/README.md)); diagram set v1 done ([README-handin](docs/diagrams/README-handin.md), 30–37 + draw.io); running: rubric check, reports R01–R08, architecture note, deck, demo guide ([shared brief](docs/11-handin/AGENT-BRIEF.md)).

### 2026-11-05 (early, 7) — Step 11: three-question screen + monitoring (Compass v35)
- **Change feed (D045):** [ontology_changes.py](foundry/pipelines/ontology/ontology_changes.py) → 2,898 dated events (recalls reported/terminated, label versions) + build-to-build diff of signals/recalls/labels; `ontology_source_status`. No-change build adds 0; planted change gives exactly 3 events. New objects MSSM Change Event, MSSM Source Status.
- **Screen:** pages 0 · Morning brief (metric cards 1,073 · 126 · 26 + as-of table), 2 · Recalls (filter through the Recall↔Drug link), 3 · What changed (date range = since my last review); header tabs. [foundry/ontology README](foundry/ontology/README.md).
- **Monitoring (D046):** [monitoring.py](foundry/pipelines/monitoring/monitoring.py): 21 checks per build + drift replay; grounded 448/448; warnings: reporter type blank 34%→72% (DQ38), recalls ×3.3 in 4 weeks. 4 Foundry Data Health checks ([record](foundry/monitoring/README.md)). DailyMed pull retries 429s (committed in Foundry, not yet rebuilt).
- **Mistake:** a duplicate Signal→Drug link type was created; recorded, not deleted.
- **Agents:** research on sources + pharmacist review done → [another-month file](docs/09-roadmap/another-month-sources-and-pharmacist-review.md); style kit running. New persona files in `.claude/agents/` (researcher, report-writer, deck-designer, demo-director, first-time-reader, fact-checker).

### 2026-11-05 (early, 6) — D044 accepted (Compass v34)
- You accepted D044 (incremental FAERS beside the full rebuild; signals keep the full rebuild until incremental is measured faster). No code change.

### 2026-11-05 (early, 5) — Step 10: incremental FAERS (Compass v33)
- **Built:** [clean_faers_incremental.py](foundry/pipelines/clean/clean_faers_incremental.py) (state + per-quarter log; one new quarter per build; replay on identity change). [clean_faers.py](foundry/pipelines/clean/clean_faers.py) now shares its rules as `suspects()` and `finish()`; its output is unchanged. Local runner reads "previous" outputs ([run_local.py](foundry/tools/local_run/run_local.py)).
- **Gate (Foundry SQL, EXCEPT ALL both ways):** 0 differences in all 3 outputs (792,346 / 2,554,017 / 373,522 rows). Q2 replaced 26,681 cases and deleted 655. Replay tested locally only.
- **Measured:** full rebuild 32 s; incremental add-Q2 88 s (state 62 s + outputs 26 s). Not faster at 2 quarters → signals keep the full rebuild (O2).
- **Decided:** D044 proposed. Docs: [A015](docs/05-approaches/A015-incremental-faers.md), DECISIONS (5 learnings), optimization log O2, READMEs, Compass v32 snapshot → v33.

### 2026-11-05 (early, 4) — Synonym table syn_v2 (Compass v32)
- **Review:** top 12 ranked signals per drug; each candidate phrase checked in that drug's reference labels before banding. 3 high, 18 medium, 2 rejected ([label_synonyms.py](foundry/pipelines/ontology/label_synonyms.py), A014 update).
- **Result (local = Foundry):** ranked 1,115 → **1,073**; possibly-in-label 72 → 108; signals 1,959 → 1,952; 0 duplicate keys; label check `syn_v2`.

### 2026-11-05 (early, 3) — Drug filter on the screen (Compass v31)
- **Built:** filter list (pill "Ingredient Name", ranked counts per drug) above the table; new variable *Ranked signals for chosen drugs* = *Ranked signals* + filter; table re-pointed (columns and sort kept). Published.
- **Tested in View mode:** choosing semaglutide shows only semaglutide in rank order: NAION #1, Gastrointestinal hypomotility #2, Weight increased #3. Notes in [foundry/ontology README](foundry/ontology/README.md#workshop-module), A012 update.

### 2026-11-05 (early, 2) — D016 v3 buckets (Compass v29)
- **Changed:** wider efficacy / product-use / abuse / social / administrative patterns in [ontology_signals.py](foundry/pipelines/ontology/ontology_signals.py) (list in DECISIONS, D016 v3, accepted by you). Kept clinical on purpose: weight increased, eating-behaviour terms, fall.
- **Result (local = Foundry):** ranked 1,210 → **1,115**; signals 1,959 unchanged; 0 duplicate keys; evaluation ids unchanged. NAION is now #1 for semaglutide; "Gastrointestinal hypomotility" (#2) is a synonym-v2 candidate.
- **Docs:** A013 follow-up section, DECISIONS (D016 v3 + learning), READMEs, Compass v28 snapshot → v29.

### 2026-11-05 (early) — Label ↔ FAERS synonym table (Compass v27)
- **Local replica:** the whole 13-drug pipeline now runs on this machine and equals Foundry. Found on the way: DailyMed rate-limited the local pull (HTTP 429 for 744 labels, recorded as error rows, refetched slowly); the runner's reader needed full-row type scanning.
- **Leads → table:** [synonym_candidates.py](foundry/tools/local_run/synonym_candidates.py) found leads for 232 of 1,550 unlabeled clinical terms; I reviewed 209 into [label_synonyms.py](foundry/pipelines/ontology/label_synonyms.py) (64 high rows, 54 medium, 115 rejected; [leads-v1.txt](eval/synonyms/leads-v1.txt)). Also fixed 3 missing US spellings.
- **Result (same data):** ranked 1,355 → 1,346 (spelling) → **1,210** (synonyms); 72 "possibly in label". Foundry equals local exactly. New dataset `ontology_label_synonyms`.
- **Finding:** NAION is in no semaglutide label (0 of 36 safety sections) and stays ranked 2nd, so it is a real unlabeled signal.
- **Decided:** D043, accepted by you (Compass v28). Docs: [A014](docs/05-approaches/A014-label-faers-synonym-table.md), DECISIONS (4 learnings), READMEs, DQ09 updated.

### 2026-11-04 (night, 8) — Step 9: 13-drug formulary end to end (Compass v26)
- **Changed:** `INGREDIENTS` in the 4 raw API pulls → 13 drugs; `in_slice` true for all 13 ([clean_drug_identity.py](foundry/pipelines/clean/clean_drug_identity.py)). Edited in Foundry with find-and-replace, committed in both repos.
- **Raw = source** for every drug: recalls 930 rows (900 recalls), Drugs@FDA 663, NDC 1,824, DailyMed 1,321 labels; 0 error rows; ~50 openFDA calls, so no API key needed yet.
- **Bug found:** DailyMed answered HTTP 200 with the text "None" for 2 tramadol labels, and the label build crashed. Fixed in [clean_labels.py](foundry/pipelines/clean/clean_labels.py) (DQ42).
- **Result:** FAERS 373,522 drug-reaction rows; 14,921 stats → 2,047 signals (1,355 ranked). Oxycodone identical to step 8 (the test decision still matches). Semaglutide reports 21,034 = Oct 20 walkthrough. 0 duplicate keys; AI cache 0 calls; Ontology re-indexed.
- **Seen:** for GLP-1s, synonym misses and efficacy terms top the list; NAION is ranked 3rd for semaglutide. Decided: D031 v5 (13 drugs, via G1). Docs: [A013](docs/05-approaches/A013-widen-to-formulary.md), DECISIONS, READMEs, DQ42.

### 2026-11-04 (night, 7) — Workshop polish v0.3 (Compass v25)
- **Numbers:** PRR 1 decimal, CI 2, χ² 1, mass share 2. Set as number format on the MSSM Signal properties in Ontology Manager; the stored values are unchanged.
- **Decisions table:** fixed 160 px height (it was collapsed); columns Decided at · Decision · Reviewer · Rationale · Evaluation id.
- **Evidence list:** 22 rows in reading order with plain labels (why flagged → label check → trace). Edited through the widget JSON config (learning logged).
- **Checked in View mode:** Myoclonus shows PRR 15.2 (CI 9.36–24.8), χ² 201, 33 labels searched, and the step 8 test decision.
- **Not done:** the label quote does not apply to "not in label" signals; the plan is to link each signal to the labels searched. Reviewer shows a user ID.

### 2026-11-04 (night, 6) — Step 8 done: Workshop screen + triage (Compass v23)
- **Built:** Workshop module **MSSM Safety Officer** in `Workshop/` (published v0.2.0). Left: ranked signals (125, sorted by rank, plain column names). Right: *Triage this signal* button → Create MSSM Triage Decision with Subject Type / Subject Key / Evaluation Id filled from the selected signal and locked; decisions for that signal; full signal record. Details: [foundry/ontology README](foundry/ontology/README.md#workshop-module).
- **Gate:** selected *Oxycodone · Myoclonus* → submitted "reviewing" (rationale marked STEP 8 WORKSHOP TEST) → "Edits successfully applied" → full reload → row still there (decided 8:19 PM, evaluation id `cbcd091262d23bd6`) ✅.
- **Accepted by you:** D023 v2, D016 v2, D042 (Compass v24).
- **Docs:** [A012](docs/05-approaches/A012-signal-statistics-and-workshop.md); DECISIONS: **D042**, **D023 v2**, **D016 v2** (all proposed, need your OK) + 4 learnings; foundry READMEs (curated RIDs, new object types and links, Workshop); Compass v22 snapshot → v23.
- **Open polish:** PRR shows 12 decimals; decisions table too short; "Toothache"-type noise still ranked → synonym table + pharmacist read.

### 2026-11-04 (night, 5) — Step 8 started (not finished)
- **Built:** [ontology_signals.py](foundry/pipelines/ontology/ontology_signals.py) in `pipelines_clean` → `ontology_ae_stats` 1,382 rows, `ontology_signal_signals` 271 (125 ranked, 80 with "mostly_mass_reports" caution). PRR matches the Oct 20 prototype (Drug dependence a=506, PRR 114.7). Label check: 127 AI-term matches, 87 text matches.
- **Found:** a Canadian mass-polypharmacy cluster (465 of 3,408 oxycodone cases have ≥30 drugs; median 122 drugs, ages changing) put pemphigus, rheumatic fever etc. at the top. D023's exact-person rule misses it. Fix in code (proposed **D023 v2**, needs your OK): reports with ≥30 drugs leave the primary population; their counts stay visible. D016 buckets widened (social/legal, counterfeit, developmental, administrative).
- **Ontology:** object types MSSM Signal, MSSM AE Stat; links Signal→Drug, AE Stat→Drug, Signal→AE Stat, Triage Decision→Signal (on subject_key). Saved.
- **Incident:** the browser resized mid-step and the signals code was pasted into `ai_label_extraction.py`; restored to p2 before any build (master verified clean).
- **Not done:** Workshop screen; docs (A012, D023 v2, Compass bump); mirror READMEs.

### 2026-11-04 (night, 4) — Prompt p2: one reaction per item (Compass v22)
- **Changed:** `PROMPT_VERSION` p1 → **p2** in [ai_label_extraction.py](foundry/pipelines/ai/ai_label_extraction.py). New rules: split lists, name included sub-conditions, list risk headings, drop severity words, no mechanisms or programmes. The new cache key meant 9 fresh calls, as intended.
- **Result:** 448 reactions, **448/448 quotes exact**. Strict recall on the 4 short gold sections: **0.31 → 1.00**; extras: "adverse drug effects", "liver transplant". 44.6k prompt / 45.2k completion tokens, 202 s. Scorer now has `--strict` ([check_gold.py](foundry/tools/local_run/check_gold.py)); details in [A011](docs/05-approaches/A011-ai-label-extraction-pilot.md) and the [run notes](eval/gold-set/runs/step7-run1-notes.md).

### 2026-11-04 (night, 3) — Step 7: AI label extraction pilot (Compass v20)
- **Built:** [ai_label_extraction.py](foundry/pipelines/ai/ai_label_extraction.py) in `pipelines_clean` (lightweight, incremental). Libraries `palantir_models` + `language-model-service-api` added. Model **Claude Sonnet 5.5** imported into the project (your OK). Outputs `ai_label_section_extractions` (9) and `ontology_labeled_reactions` (403). New object type **MSSM Labeled Reaction**, linked to MSSM Label.
- **Run 1:** 9/9 sections `ok`, 403 reactions, **403/403 quotes found exactly**. 41.7k prompt + 29.1k completion tokens, 143 s model time.
- **Gold:** [step7-pilot-gold-v1.json](eval/gold-set/step7-pilot-gold-v1.json), frozen before scoring. Recall **32/35 = 0.91** on the 4 short sections ([notes](eval/gold-set/runs/step7-run1-notes.md)). Misses: paralytic ileus ×2, hepatotoxicity. The model groups terms ("addiction, abuse, and misuse"), so prompt p2 will split them.
- **Cache (gate):** after forcing an upstream rebuild with the same text, 9/9 came from cache with **0 model calls** (optimization log O1).
- **Problems met:** `AccessWithoutImportDenied` (fixed by importing the model via the inline RID picker) · `polars(mode="previous", schema=dict)` error (read without schema) · the repo Build button skipped the incremental job (used the dataset page Build) · the VS Code workspace was stale and is not used. All logged as learnings.
- **Decided:** D041, **accepted by you**. Approach [A011](docs/05-approaches/A011-ai-label-extraction-pilot.md). Snapshot [Compass v19](docs/00-compass/history/COMPASS-v19.md).

### 2026-11-04 (late night, 2) — Step 6: first Ontology path + Action save (Compass v18)
- **Built:** [ontology_objects.py](foundry/pipelines/ontology/ontology_objects.py) (in repo `pipelines_clean`), giving 9 curated datasets in `Data/curated`: 4 object tables, 4 join tables and 1 empty Action-owned table. Keys: 0 null, 0 duplicate.
- **Ontology (built by hand in Ontology Manager; record in [foundry/ontology](foundry/ontology/README.md)):** object types MSSM Drug 13 · Product 141 · Label 263 · Recall 25 · Triage Decision. Link types: Drug↔Product, Product↔Label, Product→Reference Label (foreign key), Recall↔Product, Recall↔Drug. Action "Create MSSM Triage Decision" (create only; ID, reviewer and time set by the system; 4 allowed decisions).
- **Gate (Object Explorer):** "Oxycodone" is the first hit by title · Oxycodone → 141 products, 25 recalls (no multiplied records) · OxyContin NDA022272 → Reference Label → v44 PLR (T13) ✅.
- **Action save proven:** submitted 1 test decision (recall D-0338-2026, "monitoring", rationale marked as a test). Forced a rebuild of the backing dataset and reloaded: the decision is still there ✅. Closes the blocker open since step 1.
- **Learned:** the Ontology Manager form preview is a test run only; apply from Object Explorer → Actions. New object and link types need ~30–60 s of indexing. An unchanged dataset needs Force build.
- **Decided:** D040 (Ontology path v1), **accepted by you**. Approach [A010](docs/05-approaches/A010-first-ontology-path.md). Snapshot [Compass v17](docs/00-compass/history/COMPASS-v17.md).
- **Small follow-ups:** move the Reference Label link type from `Data/curated` to `Ontology/Links`; add object type descriptions; idempotency token on the Action (step 8).

### 2026-11-04 (late night) — Step 5: clean baseline (Compass v17)
- **Built** in `Pipelines/pipelines_clean` (polars lightweight), three new mirrors: [clean_faers.py](foundry/pipelines/clean/clean_faers.py), [clean_labels.py](foundry/pipelines/clean/clean_labels.py), [clean_recalls.py](foundry/pipelines/clean/clean_recalls.py).
- **FAERS (Foundry = local = Oct 20 prototype):** `clean_faers_cases_current` 792,346 cases (D022: upsert by caseid, max caseversion, then each quarter's deletes) · `clean_faers_case_reactions` 2,554,017 case × reaction rows (background for PRR in step 8; **new dataset, contract addition**) · `clean_faers_drug_reaction` 75,006 oxycodone rows. Oxycodone suspect cases 4,464 → **3,408 after the D023 fold** (1,530 cases suppressed in 7 clusters across all drugs). Roles: SS 2,459 · PS 1,511 · PS+SS 451 · I 43 (D021). Built with Foundry's default memory; ~12 s and 2.9 GB peak locally.
- **Labels:** `clean_label_versions` 263 (all have XML and an effective date; 109 modern PLR format) · `clean_label_sections` 1,160 safety sections (Boxed Warning, Contraindications, Warnings and Precautions, Warnings, Precautions, Adverse Reactions; the D037 list), sub-sections folded into the parent text, 0 empty. OxyContin v44 has its 4 PLR sections.
- **Recalls:** `clean_recalls_current` 25 (4 Ongoing, 21 Terminated) · `clean_recall_product_match` 58 rows: every recall gets an ingredient row; 11 package matches with high confidence; **all 4 active recalls match a listed package**; 20 NDCs no longer in the NDC directory kept with a reason (G4).
- **Checks in Foundry SQL:** 0 duplicate keys in all 7 datasets; all counts equal the local run.
- **Problem met again:** the VS Code auto-sync rejected one commit; "Update" kept the file this time (it had been auto-committed). Committed each file right after pasting.
- **Tools:** local harness reads files datasets (`filesystem().ls()/open()`); `out/raw_faers_quarter_files` is a link to `prototypes/data/_faers_bulk`. Snapshot [Compass v16](docs/00-compass/history/COMPASS-v16.md).

### 2026-11-04 (night) — Step 4: shared drug identity (Compass v16)
- **Built:** new Foundry repo `Pipelines/pipelines_clean` (polars lightweight transforms; no external sources). Mirrors: [clean_drug_identity.py](foundry/pipelines/clean/clean_drug_identity.py), [clean_label_product_map.py](foundry/pipelines/clean/clean_label_product_map.py), [README](foundry/pipelines/clean/README.md).
- **Results (Foundry = local):** `clean_drug_ingredients` 13 (D018; oxycodone `in_slice`) · `clean_drug_identity` 8 strings: OXYCODONE → 7804 `exact_in`, OXYCODONE HYDROCHLORIDE / TEREPHTHALATE → 7804 `exact_pin`, 5 combination partners (acetaminophen, aspirin, ibuprofen, naloxone, naltrexone) kept as `no_formulary_match` · `clean_drug_product_map` 141 applications (127 ANDA, 14 NDA; 83 combination; 51 marketed) · `clean_drug_package_map` 937 packages (895 by application, 42 bulk/unapproved by `labeler:` key; all 11-digit normalised) · `clean_label_product_map` 269 rows (265 matched, 3 application not in the Drugs@FDA pull, 1 label with no approval id; 35 owner labels = 15 exact + 20 first-word name matches).
- **Checks in Foundry SQL:** 0 duplicate keys in all 5 datasets; OxyContin chain 7804 → NDA022272 (KNOA PHARMA) → 59011-410-10 (`59011041010`) → label `bfdfe235…` v44 reference = **1 row** (reference trace T13).
- **Found:** only 71 of 141 oxycodone applications have any DailyMed label (most others discontinued ANDAs); 34 have the owner's (reference) label. Products with no owner label are flagged `product_has_owner_label = false`, not guessed (G4).
- **Problem met:** the VS Code workspace (opened automatically when the repo was created) kept auto-committing "Sync remote branch". One commit was rejected, and "Update then build" then dropped an uncommitted file; re-added and committed. Lesson logged.
- **Tools:** local harness now warns about all-null columns; new [check_identity.py](foundry/tools/local_run/check_identity.py). Snapshot [Compass v15](docs/00-compass/history/COMPASS-v15.md).

### 2026-11-04 (evening) — Repo made cloud-ready
- **Why:** you'll continue from a cloud session linked to GitHub, which has no access to Foundry, this laptop, or chat memory.
- **Updated:** [README](README.md) (status, requirements, 12-step plan with progress, Foundry map) · [foundry/README](foundry/README.md) (every source/repo/dataset with RID and counts, how a change reaches Foundry, gotchas) · new [pipelines/raw/README](foundry/pipelines/raw/README.md) · new local test harness [foundry/tools/local_run](foundry/tools/local_run/README.md) (reproduces the Foundry counts 2/271/25/141/313) · new [cloud session guide](docs/10-delivery/cloud-session-guide.md) with the step 4 prompt.
- **Cloud on hold (your call):** cloud sessions can't drive the browser/Foundry, which was the main reason for using them. Work continues locally with Claude in Chrome. The guide stays for later; git option (guide §2) not chosen. Pharmacist review packet discussed, not built (plan: after step 7, ~45–60 min ask).

### 2026-11-04 (later) — Contracts accepted, first real raw pull (Compass v14)
- **Step 2:** [dataset contracts v1](docs/04-architecture/dataset-contracts-v1.md) written and accepted with all gate defaults (D039; D020–D024 now Accepted).
- **Step 3, pull 1:** `Data/raw/raw_openfda_enforcement` built from [raw_openfda_enforcement.py](foundry/pipelines/raw/raw_openfda_enforcement.py): 25 oxycodone recalls, 15 columns, `result_total` 25, source updated 2026-10-28. Matches the 25 in the [volume profile](docs/07-data-quality/source-profiles/06-data-volume-13-ingredients.md).
- **Bug caught:** the first build gave 11 rows. Without parentheses, openFDA silently dropped the first OR term. Fixed and rebuilt (learning logged).
- **Step 3, pull 2:** [raw_openfda_products.py](foundry/pipelines/raw/raw_openfda_products.py) builds `raw_openfda_drugsfda` (141 applications) and `raw_openfda_ndc` (313 products), both equal to openFDA totals. OxyContin NDA022272 (sponsor KNOA PHARMA) present, with 8 linked NDC products. Drugs@FDA needed `products.active_ingredients.name`: `openfda.generic_name` alone finds 47 of 141.
- **Step 3, pull 3:** new source `src_dailymed_api` (dailymed.nlm.nih.gov, egress approved by you, code import on, exports off). [raw_dailymed_spl.py](foundry/pipelines/raw/raw_dailymed_spl.py) writes `raw_dailymed_spl_index` (263 oxycodone labels = DailyMed total) and `raw_dailymed_spl_xml` (263 XML, 14.2 MB, 0 errors, 0 version mismatches). OxyContin `bfdfe235…` v44, effective 20260624, matches reference trace T13.
- **Step 3, pull 4:** new source `src_rxnav_api` (rxnav.nlm.nih.gov, egress approved by you, code import on, exports off). [raw_rxnorm.py](foundry/pipelines/raw/raw_rxnorm.py) writes `raw_rxnorm_lookup` (oxycodone → 7804; oxycodone hydrochloride → 82063, the salt, showing why D020 strips salts) and `raw_rxnorm_related` (271 concepts: BN 10, SCD 56, SBD 37, MIN 5 …), RxNorm 02-Nov-2026. Tested locally with stand-ins for the Foundry library before building. Contracts updated with the as-built search methods and the new `raw_rxnorm_related`.
- **Step 3, pull 5:** new source `src_faers_files` (fis.fda.gov, egress approved by you, code import on, exports off). [raw_faers_quarters.py](foundry/pipelines/raw/raw_faers_quarters.py) stores every file of the 2026 Q1 and Q2 ZIPs unchanged in `raw_faers_quarter_files` (files dataset), plus `raw_faers_quarter_manifest`: Q1 19 files / 352,984,542 bytes, Q2 18 files / 337,724,653 bytes, 0 errors. ZIP sizes and the DRUG26Q1 sha256 equal the copies downloaded on 2026-10-20. Tested locally on those ZIPs first. **Step 3 complete; snapshot [Compass v14](docs/00-compass/history/COMPASS-v14.md) → v15.**
- **Also:** you added secret `OpenFdaApiKey` (not yet used in code). Secret names must be alphanumeric, so the key secret is `OpenFdaApiKey`. Code is now pasted into the Foundry editor (auto-indent mangled typed code).

### 2026-11-04 — Foundry access proven, first dataset built (Compass v13)
- **How:** you logged in to Foundry in Chrome; Claude worked through Claude in Chrome. You did the security clicks yourself (egress approval, code-import toggle).
- **Built in Foundry:** 9 top-level folders + subfolders (`Data/raw|clean|curated|quarantine`, `Ontology/Objects|Links|Actions`, `AIP/Logic|Evals`) · `AIP/Logic/scratch_aip_access_test` · source `Data/raw/src_openfda_api` · Code Repository `Pipelines/pipelines_raw_ingest` · dataset `Data/raw/raw_openfda_enforcement_access_test` (1 row, HTTP 200, recall D-0338-2026, oxycodone 5 mg, Class II, Ongoing).
- **Proven:** AIP model replies (GPT-5.6 Sol, "AIP OK" in 2.9 s); openFDA reachable from a Foundry build. **Not proven:** Action save.
- **Decided:** D031 v4 (no fixed demo date; cut list v3 stays default scope) · D038 (openFDA via REST API source + external transform). Approach [A009](docs/05-approaches/A009-openfda-rest-ingestion.md). 4 learnings. Record: [access results](docs/10-delivery/2026-11-04-foundry-access-results.md). Code mirror: [raw_openfda_enforcement_access_test.py](foundry/pipelines/raw/raw_openfda_enforcement_access_test.py). Snapshot: [Compass v12](docs/00-compass/history/COMPASS-v12.md).
- **Not done:** openFDA key secret; `request_url` loses the query string (store params in their own column next time); BACKLOG hours not re-estimated; Delivery Lead not run.

### 2026-11-02 — Reference set v2: 30 cross-source drug traces (Compass v12)
- **Why:** the v1 30-case pack wasn't defensible. Codex wrote the questions and its own answers in one pass, the FAERS oxycodone capture failed, and one SrLC file was really Ozempic.
- **Built:** [proposals/2026-11-02-gold-set-v2/](proposals/2026-11-02-gold-set-v2/). 62 drugs screened → 35 eligible → 30 traced through RxNorm, NDC, Drugs@FDA, DailyMed, SrLC, FAERS, enforcement and ClinicalTrials.gov (240 answers). Questions frozen before answers; identity guard on every capture; independent verifier (3,403/3,403 checks pass); live re-check (530/530 identical, 30/30 answers unchanged); 30 [case cards](proposals/2026-11-02-gold-set-v2/cards/); diagram [20-gold-trace-v1](docs/diagrams/png/20-gold-trace-v1.png).
- **Found:** the v1 403 was openFDA requiring a key for count queries with `limit>100`. The key now lives in your shell profile and is redacted in saved URLs. Other findings: FAERS substance queries mix products (Chantix vs Tyrvaya); the recall `openfda.package_ndc` list is application-wide; Lyrica's DailyMed label (effective 2020) lags a 2025 SrLC change.
- **Decided (proposed):** D037 plus the dataset's "label mentions" rule; 4 learnings. Approach [A008](docs/05-approaches/A008-gold-set-v2-cross-source-traces.md). v1 superseded. Snapshot: [Compass v11](docs/00-compass/history/COMPASS-v11.md).
- **Not done:** pharmacist review of S4 calls and S6 synonyms; BACKLOG hours not updated; Delivery Lead not run.

### 2026-10-31 — Foundry conventions and project learning/build roadmap (Compass v11)
- **Research:** inspected Data Forge's 11-video introductory playlist; read auto-generated transcripts for episodes 3 (folders), 6 (medallion pipeline), and 9 (Ontology Manager); cross-checked official Palantir docs. Other video content is not claimed reviewed.
- **Created:** [reference entry point](docs/04-architecture/foundry-conventions/README.md), [conventions](docs/04-architecture/foundry-conventions/conventions-v1.md), [12-step build order](docs/04-architecture/foundry-conventions/project-build-order-v1.md), [source/timestamp notes](docs/04-architecture/foundry-conventions/tutorial-research-2026-10-31.md), [A007](docs/05-approaches/A007-foundry-medallion-conventions.md), medallion and ontology diagrams (Mermaid, PNG/PDF, editable draw.io).
- **Decided:** D036 — keep the existing local raw/clean/ontology layout; explain bronze/silver/gold responsibilities; use explicit naming and grain/key contracts and a dependency roadmap. This is a documentation standard, not approval of proposed clinical/source/scope decisions.
- **Status:** no Foundry build performed; no speed/cost result claimed. Oct 27 capacity estimate marked historical. Parked A006 / D032–D035 are not adopted. Snapshot: [Compass v10](docs/00-compass/history/COMPASS-v10.md).

### 2026-10-27 — Restart after a lost week (Compass v10)
- **Status:** no work Oct 21–26. Exploration was finished early, so the thinking is intact; the Foundry build has not started.
- **Decided (proposed):** D031 v3. Demo Wed Nov 4 (Nov 3 = Election Day); build Oct 29–Nov 2; all 6 cuts applied now; decision review 5→1 h; load ~76%.
- **Files:** [game plan v1](docs/10-delivery/game-plan-v1-oct27-to-nov4.md) · [BACKLOG](docs/10-delivery/BACKLOG.md) re-dated · [COMPASS v9 snapshot](docs/00-compass/history/COMPASS-v09.md).

### 2026-10-20 (night) — Plan to the demo, tracker live (Compass v8)
- **Answered:** source choices, merge design, "FAERS is the spine?", what "since yesterday" means, daily FAERS. Plan: `~/.claude/plans/i-need-help-in-valiant-quasar.md` (approved).
- **Decided:** +Drugs@FDA, NDC Directory, SrLC as bridges; OnSIDES = Part B benchmark (D026). Two-level identity (D027, supersedes D003). "Since last review" + ChangeEvent + per-source as-of (D028). FAERS quarterly in pilot; daily only via an official API (D029). Demo ~Nov 3, freezes Oct 23/24, cut list (D031).
- **Tracking:** ⏱️ [Delivery Lead](.claude/agents/delivery-lead.md) agent · [BACKLOG](docs/10-delivery/BACKLOG.md) (load 55 h / ~50 h = 110% Amber) · decisions versioned with "Decision changes" + "Learnings" tables (D030) · COMPASS versioned, [history](docs/00-compass/history/) · CLAUDE.md §2c.
- **New approach:** [A005](docs/05-approaches/A005-source-selection-and-merge.md). 4 atlas sessions proposed (cards in the app).

### 2026-10-20 (evening) — Real bulk FAERS walked through every stage
- Downloaded FAERS bulk 2026 Q1+Q2 (63 MB each, git-ignored in `prototypes/data/_faers_bulk/`). Prototype of the whole FAERS pipeline: [faers_bulk_walkthrough.py](prototypes/explore/faers_bulk_walkthrough.py) (36 s, plain Python).
- **Walkthrough page:** [data-walkthrough-v1.html](docs/04-architecture/data-walkthrough-v1.html) (also published as a private artifact). Supersedes the v1 explainer.
- **Found:** bulk has no openfda (link via `nda_num`); substring matching +50% false morphine rows; append vs upsert +8.7%; one Canadian patient filed 700× (oxycodone −24% after fold); reporter field blank 35% → 72% at the AEMS switch; NAION PRR 112, not on tablet or injection label. DQ34–DQ41, D020–D025 proposed.

### 2026-10-20 (later) — FAERS and Part B explained with one real drug
- **Explainer:** [faers-and-part-b-explained-v1.md](docs/04-architecture/faers-and-part-b-explained-v1.md): the project as two lists (FAERS counts vs LLM label list), one real report walked row by row, keep/drop table for FAERS fields, ontology objects with examples.
- **Diagram:** [16-faers-to-signal-v1.png](docs/diagrams/png/16-faers-to-signal-v1.png). **Approach:** [A004](docs/05-approaches/A004-faers-to-ontology-mapping.md). **New issue:** DQ33 (semaglutide FAERS linked to the tablets label, not the injection label).
- Found 3 label traps that break plain text search ("blurred vision", "gastroparesis", spelling).

### 2026-10-20 — Class locked, sources profiled, merges shown
- **Class accepted:** 8 opioids + 5 GLP-1 ([A003](docs/05-approaches/A003-class-choice-hybrid.md), D014). Focus rule: rank clinical side effects + recalls; tag lawyer/abuse/product-error/pregnancy (D016).
- **Structure reports** for every source: [01 FAERS](docs/07-data-quality/source-profiles/01-faers.md) · [02 DailyMed](docs/07-data-quality/source-profiles/02-dailymed.md) · [03 Recalls](docs/07-data-quality/source-profiles/03-enforcement.md) · [04 RxNorm](docs/07-data-quality/source-profiles/04-rxnorm.md) · [05 Trials](docs/07-data-quality/source-profiles/05-clinicaltrials.md).
- **Volumes** for 13 drugs: [06-data-volume](docs/07-data-quality/source-profiles/06-data-volume-13-ingredients.md) (1.46M FAERS reports, 116 ongoing recalls, 1,324 labels).
- **Worked merges:** [merge-walkthrough-v1](docs/04-architecture/merge-walkthrough-v1.md) (fentanyl recall; semaglutide NAION signal).
- **Diagrams moved out of .md into PNG + PDF** (D017): [docs/diagrams](docs/diagrams/diagram-book.pdf), render with `bash tools/render_diagrams.sh`.
- New scripts: [pull_all.py](prototypes/explore/pull_all.py), [volume_check.py](prototypes/explore/volume_check.py), [describe_structure.py](prototypes/explore/describe_structure.py). New data issues DQ23–DQ32. Decisions D016–D019.

### 2026-10-19 — Sources mapped, research done
- **Source access guide** (browse / API / bulk for every source, all links tested live): [00-source-access-guide.md](docs/07-data-quality/source-profiles/00-source-access-guide.md). Sampler script [pull_samples.py](prototypes/explore/pull_samples.py) ran OK for oxycodone. Profile files 01–05 created with checklists.
- **3 parallel research agents** → [research synthesis](docs/01-discovery/research/README.md): [R1 class](docs/01-discovery/research/R1-therapeutic-class.md) · [R2 industry need](docs/01-discovery/research/R2-industry-need.md) · [R3 prior art](docs/01-discovery/research/R3-prior-art.md). 140 sources retained.
- **Proposed:** opioid-led hybrid class ([A003](docs/05-approaches/A003-class-choice-hybrid.md), D014); AI target F1 ≥ 0.85 (D015).
- **Found:** FDA replaced FAERS with AEMS (Mar 2026) (DQ20); ~58% of 2021 oxycodone reports from lawyers (DQ21); "hyperalgesia" has 0 FAERS reports (DQ22). New approach A002 (source profiling).
- You set up the Palantir Developer Tier and are learning the tools.

### 2026-10-14 — Git ground rule set
- **Rule:** Claude never commits or pushes. It gives commit messages and commands; you run them ([CLAUDE.md §0](CLAUDE.md)). Enforced by deny rules in [.claude/settings.json](.claude/settings.json) (tested: blocked).
- **GitHub account: vrbabu9000 only.** Use SSH alias `github.com-personal`. Repo-local identity `vrbabu9000 <vrb.canada@gmail.com>`. Your global git identity is vrajesh9000, so the local override is required.
- Decision D013 logged.

### 2026-10-13 — Boss meeting done, scope reset
- **Meeting outcomes** logged in [the meeting file](docs/03-meetings/2026-10-13-boss-kickoff-questions.md#-meeting-summary--held-2026-10-13).
- **Purpose clarified:** exploratory showcase of thinking, design and usefulness → the reasoning trail is half the deliverable.
- **Class changed:** GLP-1 → opioids ([A001](docs/05-approaches/A001-pilot-scope.md), D002 superseded by D007).
- **Monitoring promoted** to must-have; drift judged over 3–4 weeks (D008, D009).
- **Foundry:** use the free Developer Tier (D010).
- **New files:** [A001 pilot scope](docs/05-approaches/A001-pilot-scope.md) · [source profiling plan](docs/07-data-quality/source-profiles/README.md) · [ideas parking lot](docs/09-roadmap/ideas-parking-lot.md) (health "OS" idea).

### 2026-10-13 — Pre-meeting prep
- Added [therapeutic class options](docs/01-discovery/therapeutic-class-options.md) and the "own Developer Tier?" question (M3a).

### 2026-10-13 — Project created
- Repo set up: [COMPASS](COMPASS.md), [CLAUDE.md](CLAUDE.md) response rules, 8 personas, brief summary, requirements deep-dive, design-thinking canvas, architecture v0 (+ draw.io), data-issues register, approach/decision/optimization templates, pilot→production roadmap, [boss questions](docs/03-meetings/2026-10-13-boss-kickoff-questions.md).
