# 🧭 COMPASS — Where we are, where we're going

**Compass v94** · _Last updated: 2026-11-28_ · History: [docs/00-compass/history](docs/00-compass/history/) · Tracker: [BACKLOG](docs/10-delivery/BACKLOG.md) (run the ⏱️ Delivery Lead to refresh)

## North Star
_Purpose (boss, 2026-10-13): an exploratory showcase of design thinking, system design and usefulness. The reasoning trail is half the deliverable._

A hospital pharmacy safety officer opens one screen each morning and, in under 2 minutes, knows:
**(1) which drugs show unlabeled adverse events, (2) which have active recalls, (3) what changed since yesterday,**
and can click any flag to see the exact source behind it.

## Right now
| | |
|---|---|
| 📍 **Phase** | 4 · Demo → **Demo 1 held** (2026-11-09, to confirm); now planning **Demo 2** ([plan v1](docs/10-delivery/demo2-plan-v1.md)). Pilot build (phase 2) stays the base |
| 🔨 **Step** | **Design E (2026-11-27, [A037](docs/05-approaches/A037-design-e-tool.md), D062–D063):** tool wording generated from data, new colour/type system, queues + unread badges, "?" on every header + Help guide, cost loads list with pipeline map; 💼 manager test + 🧐 evaluator round 1 fixed. Add-a-drug feasible ([A038](docs/05-approaches/A038-add-a-drug.md)). Waiting on your review |
| 🔨 **Step (round 2, v79)** | **Design E round 2:** whole-box hover + "?" after title + detailed Help guide with annotated screenshots and live tour ([A039](docs/05-approaches/A039-interaction-states-and-help-guide.md), D066) · **Timeline** with as-of date, spikes and report rates ([A040](docs/05-approaches/A040-timeline-and-report-rates.md), D065 proposed) · **AI reader cost card** + rate in $ per compute-hour ([A041](docs/05-approaches/A041-ai-reader-cost-and-rate-unit.md), D064) · Add drug v2: RxNorm search + cost first ([A038](docs/05-approaches/A038-add-a-drug.md)) · NAION FDA link verified. Future scope: [design-e-future-scope](docs/09-roadmap/design-e-future-scope.md) |
| 🔨 **Step (round 3, v80)** | **Plan:** one as-of date in the top bar for every tab + analytics per tab ([plan](docs/02-design-thinking/site-designs-v2/E-tool/analytics-review/00-PLAN.md), [A042](docs/05-approaches/A042-as-of-date-and-tab-analytics.md), D067 proposed). 9 bugs found (DQ47–DQ53). Product name added to top bar. Add-drug dry run: tapentadol. Waiting for your go on slice 1 (≈ 12 h) |
| 🔨 **Step (round 3 slice 1, v81)** | **Built:** as-of date in the top bar drives Overview + Timeline (1.3–15 ms per redraw); recall intervals + FAERS publish dates (B1–B4); Help: AI reader before → after + as-of entry (B7). D067 accepted for the prototype. Next: slice 2 (Recalls, Changes, Cost, Sources analytics) on your go; C7 + ledger test due today |
| 🔨 **Step (round 3 slice 2, v82)** | **Built:** Recalls (queue follows date + Trends: per month vs expected, drugs × months, reasons), Changes rebuilt from source dates, Cost per day by stage, Sources freshness + next expected ([A042](docs/05-approaches/A042-as-of-date-and-tab-analytics.md), D068). 0.8–8 ms per redraw. Next: slice 3 (Side effects + Drugs) on your go; C7 + ledger test still due |
| 🔨 **Step (round 3 slice 3, v83)** | **Built:** Side effects (Queue + Trends: how bad, who reports, spike weeks by sender, possible duplicates, names merged), Drugs (all 13 drugs table + report profile + new in Q2), Report — all follow the as-of date; PV fixes B5 (sender names merged) + B6 (duplicates shown) ([A042](docs/05-approaches/A042-as-of-date-and-tab-analytics.md), D069). Round 3 must items done. Next: persona test (manager + safety officer) + fix round; C7 + ledger test still due |
| 🔨 **Step (C7 + S4, v84)** | **Measured (read only):** ledger accuracy test **failed** (+28% total, 5/27 datasets within ±15%): calibration used per-dataset rows that include data health etc. Fix D070 proposed: one Transforms-only rate ≈ 1.5 compute-s per job-second (fits 21/27 in sample). C7: Case 157 compute-s, Triage 181 — re-index ≈ 110 per edit day ([A035](docs/05-approaches/A035-compute-ledger.md), [A031](docs/05-approaches/A031-case-object.md)). Next: persona test + fix round; D070 on your go |
| 🔨 **Step (D070, v85)** | **Ledger recalibrated:** one rate 1.53 compute-s per job-second (Transforms only); since 4 Nov ≈ 8,343 (was 14,095); costliest load now the FAERS pull ≈ 401; AI reader ≈ 1,182 (14%). Cost screen: new exact **All project compute** card (10–27 Nov: pipelines 34%). Next: persona test + fix round; out-of-sample ledger check on the next read (T1.8) |
| 🔨 **Step (cost $ + pull now, v86)** | **Built:** Cost starts with **Unit and price** (compute-seconds; $ per compute-hour, placeholder $0.05) and every number shows its $ ([A044](docs/05-approaches/A044-dollar-rate-and-units.md), D071 proposed). Sources: **↻ Pull now** per source, practice mode ([A043](docs/05-approaches/A043-pull-now-from-sources.md), D072 proposed). Drugs weekly view checked: 13/13 totals and 4 recounted weeks match. Foundry can build most of it; seriousness + indications need new clean outputs ([plan](docs/04-architecture/faers-analytics-in-foundry-v1.md)). Next: live Foundry check (read only) |
| 🔨 **Step (Foundry check, v87)** | **Live Foundry check passed (read only):** 8/8 counts equal between Foundry's clean FAERS datasets and the prototype (row counts, cases kept 784,328, semaglutide week of 20 Apr 7,725 / Novo 7,676, tirzepatide 1,198). Next: F-A1–F-A3 build on your go; persona test (T5.8) |
| 🔨 **Step (A045 + persona round 4, v88)** | **Built:** Cost tiles show one value + one insight line, unit switch compute-s / $; as-of date is a blue field `‹ VIEW DATE … ▾ ›` with a first-visit hint ([A045](docs/05-approaches/A045-insight-tiles-and-date-control.md)). **Persona round 4:** manager 3/5 on Cost (date ranges + money answer), 4/5 date control; safety officer: "since yesterday" still not answered, weak top side-effect rows. Quick fixes applied (range labels, pace wording, Pull practice tag). Next: your review → fix round 2 (T5.11) or Foundry build F-A1–F-A3 |
| 🔨 **Step (FAERS analytics in Foundry, v89)** | **Code done + proven locally:** F-A2 `clean_faers_outcomes.py` (outcomes, indications), F-A1 `ontology_faers_analytics.py` (weekly + profile per drug); F-A3 check **286/286 equal** with the prototype; random tie order found and fixed. Next: you paste + commit the 2 files in `pipelines_clean` and build; then Claude checks Foundry outputs (read only) ([plan](docs/04-architecture/faers-analytics-in-foundry-v1.md)) |
| 🔨 **Step (live in Foundry, v90)** | **FAERS analytics live in Foundry:** 4 new datasets built (outcomes, indications, weekly, profile); Foundry check 9/9 equal (Σ 74,580 reports, 8 spikes / 4 batches, semaglutide 20 Apr 7,725). Next: wire the Drugs screen of the real app to `ontology_faers_drug_weekly` / `_profile`; fix round 2 (T5.11); D071, D072 |
| 🔨 **Step (fix round 2, v91)** | **Done:** Changes opens with "Since yesterday"; loads out of the feed; new ⓘ reasons (lawyers, reason for use) and cleaner Overview top rows; "reports, not proof"; $ default + monthly $; badge hovers; recall lots/NDC/class date; report source links; Timeline uses the top-bar date ([A045](docs/05-approaches/A045-insight-tiles-and-date-control.md), D069 v2). Next: wire the real app Drugs screen to Foundry; D071, D072 |
| 🔨 **Step (app Drugs screen, v92)** | **Real app wired:** Morning Run `/drugs` reads the 2 Foundry datasets with the public Datasets API (no Ontology change); live numbers equal the prototype (74,580 reports; semaglutide 20,892 · 47% serious · 2 batch weeks); Q1-view bug fixed. 27 tests + 1 new. Next: D071, D072; persona click test on the real app |
| 🔨 **Step (design E in the real app, v93)** | **Built ([A046](docs/05-approaches/A046-design-e-in-the-real-app.md), D073 proposed):** design E unchanged at `localhost:8080/app`; recalls, signals, loads live (= snapshot exactly); FAERS/timeline/as-of/recall codes via new Foundry dataset `app_design_e_payload` (4/4 strict equal locally; **your paste + build pending**); decisions validated against Case Actions (practice). Hosting: Developer Console offers a subdomain (your click). Critical test round 5 running (QA, code review, PV SME, evaluator) |
| 🔨 **Step (test + fix round 5, v94)** | **Critical test round 5:** QA 20 defects, code review 21 (3 High), PV SME 29 (8 must), evaluator 3.2/5 ([QA](docs/02-design-thinking/site-designs-v2/E-tool/qa-round5-app.md), [code](docs/10-delivery/code-review-2026-11-28.md), [PV](docs/02-design-thinking/site-designs-v2/E-tool/pv-sme-review-round5.md), [evaluator](docs/10-delivery/evaluator-round5.md)). **Fixed** ([log](docs/02-design-thinking/site-designs-v2/E-tool/fix-round5-log.md)): design E sandboxed away from the Foundry token (postMessage + CSP), all data escaped, PV must-fixes on screen, QA majors (Cost past-date crash, real today, deep links, 2 s first content, honest chip), transforms safe for new quarters; 70 app tests + 15 quarter tests. Re-test round 6 found 3 new Majors (rate box partial save, a contradicting Help line, Help images blank in /app) — all fixed; 73 app tests. **Your decisions:** real write-back, fresh data + schedule, synonym rows (respiratory depression, NAION), hosting |
| 🎯 **Next milestone** | M5 slice 2: D052 properties on Signal (outlier badges, cautious estimate) + R3 recall link + "?" help + T5.5 timing · next-day R1 indexing check ontology walk-through + refactor → M5 wiring; then M4 before wiring pages; propagate the new DailyMed label downstream · open: your M1 teach-back · M3 T4.2–T4.3 |
| ⛔ **Blockers** | Pharmacist reviewer not named (answer key, long label sections, synonym bands) — kept as a documented gap · Your call: push syn_v3 to Foundry now or after the hand-in (repo mirror is ahead of Foundry) · Outside reviewer: invite via Control Panel → Add new user (5-user plan, default Viewer on the project) — [sharing guide](docs/10-delivery/sharing-with-reviewers.md) · Website hosting on Developer Tier not yet tried (localhost works) · Branch settled: Demo 2 work on branch `demo2` from main (D051). Links into `docs/12-demo-prep/` work only on local `demo-prep` |
| ⏱️ **Time** | **No fixed Demo 2 date** (your call, 2026-11-09; in line with D031 v4). Plan by gates. BACKLOG v5: ~18 h you · ~80 h Claude |
| ⚠️ **Top risk** | **Trust in the numbers:** Demo 1 showed a PRR outlier on top when sorted by PRR, and we had no cost or compute figures. Second: the AI is still self-scored (Claude-written answer key). Third: OSDK may not be available on Developer Tier |

