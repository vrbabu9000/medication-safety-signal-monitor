# Backlog — every task to the demo

_Owner of this file: ⏱️ Delivery Lead ([.claude/agents/delivery-lead.md](../../.claude/agents/delivery-lead.md)). Updated: 2026-11-09 · Compass v42_

**Demo: no fixed date** (D031 v4, 2026-11-04: build at our own pace). The old Wed Nov 4 plan is historical → [game plan v1](game-plan-v1-oct27-to-nov4.md).
Status: ⚪ Not started · 🟡 In progress · ✅ Done · ✂️ Cut · ⏸️ Waiting on a decision

## Capacity (your hours) — v5, 2026-11-09
| | Hours |
|---|---|
| Your time | ~25 h / week. No demo date, so "hours left to the demo" cannot be computed |
| Your work left (open items below) | **~18 h** for Demo 2 (v5, 2026-11-09) + H4 commit |
| Claude work left | **~80 h** for Demo 2 (rough; Foundry build time is the limit) |
| **Load** | **Not computable** (no date). Your 18 h ≈ 0.7 of a 25 h week · **Green** if Demo 2 is ≥ 2 weeks away _(assumption)_ |

Historical: v3 (2026-10-27) was ~41 h of your work against ~54 h = 76% Green. v2 (2026-10-20) was 110% Amber.

## Open — Demo 2 (added 2026-11-09 from the [Demo 1 feedback](../03-meetings/2026-11-09-demo1-boss-feedback.md))
Full plan with gates: [demo2-plan-v1.md](demo2-plan-v1.md). No fixed date; done when the gate passes. Order: M1 → M2 → M4 → M5 → M6, with M3 in parallel to M1/M2.

