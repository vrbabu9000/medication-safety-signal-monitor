# PROJECT_INTAKE — Medication Safety Signal Monitor

_Read-only evidence sweep, 2026-11-21. Every claim carries its source in [brackets]. "NOT FOUND" = not in the repo. Branch swept: `demo2` (working tree includes uncommitted work — flagged where it matters)._

---

## 1. Identity

| Item | Evidence |
|---|---|
| Name | Medication Safety Signal Monitor (MSSM) [README.md:1] |
| What it actually is | A **rule-based + statistical data pipeline** on Palantir Foundry (Python transforms raw → clean → ontology), with **one LLM step** (Claude Sonnet 5.5 via AIP) that extracts adverse reactions from drug-label text with grounded quotes, plus a Foundry Workshop app and a React + OSDK prototype app. Signal detection is classical disproportionality (PRR / Evans criteria, later ranked by IC025) — **not ML**; the LLM is used only for label extraction and does not change the signal list today [README.md "Pipelines", "AI label extraction"; eval/ai-eval-v1.md "What this does NOT show"] |
| Context | A "Technical Build Brief — Data engineering · October 2026" from **Soragence** ("You are the engineer deployed to a health system's pharmacy safety team…") [docs/00-brief/Soragence-Technical-Build-Brief.pdf p1]. Supervised by a "boss"; an outside reviewer "Etter" (Etter Hoang, Soragence) attended Demo 1 [docs/03-meetings/2026-11-09-demo1-boss-feedback.md; docs/03-meetings/2026-10-13-boss-kickoff-questions.md S9]. Purpose stated by boss: "Exploratory project. A showcase of my design thinking, system design…" [2026-10-13-boss-kickoff-questions.md "Don't ask" row 1; D011 in docs/06-decisions/DECISIONS.md]. **Whether this is employer work, an interview exercise, or a course: NOT FOUND** (no course code or employment statement). |
| Dates (git) | First commit `bd3686d` 2026-10-20 09:37 −0400; last commit `c32ce7c` 2026-11-18 17:46 −0500; 38 commits [git log --all] |
| Dates (docs) | Kickoff meeting 2026-10-13 [docs/03-meetings/2026-10-13-boss-kickoff-questions.md]; Foundry build started 2026-11-04 [COMPASS.md phase map]; Demo 1 "likely Mon 2026-11-09 — please confirm" [2026-11-09-demo1-boss-feedback.md]; COMPASS v62 dated 2026-11-19 [COMPASS.md:3]. Brief timeline: "3 weeks from kickoff, part-time" [brief PDF p1] |
| License | No LICENSE file in repo root [ls]. **NOT FOUND** |
| Data restrictions | Public data only, no PHI [README.md intro; CLAUDE.md §7]. Data exports disabled on all Foundry sources [README.md "Data sources"]. MedDRA full hierarchy needs a licence; project uses only PT strings already in FAERS [kickoff-questions S1; DQ41 in docs/07-data-quality/data-issues-register.md]. Code/IP reuse question (S10) asked; **answer NOT FOUND** [kickoff-questions S10]. No NDA mentioned: NOT FOUND |

## 2. Team and ownership

| Item | Evidence |
|---|---|
| Git contributors | **1**: `vrbabu9000 <vrb.canada@gmail.com>` — 38 commits [git shortlog -sne --all] |
| Owner's files | All committed files are authored by vrbabu9000 (sole author) [git shortlog]. |
| **AI assistance (important for honest attribution)** | The repo is run with Claude Code as a heavy co-builder: CLAUDE.md sets "Claude never commits"; the user commits by hand [CLAUDE.md §0; D013]. Backlog splits work as "**~18 h you · ~80 h Claude**" for Demo 2 [docs/10-delivery/BACKLOG.md "Capacity"; COMPASS.md "Time"]. Many tasks list Owner "Claude (you approve)" [BACKLOG.md Demo 2 table]. AI eval answer key "was written by Claude" [eval/ai-eval-v1.md]. Persona subagents in `.claude/agents/` and `.codex/agents/` [ls]. So git authorship ≠ hand-written code; the split of who wrote which line is **NOT FOUND**. |
| Roles stated | User = presenter, approver of decisions, Foundry hands-on clicks, commits; Claude = builds/drafts most code and docs [BACKLOG.md owner column; 2026-11-09-demo1-boss-feedback.md "Who"]. Pharmacist reviewer: **not named** [COMPASS.md "Blockers"] |