## Phase map
📊 **Diagram:** [00-compass-phase-map-v1.png](docs/diagrams/png/00-compass-phase-map-v1.png) · [PDF](docs/diagrams/pdf/00-compass-phase-map-v1.pdf) · _source: [00-compass-phase-map-v1.mmd](docs/diagrams/src/00-compass-phase-map-v1.mmd)_

| Phase | Done when | Status |
|---|---|---|
| 0 · Discover | Brief understood, questions asked, users understood | ✅ Done (2026-10-13) |
| 1 · Define | Scope, formulary, signal rule, "label mentions" definition decided; sources profiled | 🟡 In progress |
| 2 · Pilot build | 4+ sources raw→clean→ontology, 1 incremental pipeline, AI extraction, Workshop app with write-back | 🟡 Started 2026-11-04 — raw ✅ clean ✅ ontology + write-back ✅ AI extraction ✅ (pilot) statistics ✅ Workshop ✅ (first screen) 13-drug formulary ✅ incremental FAERS ✅ (correct; not yet faster) recalls + what-changed + as-of on screen ✅ monitoring ✅ (first version) |
| 3 · Harden + Monitor | Gold set labeled, hallucination rate measured, 1 pipeline optimized; **full monitoring live (pipeline + AI + 3–4 wk drift)** | ⚪ |
| 4 · Demo + Note | Demo rehearsed, architecture note done | 🟡 Note ✅ · reports R00–R09 ✅ · deck + script ✅ · demo guide ✅ · reviews ✅ · **Demo 1 held ✅** · Demo 2 plan ✅ · Demo 2 gates M1–M6 ⚪ |
| 5 · Scale | Production roadmap written (not built) | ⚪ |