| ID | Task | Owner | You h | Claude h | Gate | Status |
|---|---|---|---|---|---|---|
| T3.1–T3.L | **M1 Trust:** trace the top-PRR outlier, PV note on outlier types, robust ranking (lower CI / shrinkage / small-count flag), A021 + new decision, push to Foundry, teach-back | Claude (you approve) | 2.25 | 10.25 | M1 | 🟡 T3.1–T3.5 done 2026-11-09 (D052 accepted, built in Foundry: ranked 1,070, 12 clusters, NAION #2; [A021](../05-approaches/A021-outlier-handling-robust-ranking.md)); left: T3.L teach-back (you) |
| T1.1–T1.L | **M2 Cost:** what Developer Tier shows, run-log dataset, ripple-cost table, incremental crossover at 4–8 quarters, cost model pilot vs scale, teach-back | Claude | 2.25 | 14.75 | M2 | 🟡 T1.1, T1.3, T1.5 done; **L1 built** (D053, O4: no-change run aborted, 59 s, 0 reruns); pull log = first run-log piece (T1.2 rest designed); **T1.4 done 2026-11-10** (O5: incremental −26…−42% data work but Foundry is 96–99% fixed cost → **D054 accepted and applied**, monitoring check now on the production path); **T1.2 done 2026-11-10** (D055 observer `monitoring_run_log`, 2 Foundry builds verified, [A023](../05-approaches/A023-run-log-observer.md)); **new label sent downstream 10 Nov** (tramadol HCl, labels 1,322, change feed +17; run log shows it); **T1.L teach-back parked by you 2026-11-17** (script in A022); next: M4 ([A022](../05-approaches/A022-compute-cost-observability.md)) |
| T4.1–T4.L | **M3 Workflow:** officer workflow research (ISMP, ASHP, recalls), journey map, feature list scored by clicks and minutes saved, persona test, teach-back | Claude (researcher, design lead) | 2 | 8.25 | M3 | 🟡 T4.1 done 2026-11-09 ([research](../02-design-thinking/officer-workflow-research-v1.md)); **T4.2 + T4.3 drafted 2026-11-17** ([journey + features](../02-design-thinking/officer-journey-and-features-v1.md)); layouts v0 → v1 → **Morning Run v2.1**, 2 persona tests; **D056 accepted 2026-11-18** (gate M3 passed) |
| T2.1–T2.L | **M4 Ontology:** decision walk-through + diagram v2, cost per object type, 1–2 refactors measured, teach-back | Claude (architect) | 1.75 | 9.25 | M4 | 🟢 gate passed 2026-11-18: walk-through + cost; R1 built + measured (O7, [A026](../05-approaches/A026-ontology-write-on-change.md)); open: next-day indexing check, R2, R3 (with F4), teach-back T2.L |
| T1.6 | **Per-load compute ledger** (A035): S1 spike 1 h, S2 RID list 0.5 h, S3 ledger code + tests 2.5 h, S4 accuracy test vs C7 0.5 h, S5 Sources screen 1 h | Claude + you | 0.5 | 5.5 | M2 | 🟡 S1–S3 done 2026-11-26 (≈ 3 h of 4.5): live ledger, 7 tests; next S4 with C7 (28 Nov), S5 with the UI build · S4 done 2026-11-28: fail (+28%), see T1.7 |
| T1.7 | Ledger recalibration (D070): Transforms-only rate, `ledger.ts` + snapshot + design E Cost screen + Help, All project compute card | Claude | 0.5 | 1.5 | M2 | ✅ done 2026-11-28 (≈ 1.5 h) |
| T1.8 | Out-of-sample ledger check: after the next loads, read Resource Management (Transforms) and compare per dataset (±15%); redo the monthly model on the Savings card (was from the 9 Nov all-source read) | Claude + you (sign-in) | 0.25 | 1 | M2 | ⏸️ after next loads |
| T1.9 | Real "Pull now": grant `api:orchestration-write` (you, Developer Console), SDK update, Builds.create + progress, guards (A043, D072) | You + Claude | 0.25 | 2.5 | M2 | ⏸️ on your go |
| T5.9 | Cost unit + $ rate at top, $ on every number (A044) | Claude | 0.25 | 1 | M5 | ✅ done 2026-11-28 |
| T5.10 | Sources Pull now, practice mode (A043) | Claude | 0.25 | 1 | M5 | ✅ done 2026-11-28 |
| T2.9 | FAERS analytics in Foundry: live read-only check, then F-A1 transform, F-A2 outcomes + indications, F-A3 equality ([plan](../04-architecture/faers-analytics-in-foundry-v1.md)) | Claude + you (sign-in) | 0.5 | 5 | M5 | ✅ done 2026-11-28 (≈ 2 h): F-A1/F-A2 live in Foundry, F-A3 286/286 locally, Foundry 9/9 |
| T5.0 | **M5 UI feasibility spike:** OSDK app on Developer Tier (go = React, no-go = Workshop v2); also: can the app read compute usage? | Claude + you | 1 | 2 | M5 | ✅ done 2026-11-18: go React ([A025](../05-approaches/A025-osdk-feasibility-spike.md)); hosting not tried |
| T5.1–T5.L | **M5 UI build:** design system, 4 worklist pages, outlier / lineage / cost panels, recall review Action, click + stopwatch test, teach-back | Claude | 4.5 | 26.25 | M5 | 🟡 slice 1 done 2026-11-18 ([A027](../05-approaches/A027-morning-run-react-v1.md)): run, cards, decisions (practice), batch, finish, Under the hood; slice 2 D052 props done; 2026-11-25 workflow agreed (D059) + screen inventory v1; Case object sized ≈ 13 h (C0–C8); C0 spike passed (1 h, D060 accepted); C1 dropped, C2 done 2026-11-25 (D060 v2, ≈ 1.5 h); C3 done 2026-11-26: 6/6 Actions saved (open, record assessment, tick checklist, committee outcome, close, re-open; ≈ 3 h incl. one session expiry); C4 done 2026-11-26 (SDK 0.4.0, validate-only Open = VALID, ≈ 0.75 h); C5 done 2026-11-26 (rules + data layer, 15 tests, live check VALID, ≈ 1.5 h of 3 planned); C6 done 2026-11-26 (12 steps saved on TEST cases, read-back matches, ≈ 0.75 h of 1.5 planned); site designs v1 (A033) → v2 for A + C (A034, ≈ 2.5 h incl. spec + live data); next: your review, persona think-aloud, C7 cost check on 2026-11-28, then C4–C7, wireframes S1/S3/S5, "?" help, T5.5 timing |
| T5.2 | **Design E** (A037): copy rules + generated text 1.5 h, tokens + rebuild 3 h, badges/queues 1 h, cost list + map 2.5 h, add-drug note + mock 1 h, tests + fixes 1.5 h | Claude | 0 | 10.5 | M5 / M2 | 🟢 done 2026-11-27 (round 1 tested + fixed); review: you |
| T1.7 | **Add a drug** (A038): formulary list + Action + 5 transforms read it, measured first load | Claude + you | 0.5 | 7 | M5 | ⏸️ parked: your go |
| T5.3 | **Design E round 2** (A039–A041): hover + "?" 1 h, Help guide + shots + tour 3 h (agent), timeline data 1.5 h (agent) + UI 2.5 h, AI reader research 1.5 h (agent) + card 1 h, add-drug search 1 h, records 1 h | Claude | 0 | 12.5 | M5 | ✅ done 2026-11-27 |
| T2.9 | **Timeline transform** `ontology_timeline` in Foundry + wiring (F2, D065) | Claude + you | 0.5 | 3.5 | M5 | ⏸️ parked: your go |
| T1.8 | **AI reader skip-when-unchanged** + prompt hash in cache key (F3, F5) | Claude + you | 0.25 | 2 | M2 | ⏸️ if time allows |
| T5.4 | **Round 3 plan** (4 agent reviews, plan, add-drug dry run, product name) | Claude | 0 | 2.5 | M5 | ✅ done 2026-11-27 |
| T5.5 | **Round 3 slice 1**: as-of date + bugs B1–B4, B7 + Overview + AI before/after | Claude | 0.5 | 6 | M5 | ✅ done 2026-11-28 (est. 12 h) |
| T5.6 | Round 3 slice 2 (Recalls, Changes, Cost, Sources analytics) | Claude | 0.5 | 5 | M5 | ✅ done 2026-11-28 (est. 15 h) |
| T5.7 | Round 3 slice 3 (Side effects + Drugs analytics, PV fixes B5–B6) | Claude | 0.5 | 5 | M5 | ✅ done 2026-11-28 (est. 15 h) |
| T5.8 | Round 3 persona test (manager + safety officer) + fix round | Claude | 0.5 | 3 | M5 | 🟡 test done 2026-11-28 (round 4 reports); quick fixes applied; rest → T5.11 |
| T5.11 | Fix round 2 from persona round 4: $ as lead answer, one badge count, "since yesterday" line on Changes (loads out of feed), rank down likely-indication / one-company rows, source link per report line, recall lot + full NDC + class date, Timeline uses the top-bar date only | Claude | 0.5 | 4 | M5 | ✅ done 2026-11-28 (≈ 2 h; 4 items left as data/owner calls, see A045) |
| T5.12 | Real app Drugs screen from Foundry FAERS analytics (`/drugs`, Datasets readTable) | Claude | 0.25 | 1.5 | M5 | ✅ done 2026-11-28 (≈ 1 h) |
| T5.13 | Design E in the real app (`/app`) + Foundry payload transform + practice decisions (A046) | Claude (3 agents) | 0.5 | 6 | M5 | ✅ built 2026-11-28; ⏸️ you: payload paste + build |
| T5.14 | Critical test round 5 (QA in browser, code review, PV SME, evaluator) + fix round | Claude (6 agents) | 0.25 | 6 | M5 | ✅ fixed 2026-11-28; re-test round 6: 3 new Majors (rate box, Help text, Help images in /app) fixed + 8 minors; 73 app tests |
| T5.16 | Your decisions from round 5: real write-back from /app, fresh load + schedule, synonym rows (R5-04/06), old-events and FDA-due rules | You | 0.5 | — | M5 | ⏸️ |
| T5.15 | Host on Foundry: request subdomain (you), redirect URL, build + `site deploy` | You + Claude | 1 | 1 | M5 | ⏸️ your click |
| T6.1–T6.5 | **M6 Demo 2:** new narrative, cue card + skill + deck, red team + hard-question drill, 2 rehearsals, commit | Claude + you | 4.25 | 9 | M6 | ⚪ |
| | **Total Demo 2** | | **~18** | **~80** | | |

## Open — to finish the hand-in (added 2026-11-05)
Estimates are rough. Order = do-in order.

| ID | Task | Owner | You h | Claude h | Due | Status |
|---|---|---|---|---|---|---|
| H1 | **Batch decision:** accept or reject the 12 proposed decisions (D006, D015, D025–D029, D037, D045–D048) · D041 v2 (widen the AI) yes / no · delete the duplicate Signal→Drug link type in Ontology Manager (~15 min) · name a pharmacist reviewer or keep it as a documented gap. Claude then logs each outcome in DECISIONS and bumps the Compass | You (Claude logs) | 1.5 | 0.5 | — | ✅ Done 2026-11-06 (Compass v38) |
| H2 | **Rehearsal with the 3 checks:** (8) DailyMed Ozempic v20, Cmd+F `optic`; (9) count of active Class I recalls on page 2; (10) a person walks the morning flow with a stopwatch. One timed run of the 20-minute script; fill checklist #8–10 in the [demo guide](../11-handin/demo/demo-navigation-guide.md); capture the missing fallback screenshots (A4 DailyMed search, A6 openFDA record, A6 Class I sort) | You + Claude | 2 | 1.5 | — | ✂️ Superseded 2026-11-09: Demo 1 held without it; rehearsals now T6.4 |
| H3 | **If D041 v2 is accepted:** run the cached AI extractor on the 3 semaglutide reference labels (Ozempic v20, Wegovy v19, oral Ozempic v14); add a Labeled Reactions panel (reaction · quote · section · version) beside the labels-searched panel; rebuild; refresh numbers.json and the deck / R04 / R08 / note / script wording | Claude (you approve model calls) | 0.5 | 5 | — | ✅ Done 2026-11-06 (Compass v38) |
| H4 | **One commit** of everything (message and commands from Claude's last reply) | You | 0.25 | 0 | after H2 (or now) | ⚪ |
| | **Total open** | | **4.25** | **7** | | |

Not scheduled, for your call (from [rubric-check-v2](../11-handin/reviews/rubric-check-v2.md) §3, not requested yet): a person scores 30 long-section AI items (1–2 h you; strengthens "never cut" Part B accuracy) · `example_case_ids` on Signal + `openfda_url` on Recall (~0.5 h Claude) · repeat O2/O3 timings twice (Claude, Foundry time).

## Done — build steps 1–12 (the 12-step [build order](../04-architecture/foundry-conventions/project-build-order-v1.md), run Nov 4–5)
| Step | What | Old IDs | Done | Evidence |
|---|---|---|---|---|
| 1 | Foundry + AIP access proven | E5 (part), B1 | ✅ 2026-11-04 | Compass v13 · [access results](2026-11-04-foundry-access-results.md) |
| 2 | Dataset contracts v1 | F1, B2 | ✅ 2026-11-04 | Compass v14 · D039 |
| 3 | Raw pulls: 4 sources, 10 raw datasets | B1, B4, B5 | ✅ 2026-11-04 | Compass v15 |
| 4 | Drug identity (5 datasets) | B2 | ✅ 2026-11-04 | Compass v16 |
| 5 | Clean baseline (FAERS, labels, recalls) | B3–B5 | ✅ 2026-11-04 | Compass v17 |
| 6 | First Ontology path + triage Action | B6 | ✅ 2026-11-04 | Compass v18 · D040 |
| 7 | AI label extraction + cache + grounding | B7, B8 (start) | ✅ 2026-11-04 | Compass v20 · D041 |
| 8 | Signal statistics + first Workshop screen | B9, B10 (start) | ✅ 2026-11-04 | Compass v23 · D042 |
| 9 | 13-drug formulary end to end | B2–B10 | ✅ 2026-11-04 | Compass v26 · [A013](../05-approaches/A013-widen-to-formulary.md) |
| 10 | Incremental FAERS = full rebuild | B3, B12 | ✅ 2026-11-05 | Compass v33 · [A015](../05-approaches/A015-incremental-faers.md) · D044 |
| 11 | Three-question screen, change feed, monitoring + Data Health checks, AI eval, O3 | B8, B10, B11 | ✅ 2026-11-05 | Compass v35–v36 · [A016](../05-approaches/A016-three-question-screen.md) · [A017](../05-approaches/A017-monitoring-and-health-checks.md) · [ai-eval-v1](../../eval/ai-eval-v1.md) |
| 12 | Architecture note + measured optimization log + known gaps | B12, B13 | ✅ 2026-11-05 (paper part) | Compass v37 · [note](../11-handin/architecture-note/architecture-note.pdf) · [optimization log](../08-optimization-log/optimization-log.md) · rehearsal part → **H2** |

_Flags:_ step 11's "officer under two minutes" and step 12's "one demo rehearsal" are **not** done; both moved to H2. Step 11's AI eval is Claude-reviewed, not human-reviewed (pharmacist pending, H1).

## Done — hand-in Phases B–D ([approved plan](../11-handin/README.md))
| ID | Task | Owner | Done | Evidence |
|---|---|---|---|---|
| HB | Baseline gate: rebuild equal, 5/5 traces, numbers frozen, screenshots | Claude | ✅ 2026-11-05 | [baseline-gate.md](../11-handin/baseline-gate.md) · [numbers.json](../11-handin/numbers.json) · [screens](../11-handin/screens/README.md) |
| C1 | Style kit | Claude (report-writer) | ✅ 2026-11-05 | [tools/handin](../../tools/handin/README.md) |
| C2 | Reports R00–R09 (PDF) | Claude (report-writer) | ✅ 2026-11-05 | [reports/pdf](../11-handin/reports/pdf/) (R00 Start here … R09 demo guide) |
| C3 | Hand-in diagrams 30–37 (30, 32, 33, 36, 37 at v2) | Claude (architect) | ✅ 2026-11-05 | [README-handin](../diagrams/README-handin.md) |
| C4 | One-page architecture note | Claude (architect) | ✅ 2026-11-05 | [architecture-note.pdf](../11-handin/architecture-note/architecture-note.pdf) |
| C5 | Deck (29 slides) + speaking script + storyboard + slide explanations | Claude (deck-designer) | ✅ 2026-11-05 | [MSSM-demo-deck.pdf](../11-handin/deck/MSSM-demo-deck.pdf) · [speaking_script.md](../11-handin/deck/speaking_script.md) |
| C6 | Demo navigation guide (23 stops) + ripple table + rehearsal plan | Claude (demo-director) | ✅ 2026-11-05 | [demo guide](../11-handin/demo/demo-navigation-guide.md) · [ripple-table](../11-handin/demo/ripple-table.md) · [rehearsal-plan](../11-handin/demo/rehearsal-plan.md) |
| C7 | "Another month" research (sources + pharmacist review) | Claude (researcher) | ✅ 2026-11-05 | [another-month file](../09-roadmap/another-month-sources-and-pharmacist-review.md) |
| D1 | Phase D reviews: first-time reader, fact-check, safety officer, cohesion, evaluator v1 + v2 | Claude (personas) | ✅ 2026-11-05 | [reviews](../11-handin/reviews/) |
| D2 | Phase D fixes applied, PDFs and deck rebuilt | Claude | ✅ 2026-11-05 | [phase-d-fix-brief](../11-handin/reviews/phase-d-fix-brief.md) · ACTIVITY-LOG 2026-11-05 (day, 9) |

---

## Historical — Oct 20 plan (superseded by the 12-step build order)
_The ⚪ marks below are the Oct 20 snapshot. B1–B14 were delivered through steps 1–12 above (see "Old IDs"); B14 rehearsal is now H2; E5 is now H1._

### Explore (finish by Thu Oct 23)
| ID | Task | Owner | You h | Claude h | Due | Status |
|---|---|---|---|---|---|---|
| E0 | Tracker: Delivery Lead, BACKLOG, compass versioning, decision-change log | Claude | 0 | 1 | Oct 20 | ✅ |
| E1 | Atlas: identity (RxNorm + Drugs@FDA), match rates | Claude (session) | 0 | 3 | Oct 22 | ✅ Oct 20 |
| E2 | Atlas: labels (DailyMed + SrLC + OnSIDES), change census, 2 gold-set drafts | Claude (session) | 0 | 5 | Oct 23 | ✅ Oct 20 |
| E3 | Atlas: recalls (Enforcement + NDC Directory), "active" rule | Claude (session) | 0 | 3 | Oct 22 | ✅ Oct 20 |
| E4 | Trials gate (2 h) + daily FAERS / AEMS check (1 h) | Claude (session) | 0 | 3 | Oct 22 | ✅ Oct 20 |
| E5 | Approve decisions from a one-page sheet (default = accept) | You | 1 | 1 | Oct 28 | → H1 |
| E6 | Hand-check the 2 gold-set drafts | You | 0 | 0 | — | ✂️ folded into B8 |

### Freeze (Fri Oct 24)
| ID | Task | Owner | You h | Claude h | Due | Status |
|---|---|---|---|---|---|---|
| F1 | Hub atlas page + architecture v1 (Drug → Product → Package) + ontology v1 diagrams | Claude | 0 | 3 | Oct 28 | ⚪ (not re-checked) |
| F2 | Merge the sessions' "Proposed for the logs" (after E5) | Claude | 0 | 1 | Oct 28 | ⚪ (not re-checked) |

### Build (Oct 21 → Nov 3)
| ID | Task | Owner | You h | Claude h | Due | Status |
|---|---|---|---|---|---|---|
| B1 | Developer Tier hands-on: upload FAERS raw quarters + parse (explicit schema) | You | 6 | 1 | Oct 29 | → steps 1, 3 |
| B2 | `drug_identity` (RxNorm + Drugs@FDA + NDC → Drug / Product / Package) | You + Claude | 3 | 3 | Oct 29 | → step 4 |
| B3 | FAERS clean: upsert by caseid + deletes, duplicate fold, explode, buckets, counts, PRR (incremental) | You + Claude | 3 | 3 | Oct 30 | → steps 5, 10 |
| B4 | Labels: raw SPL + section parse (nested under the 4 parent codes) | You + Claude | 2 | 2 | Oct 30 | → steps 3, 5 |
| B5 | Recalls pipeline + NDC parse + "active" rule | You + Claude | 2 | 2 | Oct 30 | → steps 3, 5 |
| B6 | Ontology objects + links (Drug, Product, Label, LabeledReaction, AdverseEventStat, Recall, Signal, TriageDecision, ChangeEvent) | You + Claude | 3 | 2 | Oct 31 | → steps 6–8, 11 |
| B7 | Part B: LLM extraction in AIP + cache by (setid, version, section, prompt, model) + grounding check | You + Claude | 4 | 4 | Oct 31 | → step 7 |
| B8 | Gold set: hand-label 6 labels (pre-filled from the draft); precision / recall / F1 | You | 3 | 1 | Nov 1 | → steps 7, 11 (Claude-written key; pharmacist pending) |
| B9 | Signal logic (PRR + Evans + label match) + ChangeEvent feed | You + Claude | 2 | 2 | Nov 1 | → steps 8, 11 |
| B10 | Workshop app: ranked signals, drill-down (label quote next to extraction), recalls, "since last review", triage write-back | You + Claude | 6 | 3 | Nov 2 | → steps 8, 11 (label passage beside extraction: H3) |
| B11 | Monitoring: freshness, row counts, field fill rates, AI accuracy, drift replay | You + Claude | 4 | 3 | Nov 2 | → step 11 |
| B12 | Optimization log with before/after (append vs upsert, LLM cache) | You + Claude | 1 | 1 | Nov 2 | → steps 10–12 |
| B13 | One-page architecture note | You + Claude | 2 | 2 | Nov 3 | → step 12 / C4 |
| B14 | Demo script + 1 rehearsal | You | 2 | 1 | Nov 3 | script ✅ (C5) · rehearsal → H2 |

## Cut list — **all 6 applied 2026-10-27 (D031 v3)** ✂️ · still the default scope under D031 v4

## Cut list (apply in this order) — v2: each cut names the task and hours it removes
| # | Cut | Removes from | You h saved | Claude h saved | Keeps |
|---|---|---|---|---|---|
| 1 | Trials as a source | E4 (gate still runs) | 0 | ~1 | "Explored, parked" line in the note |
| 2 | OnSIDES comparison | B8 | 1 | 1 | Gold-set F1 |
| 3 | Gold set 10 → 6 labels | B8 | 2 | 0 | F1 still measured, wider error bars (say so) |
| 4 | Demo rehearsals 2 → 1 | B14 | 2 | 0 | One full run |
| 5 | Daily FAERS + SrLC backtest | E4, B11 | 1 | 2 | Quarterly FAERS + SrLC change alerts |
| 6 | Exenatide + tirzepatide (11 drugs) | B3, B8, B10 | 2 | 1 | Opioid-led hybrid still holds |
| | **All cuts** | | **8** | **5** | Load 55 → 47 h = 94% |

Cuts 1–2 cost you almost nothing but also save you almost nothing. **Cuts 3–4 are the ones that actually move your load.**
_Note 2026-11-05: cut 6 was later reversed by D031 v5 (13 drugs, accepted via G1). Cut 4 still holds, so H2 is one rehearsal, though the [rehearsal plan](../11-handin/demo/rehearsal-plan.md) suggests two._

**Never cut:** drug identity · Part B accuracy (gold set + grounding) · recalls · triage write-back · monitoring.