## 3. Problem and before-state

- **Problem:** a hospital pharmacy safety officer "learns about emerging safety problems late, from FDA emails and word of mouth" [brief PDF p1]. She needs each morning: (1) adverse events reported that the label doesn't mention, (2) active recalls, (3) what changed since yesterday; every flag must trace to source [README.md intro; docs/00-brief/brief-summary.md].
- **Before-state:** scattered sources (FDA emails, hallway talk); no single tool [brief-summary.md "Pain today"]. No prior system in the repo — greenfield.
- **Scope rule from brief:** one drug class or 50–200 drugs [brief-summary.md]. Chosen: 13 ingredients (8 opioids + 5 GLP-1) [README.md "Scope"; D014, D018, D031 v5].

## 4. Data

| Source | Use | Size in pilot | Range | How obtained |
|---|---|---|---|---|
| FAERS quarterly bulk files (FDA) | Adverse event reports | 792,346 current cases; 2,554,017 case-reaction rows; 373,522 drug-reaction rows [docs/11-handin/numbers.json faers] | 2026 Q1–Q2 [numbers.json scope] (6 quarters used locally for the crossover test, 2,181,462 cases at 6q [docs/08-optimization-log/optimization-log.md O5]) | Foundry REST API source `src_faers_files`; ~127 MB download, ~690 MB written [README.md "Running locally"] |
| DailyMed SPL XML (NLM) — the unstructured source | Label text | 1,321 labels [numbers.json labels]; later 1,322 after a new tramadol label (2026-11-10) [COMPASS.md "Right now"] | label versions | REST `src_dailymed_api` [README.md] |
| openFDA enforcement, Drugs@FDA, NDC | Recalls + identity bridges | 930 recall rows / 900 recalls, 126 active; 663 Drugs@FDA rows; 1,824 NDC rows [numbers.json raw, recalls] | newest recall reported 2026-10-21 [numbers.json] | REST `src_openfda_api`, ~50 requests [numbers.json raw] |
| RxNav / RxNorm (NLM) | Drug identity (ingredient RxCUI) | NOT FOUND (row count) | — | REST `src_rxnav_api` [README.md] |

**Cleaning / assumptions (44 logged data issues)** [data-issues-register.md, 44 DQ rows counted]. The ugly parts:
- Case versions and deletes: naive append = "+8.7% phantom rows after 2 quarters" → upsert by caseid + apply delete files (D022) [DQ36].
- Substring drug matching: "morphine" hit apomorphine/heroin, "Morphine rows +50% false" → exact ingredient match (D020) [DQ34].
- Same patient filed under many caseids: fold changed oxycodone −24%, tramadol −19% (D023) [DQ37]; reports with ≥30 drugs removed from main count (D023 v2).
- Lawyer-filed reports: ~58% (35,660/61,817) or ~55% (40,008/72,909) of 2021 oxycodone reports — **two figures from different queries/denominators** [DQ21].
- Reporter-type field blank jumps 35% → 72% Q1→Q2 2026, likely the FAERS→AEMS switch [DQ38; numbers.json monitoring 0.343 / 0.721].
- DailyMed returns HTTP 200 with text "None" for 2 of 1,321 labels [DQ42].
- Single-sender bulk submission (Mylan EU, 244 reports) created PRR 89,943 outlier [DQ44; A021].
- Known gaps left unhandled: stimulated reporting (DQ04), indication terms as reactions (DQ06) [data-issues-register.md].
- Only 25 of 126 active recalls match project products; 45 of the other 101 had no readable NDC [DEMO2-TRACKER.md "Facts"].

## 5. What was built

**Pipeline (text):**
```
FAERS / DailyMed / openFDA / RxNav  (REST sources in Foundry)
  → raw_*  (6 transforms)            [foundry/pipelines/raw]
  → clean_* (drug identity, FAERS dedup/fold, senders, labels, label↔product, recalls)  [foundry/pipelines/clean]
  → ai_label_extraction (Claude Sonnet 5.5, cached by content hash, quote-grounded)    [foundry/pipelines/ai]
  → ontology_objects / ontology_signals (PRR, χ², IC025) / label_synonyms / ontology_changes  [foundry/pipelines/ontology]
  → monitoring (21 checks) + monitoring_run_log            [foundry/pipelines/monitoring]
  → Ontology: 10 object types, 10 link types, 1 triage Action  [README.md "Ontology"]
  → Workshop app "MSSM Safety Officer" v0.10.0 (4 pages) + React/OSDK "Morning Run" prototype
```