## Prior schedule to the demo (D031 v3 — historical; superseded by D031 v4 "no fixed date", 2026-11-04) — detail in [game plan v1](docs/10-delivery/game-plan-v1-oct27-to-nov4.md)
| Dates | Focus | Exit check |
|---|---|---|
| Tue Oct 27–Wed Oct 28 | Claude: kit (transforms, click guides, approve sheet, diagrams) · you: text boss, approve, smoke test | Foundry + AIP proven to work |
| Thu Oct 29 | FAERS raw + drug identity (B1, B2) | Identity built |
| Fri Oct 30 | FAERS clean incremental + PRR, labels, recalls (B3–B5) | 4 sources clean |
| Sat Oct 31 | Ontology + Part B in AIP (B6, B7) | Ontology browsable |
| Sun Nov 1 | Gold set F1, signal logic, ChangeEvent, Workshop start (B8–B10) | F1 measured |
| Mon Nov 2 | Workshop + write-back, monitoring, optimization log (B10–B12) | Feature freeze 8 pm |
| Tue Nov 3 | Note + 1 rehearsal (B13, B14) · Election Day | Demo-ready |
| Wed Nov 4 | **Demo** | — |

**Cut list v3 stays the default scope under D031 v4; any cut can be restored later by a new decision.** Original wording: **all 6 cuts applied now** (Trials, OnSIDES, gold set 6, 1 rehearsal, no daily FAERS/SrLC backtest, 11 drugs) **+ decision review 5 h → 1 h + gold-set draft check folded into B8.** **Never cut:** identity · Part B accuracy · recalls · write-back · monitoring.

## Key decisions so far
See [docs/06-decisions/DECISIONS.md](docs/06-decisions/DECISIONS.md). Active decision IDs: D001–D031 + D036–D048 (D032–D035 reserved in the non-adopted proposal) · Changes: see "Decision changes" at the top of DECISIONS (5 changed on 2026-10-20). Latest: D041 v2 AI reads the semaglutide labels (accepted, built) · batch 2026-11-06: D006, D015, D025–D029, D037, D045–D048 accepted · D048 no partitioning (accepted) · D047 DailyMed XML reuse (accepted) · D046 monitoring (accepted) · D045 change feed (accepted) · D044 incremental FAERS (accepted) · D016 v3 wider buckets (accepted) · D043 synonym table (accepted) · D031 v5 13-drug scope (accepted via G1) · D042 step 8 signal + Workshop · D023 v2 ≥30-drug reports out of main count · D016 v2 wider buckets (all accepted 2026-11-04) · D041 AI extraction · D040 Ontology path · D038 openFDA via REST API source + Python external transform (kept) · D031 v4 no fixed demo date · D037 reference set v2 + dataset "label mentions" rule (accepted) · D036 conventions reference + dependency roadmap (documentation only) · D026 add Drugs@FDA/NDC/SrLC · D027 two-level identity · D028 "since last review" · D029 FAERS quarterly · D030 tracking · D031 freeze + cuts · D016 focus rule · D017 diagrams as PNG/PDF · D018 formulary = 13 RxCUIs · D019 DailyMed = label truth · D014 hybrid class (accepted) · D015 AI F1 ≥ 0.85 target (accepted, target only) · D007 opioids · D008 monitoring must · D009 3–4 wk drift · D010 Developer Tier · D011 showcase purpose · D012 profile sources first.

## Active approach
[A016 — Three-question screen](docs/05-approaches/A016-three-question-screen.md) and [A017 — Monitoring](docs/05-approaches/A017-monitoring-and-health-checks.md) (kept). Hand-in plan: [approved plan](docs/11-handin/README.md) (Phase A build → B baseline gate → C agents → D review).

[A015 — Incremental FAERS](docs/05-approaches/A015-incremental-faers.md) (kept; identical to the full rebuild, slower at 2 quarters: re-measure at 4+).

[A014 — Label ↔ FAERS synonym table](docs/05-approaches/A014-label-faers-synonym-table.md) (kept; pharmacist review pending).

[A013 — Widen to the 13-drug formulary](docs/05-approaches/A013-widen-to-formulary.md) (kept; step 9 gate passed).

[A012 — Signal statistics + first Workshop screen](docs/05-approaches/A012-signal-statistics-and-workshop.md) (kept; step 8 gate passed).

[A009 — openFDA ingestion via REST API source + Python external transform](docs/05-approaches/A009-openfda-rest-ingestion.md) (kept; 1-record access test passed 2026-11-04) · [access results](docs/10-delivery/2026-11-04-foundry-access-results.md).

[A008 — Reference set v2: 30 verified cross-source drug traces](docs/05-approaches/A008-gold-set-v2-cross-source-traces.md) (kept; pharmacist review pending) · [case cards](proposals/2026-11-02-gold-set-v2/cards/) · v1 30-case pack superseded.

[A007 — Foundry medallion + ontology conventions](docs/05-approaches/A007-foundry-medallion-conventions.md) (kept as reference; runtime validation pending) · **[Start here](docs/04-architecture/foundry-conventions/README.md)** · [12-step build order](docs/04-architecture/foundry-conventions/project-build-order-v1.md). The six-day draft in `proposals/` remains non-adopted.

[A005 — Source selection + merge](docs/05-approaches/A005-source-selection-and-merge.md) (trying) · [A002 — Source profiling](docs/05-approaches/A002-source-profiling.md) (Claude done; your hand-check pending) · [A003 — Class: 8 opioids + 5 GLP-1](docs/05-approaches/A003-class-choice-hybrid.md) (kept) · **[Data walkthrough (real bulk FAERS, every stage)](docs/04-architecture/data-walkthrough-v1.html)** — [A004](docs/05-approaches/A004-faers-to-ontology-mapping.md) · [Merge walkthrough](docs/04-architecture/merge-walkthrough-v1.md) · Diagrams: [diagram-book.pdf](docs/diagrams/diagram-book.pdf)