**Stack**
| Layer | What | Source |
|---|---|---|
| Platform | Palantir Foundry + AIP, **free Developer Tier** | D010; README.md |
| Languages | Python (Polars in transforms/local runner), TypeScript/React | foundry/pipelines/*.py; apps/morning-run/package.json |
| LLM | `MODEL_ID = "claude-sonnet-5.5"` via AIP | foundry/pipelines/ai/ai_label_extraction.py |
| App | Workshop module v0.10.0; React 18 + `@osdk/client` ^2.93.0, `@osdk/react`, Blueprint 6, Vite 7, Vitest 3; generated SDK `@mssm-morning-run/sdk` ^0.2.0 | numbers.json app; apps/morning-run/package.json |
| Docs tooling | Mermaid → PNG/PDF (`tools/render_diagrams.sh`), ReportLab PDFs, pptxgenjs deck | CLAUDE.md §5; docs/11-handin/deck/build_deck.js |
| Code size (lines, wc) | foundry/pipelines 2,291 · apps/morning-run/src 1,324 · tools 2,532 · prototypes/explore 2,962 · proposals 1,685 | wc -l over .py/.ts/.tsx/.js/.sh |

Note: Foundry code lives in two Foundry code repos (`pipelines_raw_ingest`, `pipelines_clean`); this repo holds **mirrors** [README.md "Pipelines"]. A local stand-in runner exists, "not a Foundry emulator" [README.md "Running locally"].

**Tests (counted, not estimated)**
| File | Tests | Covers | Ran today |
|---|---|---|---|
| tools/m2_cost/tests/test_run_log.py | 6 `def test_` | run-log fingerprint / change detection | 6/6 pass (`.venv/bin/python -I`) |
| tools/m4_ontology/tests/test_write_on_change.py | 7 `def test_` | write-on-change hash + job abort (R1) — **uncommitted** (`?? tools/m4_ontology/`) | 7/7 pass |
| tools/m2_cost/tests/test_dailymed_change_reason.py | 6 cases (script, not pytest) | DailyMed skip decision (L1) | 6/6 passed |
| apps/morning-run/src/env.test.ts | 3 parametrised env checks, skipped unless `VERIFY_ENV_PRODUCTION=true` | env vars only | not run |
| foundry/tools/local_run/check_extraction.py | grounding-check script with fixture cases | AI quote validator | not run |
| **Total** | **19 unit tests/cases + 3 skipped env checks** | No tests for the core signal math or FAERS dedup in `foundry/pipelines/` | pytest not installed |

**Deployment:** Built and running in a personal Foundry Developer Tier (pipelines, ontology, Workshop) [README.md Status; D010]. React app runs on **localhost** against live Foundry data; Foundry website hosting "not yet tried" [COMPASS.md Blockers; A025]. **Real users: none** — no pharmacist review, demo audience was boss + Etter [README.md Limitations; demo1 feedback]. Demo only.

## 6. Results and measurements

All "Foundry" figures were captured via Foundry SQL / Builds page [numbers.json `_meta`]. Single-run measurements unless stated.

| Metric | Value | Baseline / comparison | Sample / method | File |
|---|---|---|---|---|
| Signals (Evans) | 1,952 | — | Foundry SQL 2026-11-05/06 | numbers.json signals |
| Ranked signals | 1,073 → **1,070** after D052 | 1,355 (step 9) → 1,210 (syn_v1) → 1,115 (D016 v3) → 1,073 (syn_v2) | — | numbers.json ranked_history; COMPASS.md; A021. ⚠️ README/numbers.json still say 1,073 (pre-D052) |
| Not in label / possibly in label | 1,844 / 108 | — | — | numbers.json |
| NAION (semaglutide) | 394 reports, PRR 112.5 (95% CI 92.19–137.24), χ² 10,653.8; rank #1 → **#2** after IC025 | — | — | numbers.json naion; A021:71 |
| AI grounding | **745/745** quotes found verbatim (5 labels, 21 sections) | 448/448 at pilot (2 labels, 9 sections) | code string check | numbers.json ai; eval/ai-eval-v1.md |
| AI recall / precision / F1 | 35/35, 35/37 (upper bound), **F1 0.97** vs target 0.85; prompt p1 was 11/35 | prompt p1 | **4 short oxycodone sections, 35 items, Claude-written answer key, frozen before run; no pharmacist; long sections (~411 of 448 items) unscored; semaglutide unscored** | eval/ai-eval-v1.md |
| O1 AI cache | 9 calls / 70,776 tokens → **0 / 0** on rebuild | uncached run | Foundry | optimization-log.md O1; numbers.json |
| O1b AI cache at 21 sections | 12 calls on widening, 0 on forced rebuild | — | Foundry SQL | optimization-log.md O1b |
| O2 incremental FAERS | **88 s vs 32 s full — 2.75× slower (did NOT help)**; outputs identical (EXCEPT ALL = 0 rows) | full rebuild | 2 quarters | optimization-log.md O2 |
| O3 DailyMed XML reuse | 203 s → 83 s (−59%); 1,321 → 2 downloads | full pull | "Baseline from an earlier build, not back-to-back" | optimization-log.md O3 |
| O3a column pruning | 12.3–13.0 s → 12.2 s local; **reverted (no gain)** | — | local | optimization-log.md O3a |
| O4 DailyMed write-on-change | no-change run Aborted in 59 s, 0 downstream reruns (~925 compute-s avoided per no-change day) | 1,275 compute-s cascade | Foundry History | optimization-log.md O4 |
| O5 crossover 2–6 quarters | incremental −26% → −42% data work locally, but **96–99% of Foundry build time is fixed cost** → full rebuild kept (D054) | full rebuild | local median of 2 + Foundry calibration | optimization-log.md O5; tools/m2_cost/faers_crossover.py |
| O7 ontology write-on-change | 5/5 jobs Aborted, 0 new versions; jobs 10–19 s vs 31–38 s | 10 Nov builds | Foundry; indexing saving "to confirm next day" | optimization-log.md O7 |
| Compute (30 days) | 18,430 compute-s project total | — | Resource Management, Developer Tier, **no dollar rate** | optimization-log.md "Foundry compute view" |
| Monthly cost model | ≈ 43K → ≈ 24.5K compute-s | — | **estimate/extrapolation**, not measured over a month. L1 expected −66%, measured −48% on the item | optimization-log.md; DEMO2-TRACKER.md M2 |
| Outlier fix | ≤4-report signals in per-drug top-10s: 20 → 2 | χ² ranking | local prototype | COMPASS.md (M1 prototype) |
| App timing | Morning brief load 11.5 s; page switches 0.8–2.4 s | — | browser script on v0.9.0, not re-timed on v0.10.0 | numbers.json app.timing_s |
| React Morning Run | 29 scan items; session 7 calls · 194 objects · 3.5 s | — | live, practice mode, 2026-11-18 | A027-morning-run-react-v1.md:27–32 (uncommitted file) |

**Regenerable?** Partly. Local runner for raw transforms [foundry/tools/local_run/README.md]; crossover script [tools/m2_cost/faers_crossover.py]; gold check `check_gold.py --strict` [eval/ai-eval-v1.md]; baseline query [docs/11-handin/baseline-gate-query.sql]. Most headline numbers need the Foundry environment (not reproducible from repo alone).
**Statistics:** PRR 95% CI, Yates χ², IC025 (BCPNN lower bound) [D042, D052]. No significance testing on optimization results; most timings are single runs.

## 7. Design decisions (58 numbered decisions, versioned) [docs/06-decisions/DECISIONS.md]

| Decision | Chosen | Rejected alternative | Why | Source |
|---|---|---|---|---|
| Drug identity | Resolved once, two-level (ingredient RxCUI → product → NDC) in `drug_identity` | per-dataset name matching | graded; one join key | D003, D027 |
| Matching | exact ingredient after splitting/salt-stripping | substring/fuzzy | +50% false morphine rows | D020 / DQ34 |
| FAERS | bulk files, dedup, upsert by caseid | openFDA API counts | API can't filter role, ~26k cap | D004, D022 |
| Signal rule | PRR + Evans (N≥3, PRR≥2, χ²≥4) | raw counts | standard, explainable | D006 |
| Ranking | IC025 + single-source cluster rule | rank by χ²/PRR | Demo 1 PRR 89,943 outlier | D052 |
| LLM | only on new/changed sections, cached, quote-grounded | re-extract every build | cost | D005, D041 |
| Label truth | DailyMed | openFDA label copy | openFDA lags | D019 |
| Incremental | **full rebuild stays**; incremental code kept but not built | incremental by quarter | measured slower (O2, O5) | D044 → D054 |
| Partitioning | none | partition FAERS by quarter | not the bottleneck | D048 |
| UI | React + OSDK "Morning Run" | Workshop v2 | workflow needs one-card-at-a-time | D050, D056 |
| Scope | 13 RxCUIs explicit list | ATC class | ATC misses methadone/hydrocodone | D018 / DQ31 |

## 8. What broke

- **Incremental pipeline slower than full rebuild**: 88 s vs 32 s (O2); expected to win, didn't; ultimately not built (D054) [optimization-log.md].
- **PRR outlier at Demo 1**: top PRR 89,943 = 244 reports from one sender; reviewer read it as a wrong number [demo1 feedback point 3; A021].
- **Demo 1 gaps**: no compute/cost figures, no ontology walk-through, pale UI with no workflow [demo1 feedback table].
- **Prompt p1** recall 11/35 → fixed by p2 [eval/ai-eval-v1.md; commit 8336348].
- **Column pruning** no gain, reverted (O3a). **L1** −48% vs −66% expected [optimization-log.md].
- **Per-output `abort()`** not available on lightweight outputs → build failed safely; switched to `ctx.abort_job()` [optimization-log.md O7].
- **Unstable ranks**: 27 tied-χ² rank swaps with no data change [DQ43] (closed by D052 tiebreak [A021:83]).
- **Dropped/withdrawn:** A028 four UI concepts dropped, D058 withdrawn ("too crammed") [docs/05-approaches/INDEX.md; COMPASS.md v61].
- **Known limitations**: no pharmacist review; ranked list is a review queue not findings; long label sections unscored; repo synonym table syn_v3 ahead of Foundry syn_v2; FAERS case reports not reachable from app [README.md "Limitations"]. DQ04, DQ06 unhandled.
- Reverted commits: none found [git log].

## 9. Artifacts

| Artifact | Path | Date / audience |
|---|---|---|
| Architecture note (1 page) | docs/11-handin/architecture-note/architecture-note.pdf | hand-in; Soragence reviewers |
| Reports R00–R09 | docs/11-handin/reports/pdf/ | hand-in (README lists titles) |
| Demo deck | docs/11-handin/deck/MSSM-demo-deck.pptx (+ .pdf, speaking_script.md) | Demo 1 |
| Demo guide / rehearsal plan | docs/11-handin/demo/ | — |
| Screenshots (22) | docs/11-handin/screens/ | — |
| Diagram book | docs/diagrams/diagram-book.pdf | — |
| Reviews (fact-check, rubric, red team) | docs/11-handin/reviews/ | internal |
| Demo 1 | held ~2026-11-09 to boss + Etter | demo1 feedback note |
| GitHub remote | `git@github.com-personal:vrbabu9000/medication-safety-signal-monitor.git` [.git/config]. Public or private: **NOT FOUND** |
| Deployed demo URL | **NOT FOUND** (Foundry Developer Tier, localhost React app) |

## 10. Gaps (likely interviewer questions the repo cannot answer)

1. Which code/docs did you write yourself vs Claude? (Backlog says ~18 h you / ~80 h Claude for Demo 2; no per-file split.)
2. Was this paid work, an interview take-home, or self-directed? Who is "the boss" (organisation/role)?
3. What was the outcome of Demo 1/Demo 2 — any hire, adoption, or grade? (Demo 2 not held; M6 "Not started" [DEMO2-TRACKER.md].)
4. Was it ever used by a real pharmacy safety officer? (No — persona only.)
5. How accurate is the AI on long sections and on semaglutide? (Unscored; key is Claude-written.)
6. Dollar cost? (Only compute-seconds on Developer Tier.)
7. Are timing results repeatable? (Mostly single runs; O3 baseline not back-to-back.)
8. Can someone reproduce the headline numbers without your Foundry tenant? (Largely no.)
9. Tests for signal math / dedup? (None in repo.)
10. Is the code reusable / licensed? (No license; IP question S10 unanswered in repo.)
11. Uncommitted work: A026–A030, R1 tests and React run builder are not yet in git — commit status at time of interview?