## Change log of the compass
| Ver | Date | What moved | Decisions changed |
|---|---|---|---|
| v94 | 2026-11-28 | Test round 5 (4 reviewers) + fix round 5; sandboxed design E | — |
| v93 | 2026-11-28 | Design E inside the real app on live data; payload transform; hosting available | D073 proposed |
| v92 | 2026-11-28 | Morning Run /drugs reads FAERS analytics live from Foundry | — |
| v91 | 2026-11-28 | Fix round 2 from persona round 4 (9 fixes) | D069 v2 |
| v90 | 2026-11-28 | FAERS analytics built in Foundry, 9/9 checks | — |
| v89 | 2026-11-28 | FAERS analytics transforms written + F-A3 286/286 locally; tie fix | — |
| v88 | 2026-11-28 | Insight tiles + date field (A045); persona round 4 (manager + safety officer) | — |
| v87 | 2026-11-28 | Live Foundry check of the weekly view: 8/8 equal | — |
| v86 | 2026-11-28 | Cost unit + $ rate at top; Sources Pull now (practice); Drugs weekly checked; Foundry plan F-A1–F-A3 | D071, D072 proposed |
| v85 | 2026-11-28 | Ledger recalibrated (one Transforms-only rate); ≈ 8,343 since 4 Nov; All project compute card on Cost | D070 accepted |
| v84 | 2026-11-28 | C7 + S4 measured: ledger test failed (+28%), cause found (all-source calibration); Case/Triage re-index ≈ 110 compute-s per edit day | D070 proposed |
| v83 | 2026-11-28 | Round 3 slice 3 built: Side effects + Drugs + Report follow the date; FAERS seriousness, reporters, merged senders, duplicates, batch weeks (DQ57–DQ59) | D069 accepted |
| v82 | 2026-11-28 | Round 3 slice 2 built: Recalls trends, Changes from events, Cost per day, Sources freshness; FAERS Q3 likely out (DQ56) | D068 accepted |
| v81 | 2026-11-28 | Round 3 slice 1 built: global as-of date (Overview + Timeline), bugs B1–B4 and B7 fixed, Help AI before/after | D067 accepted (prototype) |
| v80 | 2026-11-27 | Round 3 plan: as-of date on every tab + per-tab analytics; 4 agent reviews; 9 bugs; AI reader flips 0 verdicts | D067 proposed |
| v79 | 2026-11-27 | Design E round 2: hover, "?" after title, Help guide + tour, timeline, AI reader cost, add-drug search, rate unit | D064, D066 accepted; D065 proposed |
| v78 | 2026-11-27 | Design E (A037) built + tested; add-a-drug feasibility (A038); cost types made honest | D062 (changes D061 wording), D063 proposed |
| v77 | 2026-11-27 | Merged design D for a healthcare-manager reader (A036); first screen = manager overview | D061 (changes D058 first screen) |
| v76 | 2026-11-26 | Designs round 3 + persona think-aloud; pick A base + C grid (waiting on you) | None (2 learnings) |
| v75 | 2026-11-26 | Ledger S2–S3 built: 121 loads ≈ 14.1K compute-s since 4 Nov; A035 kept | None |
| v74 | 2026-11-26 | Ledger spike S1 passed (jobs readable, rates measured); found no schedules | None (2 learnings) |
| v73 | 2026-11-26 | Site designs v2 for A + C (A034, UI spec v2, full live lists); A033 v1 superseded for A/C, B parked; compute ledger plan (A035), usage export locked on Developer Tier | None (learnings added) |
| v72 | 2026-11-26 | A032 dropped; 3 colour site designs (A033); waiting on your pick | None |
| v71 | 2026-11-26 | Case wireframes S1/S3/S5 (A032); waiting on your pick | None (W-A–W-D open) |
| v70 | 2026-11-26 | C6 done: recall + signal lifecycles saved on TEST cases, read-back matches; next C7 on 2026-11-28 | None |
| v69 | 2026-11-26 | C5 done: app case data layer, 15 tests, live open = VALID; next C6 | None |
| v68 | 2026-11-26 | C4 done: SDK 0.4.0 with Case + 6 Actions; validate-only Open = VALID; next C5 | None (1 learning) |
| v67 | 2026-11-26 | C3 done: 6 case Actions saved; next C4 SDK | None (D060 v2 unchanged; 3 learnings) |
| v66 | 2026-11-25 | C1/C2 done: MSSM Case saved (edits-only); C1 dropped; next C3 | D060 v2 (edits-only Case, step key = subject_key) |
| v65 | 2026-11-25 | Spike C0 passed (one Action, two objects, shared id); next C1/C2 real Case type | D060 → Accepted (replaces D057 R3) |
| v64 | 2026-11-25 | Case object designed and sized (≈ 13 h); spike C0 next | New D060 (proposed), would replace D057 R3 |
| v63 | 2026-11-25 | Workflow agreed (Q-A–Q-G); screen inventory v1 (9 screens); next = size the Case object | New D059; D056 superseded |
| v62 | 2026-11-19 | Design paused; workflow + expectations doc v1 (WF1–WF6, E1–E17, Q-A–Q-G), diagram 48 | none yet (agreement pending) |
| v61 | 2026-11-19 | Design reset: A028 dropped, design rules v1 + wireframes v1 (A029); slice 2 badges live | D058 withdrawn |
| v60 | 2026-11-19 | M5 slice 2: D052 properties on Signal, SDK 0.2.0, outlier badges; 4 UI concepts → A028 | New D058 (proposed) |
| v59 | 2026-11-18 | M5 slice 1 built + tested live (A027) | none |
| v58 | 2026-11-18 | D057 accepted; R1 built + measured (O7); M4 gate passed | D057 Accepted, R1 built |
| v57 | 2026-11-18 | M4 T2.1 + T2.2: walk-through, cost per object type, diagram 47; refactors R1–R3 | New D057 (proposed) |
| v56 | 2026-11-18 | D050 approved: React + OSDK is the build path | D050 Proposed → Accepted |
| v55 | 2026-11-18 | T5.0 passed: React + OSDK works on Developer Tier; recall decisions fit the existing Action; cost data routes mapped | D050 evidence complete (still Proposed) |
| v54 | 2026-11-18 | D056 approved by you: gate M3 passed; T5.0 docs check (A025) | D056 Proposed → Accepted |
| v53 | 2026-11-17 | Layout v1 rejected by you; Morning Run v2 → v2.1 after persona test 2; Under the hood (cost, left out, health); 2 learnings | New D056 (proposed) |
| v52 | 2026-11-17 | Persona test of the layout (T4.4); layout v1, A024, wireframe 45; F10 → Must, F14 → Should, F12 off home | none |
| v51 | 2026-11-17 | Order changed by you: UI track (M3 → M5 design) before M4; T4.2 + T4.3 drafted; teach-backs parked; DEMO2-TRACKER added | none |
| v50 | 2026-11-10 | New label sent downstream; first real "changed" run in the run log; 2 learnings | none |
| v49 | 2026-11-10 | T1.2 run log built and verified (A023); 2 learnings | New D055 (accepted, built) |
| v48 | 2026-11-10 | D054 accepted and applied; monitoring check replaced in Foundry (history 105 rows kept); learning: a check that cannot fail | D054 → Accepted |
| v47 | 2026-11-10 | T1.4 crossover measured (O5, chart 43): incremental less data work but Foundry is fixed-cost bound; 2 learnings | New D054 (proposed) |
| v46 | 2026-11-09 | L1 built and measured (O4); estimate corrected −66% → −48%; diagram 42 v2; 3 learnings. L2 pending T1.4 | New D053 (accepted, built) |
| v45 | 2026-11-09 | M2 first pass: compute logs found, ripple cost per source, monthly model, 5 levers (A022, diagram 42); 2 learnings | none (levers await your call) |
| v44 | 2026-11-09 | D052 built in Foundry (ranked 1,070, 12 clusters, NAION #2); M3 T4.1 research done; FDA GLP-1 NAION warning learning. Next: teach-back, M2 | D052 → Accepted (rule key unchanged, senders in own dataset) |
| v43 | 2026-11-09 | M1 prototype: outlier traced (Mylan single-sender cluster), A021, DQ44, diagram 41; 2 learnings. Next: D052 OK → Foundry | New D052 (proposed) |
| v42 | 2026-11-09 | Demo 1 held; boss feedback logged (5 points). Demo 2 plan v1: 6 milestone gates, no fixed date; next milestone M1 Trust. New blocker: OSDK feasibility. Demo 2 branch = `demo2` from main (D051). Top risk now trust in numbers. BACKLOG v5. 2 learnings | New D050 (proposed), D051 (accepted) |
| v41 | 2026-11-08 | Grand tutorial book (7 tracks) + live SQL cookbook on local branch; reviewer tally in book/00-review.md (5 open items for you, e.g. 465 vs 568 mass-report cases). Cue card timer removed. 3 learnings. | none |
| v40 | 2026-11-08 | Demo-prep pack built on local branch `demo-prep` (skill, cue card, tutorial HTML + PDF, narrative, 5 explainers; 32 fresh read-only Foundry captures). New facts: card 3 = 22 on 8 Nov (rolling 30 days); Foundry project description still says "opioids". Next milestone now rehearses with the cue card. | New D049 (accepted) |
| v39 | 2026-11-06 | README rewritten for outside reviewers (start-here path, headline numbers, data engineering summary, local run, known gaps); repo-wide link and number check; reviewer sharing guide (Developer Tier sign-ups paused 23 Oct 2026, so live Foundry access for outsiders is unconfirmed). Also logged here: syn_v3 proposed (Allodynia → "dysesthesia", medium), found by the F01 literature review; local only: ranked 1,073 → 1,072, possibly in label 108 → 109. Hand-in numbers stay frozen at syn_v2. New DQ43 (tied chi² ranks swap between builds). New blocker: push syn_v3 now or after the hand-in. | D043 table data syn_v2 → syn_v3 (proposed) |
| v38 | 2026-11-06 | Your batch decision: 12 decisions accepted, D041 v2 built (AI reads semaglutide labels; page-1 AI quotes table; Workshop v0.10.0), duplicate link deleted, pharmacist stays a gap. Next: rehearsal, commit. | D006, D015, D025–D029, D037, D045–D048 → Accepted; new D041 v2 (accepted, built) |
| v37 | 2026-11-05 | Phase D done: 5 reviews run and fixed across R00–R09, note, deck, demo guide; diagrams 30/32/36/37 v2; NAION framed as a known positive; true proposed list is 12 decisions. Next: rehearsal checks, your batch decision, one commit. | New D048 (proposed) |
| v36 | 2026-11-05 | Baseline gate passed; O3 measured (helped); numbers.json frozen; Phase C agents launched (reports, note, deck, demo guide). Next: Phase D reviews. | New D047 (proposed) |
| v35 | 2026-11-05 | Step 11 mostly built: 4-page screen, change feed, source as-of, monitoring + Data Health checks, DailyMed retry. Next: finish step 11, baseline gate, hand-in agents. | New D045, D046 (proposed) |
| v34 | 2026-11-05 | D044 accepted by you. No change to step or plan. | D044 → Accepted |
| v33 | 2026-11-05 | Step 10 done: incremental FAERS identical to the full rebuild; 88 s vs 32 s at 2 quarters (O2), so signals keep the full rebuild. Next: step 11. | New D044 (proposed) |
| v32 | 2026-11-05 | Synonym table syn_v2 live: ranked 1,115 → 1,073, possibly-in-label 108. Next: step 10 incremental FAERS. | D043 data v2 (no rule change) |
| v31 | 2026-11-05 | Drug filter on the Workshop screen (ranked list per drug). Next: synonym v2, then step 10. | none |
| v30 | 2026-11-05 | D016 v3 accepted by you. No change to step or plan. | D016 v3 → Accepted |
| v29 | 2026-11-05 | D016 v3 buckets live in Foundry: ranked 1,210 → 1,115; signals unchanged. Next: your OK on D016 v3, drug filter, step 10. | D016 v2 → v3 (proposed) |
| v28 | 2026-11-05 | D043 (synonym table) accepted by you. No change to step or plan. | D043 → Accepted |
| v27 | 2026-11-05 | Synonym table syn_v1 live in Foundry: ranked 1,355 → 1,210, 72 possibly-in-label; US-spelling fix; NAION confirmed unlabeled. Next: your OK on D043, D016 efficacy update, drug filter, step 10. | New D043 (proposed); D037 spelling list extended (bug fix) |
| v26 | 2026-11-04 | Step 9 done: 13-drug formulary end to end, all counts reconciled; 2,047 signals (1,355 ranked); DQ42 handled. Top risk: false positives at scale. Next: synonym table, D016 efficacy update, drug filter; then step 10 incremental. | D031 v4 → v5 (via D039 G1) |
| v25 | 2026-11-04 | Workshop polish v0.3: rounded numbers, readable decisions table, evidence list in reading order. Next: step 9. | none (learning only) |
| v24 | 2026-11-04 | D023 v2, D016 v2, D042 accepted by you. No change to step or plan. | D023 v2, D016 v2, D042 → Accepted |
| v23 | 2026-11-04 | Step 8 done: PRR stats + 271 signals (125 ranked) in Foundry; Workshop module MSSM Safety Officer with triage Action, decision persists after reload. Top risk now false positives (synonyms). Next: your OK on the 3 proposals, then step 9 widen to formulary. | New D042 (proposed); D023 v1 → v2 (proposed); D016 v1 → v2 (proposed) |
| v22 | 2026-11-04 | Prompt p2 live: atomic terms; strict recall 0.31 → 1.00 on short gold sections, 448/448 grounded. Next: step 8. | none (learning only) |
| v21 | 2026-11-04 | D041 (AI label extraction) accepted by you. No change to step or plan. | D041 → Accepted |
| v20 | 2026-11-04 | Step 7 pilot done: AI extraction in Foundry (Claude Sonnet 5.5, 9 sections, 403 grounded reactions, recall 0.91 on gold, cache = 0 calls on rebuild). Model imported into the project with your OK. LabeledReaction object added. Next: step 8 signal + Workshop; prompt p2 for atomic terms. | New D041; first optimization-log entry O1 |
| v19 | 2026-11-04 | D040 (first Ontology path) accepted by you. No change to step or plan. | D040 → Accepted |
| v18 | 2026-11-04 | Step 6 done: first Ontology path (4 object types + TriageDecision, 5 link types, create-only Action). Gate passed in Object Explorer; Action save proven (survives rebuild). Blocker "Action save untested" closed. Next: step 7 AI label extraction. | New D040 |
| v17 | 2026-11-04 | Step 5 done: 7 clean baseline datasets (FAERS cases/reactions/drug×reaction, label versions/sections, recalls/recall match), 0 duplicate keys; FAERS numbers equal the Oct 20 prototype (792,346 cases; oxycodone 4,464 → 3,408 after fold). New background dataset `clean_faers_case_reactions` (contract addition). Next: step 6 Ontology + Action save. | none (learnings only) |
| v16 | 2026-11-04 | Step 4 done: 5 identity datasets in Data/clean, 0 duplicate keys, OxyContin chain resolves in Foundry. Clean layer uses polars lightweight transforms (~1 min builds). VS Code workspace auto-sync lost one uncommitted file once (re-added). | none (learnings only) |
| v15 | 2026-11-04 | Step 3 done: 5 pulls, 4 sources (openFDA, DailyMed, RxNav, FAERS files), 10 raw datasets, all equal to source totals. Bugs caught by count checks: openFDA OR needs parentheses (11→25); Drugs@FDA needs the ingredient field (47→141). Next: step 4 identity. | none (learnings only) |
| v14 | 2026-11-04 | Step 2 done: dataset contracts v1 accepted with all gate defaults (13 ingredients after the slice, product = application number, one reference label, uncertain shown, 3 new egress hosts, D020–D024 accepted). Step 3 starts with oxycodone. | New D039; D020–D024 → Accepted |
| v13 | 2026-11-04 | Phase 2 started. Foundry access proven: AIP Logic test reply in 2.9 s (GPT-5.6 Sol; Claude/Gemini/Grok listed); openFDA REST source + self-approved egress + Python external transform landed 1 real oxycodone recall (HTTP 200). 9-folder layout created. Demo date dropped ("no rush"). Action save still untested. | D031 v3 → v4; new D038; 4 learnings |
| v12 | 2026-11-02 | Reference set v2 built: 62 drugs screened, 30 traced through 8 sources (240 answers, 3,403 automated checks pass; live re-check: 530/530 sources identical, 30/30 answers unchanged). v1 FAERS failure explained (openFDA key needed for `limit>100`); key now in user's shell. Pharmacist review pending. Foundry status unchanged (unverified). | New D037 (proposed); 4 learnings |
| v11 | 2026-10-31 | Data Forge episodes 3/6/9 + official docs researched; conventions, two diagrams and 12-step build order published. Build status remains unverified; historical capacity estimate marked stale. | D036 (documentation only) |
| v10 | 2026-10-27 | No work Oct 21–27. Demo moved to Wed Nov 4 (asked). All cuts applied; build Oct 29–Nov 2; Claude pre-builds the kit Oct 27–28. Load 76%. | D031 v2 → v3 |
| v9 | 2026-10-20 | Atlas E1–E4 done (9 pages, gold-set draft 264 rows). Key: Product reach opioids ~40% → signals stay at Drug level; "active recall" needs lot expiry; OnSIDES weak benchmark; no daily FAERS API. Proposals await your approval. | none yet (all proposed) |
| v8 | 2026-10-20 | Versioning + ⏱️ Delivery Lead + BACKLOG started. Demo ~Nov 3, freezes Oct 23/24, cut list. Sources: +Drugs@FDA, NDC Directory, SrLC; OnSIDES = benchmark. "Since yesterday" = since last review. 4 atlas sessions proposed. | D003→D027, D004 v2, D021, D024, D025; new D026–D031 |
| v7 | 2026-10-20 | Real bulk FAERS 2026 Q1+Q2 run through every stage; 8 data-forced decisions proposed (D020–D025, DQ34–DQ41). Next: label (Part B) + recalls walk, then build. | — |
| v6 | 2026-10-20 | FAERS → ontology + Part B explained with real semaglutide example (A004, DQ33). | — |
| v5 | 2026-10-20 | Hybrid class accepted. All 5 sources profiled + volumes + 2 worked merges. Diagrams now PNG/PDF (D017). | — |
| v4 | 2026-10-19 | Source access guide + sampler done. Research R1–R3 done → hybrid class proposed. FAERS→AEMS switch found. | — |
| v3 | 2026-10-13 | Boss meeting done → Phase 1. Class = opioids. Monitoring = must. Developer Tier. Next: source profiling. | — |
| v2 | 2026-10-13 | Added class-vs-impact options + "own Developer Tier?" question (M3a). Unblock path: free Foundry Developer Tier for prototyping. | — |
| v1 | 2026-10-13 | Project created. Phase 0 started. Boss meeting prep ready. | — |
