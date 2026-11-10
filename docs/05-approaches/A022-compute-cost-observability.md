# A022 — Compute cost: where the logs are, what one change costs, what to cut (M2 Cost)

| | |
|---|---|
| **Date** | 2026-11-09 |
| **Design-thinking stage** | Test (Demo 1) → Define → Prototype |
| **Area** | Pipelines / Monitoring |
| **Status** | Trying (measured from Foundry, read-only; no pipeline changed yet) |
| **Replaces** | none (extends the [optimization log](../08-optimization-log/optimization-log.md)) |

📊 **Diagram:** [42-ripple-cost-v1.png](../diagrams/png/42-ripple-cost-v1.png) · [PDF](../diagrams/pdf/42-ripple-cost-v1.pdf)
Code: [lineage_cost.py](../../tools/m2_cost/lineage_cost.py) · measured inputs [foundry_usage_2026-11-09.csv](../../tools/m2_cost/foundry_usage_2026-11-09.csv) · full table `tools/m2_cost/out/ripple_cost.md`

## What changed
| Before | Now | Why |
|---|---|---|
| Optimization log measured **wall-clock seconds and AI tokens** only | **Foundry's own compute log** (Resource Management, compute-seconds per dataset, object type and app) plus job counts and median job time per dataset (History tab), joined with our code's lineage | Demo 1, boss: "Where are the compute logs? If one dataset changes, how much does it cost?" |

## Where the compute logs are (answer to "where do you store them?")
| Log | Where in Foundry | What it gives | Kept for |
|---|---|---|---|
| **Resource Management → Analysis** | Filter Project = Medication Safety Signal Monitor; group by Resource or Source | Compute-seconds per dataset, per object type (indexing), per app (Workshop), per LLM | Last 30 days on screen; monthly / quarterly download under "Reports" |
| **Dataset → History** | Every dataset page | Each build: start, duration, who; total jobs; median job time; ontology sync metrics | Full history |
| **Build page** | Link from History | Phases of one job: waiting in queue, starting container, running | Per build |
| **Our own checks** | `monitoring_checks` (A017) | Row counts, freshness, AI grounding per build | Appended per build |

**Not shown on Developer Tier: money.** Foundry reports compute-seconds, not dollars. The rate is in each enterprise contract and is not public. Every dollar figure below is therefore **a formula, not a quote**.

## What the pilot has cost so far (Foundry, last 30 days = 4–9 Nov build days)
Project total: **18,430 compute-seconds** (the 154K on the enrollment overview is mostly Foundry's own example ontology "[Example] Flight", not us).

| Source | Compute-s | Share | What it is |
|---|---|---|---|
| Transforms (our pipelines) | 7,700 | 42% | Every build of every dataset |
| Ontology indexing | 3,030 | 16% | Copying datasets into object types after each build |
| Anthropic Claude 5.5 Sonnet | 2,310 | 13% | The AI label reader (≈ 142K tokens → **≈ 16 compute-s per 1K tokens**; tokens may be under-counted, so this is an upper bound) |
| Contour | 1,840 | 10% | Ad-hoc analysis during the build |
| Ontology queries (aggregation, base, search-around) | 3,400 | 18% | The Workshop screen being used |
| Data health, Actions, SQL | 142 | 1% | Checks, triage saves, SQL console |

Top single items: Workshop app **2,720**; AI extraction (2 outputs) **3,840**; raw DailyMed **1,051**; raw FAERS download **796** (one build).

## If one source changes, what reruns and what does it cost? (T1.3)
From the code: every transform's inputs and outputs → the chain that reruns. Cost per build = 30-day compute ÷ jobs. Ontology indexing (about 50–60 compute-s per object type per sync) is **not** included.

| When this source changes | Transforms that rerun | Compute-s per change (measured parts) | Wall time if run one after another |
|---|---|---|---|
| **FAERS new quarter** (quarterly) | 10 (7 measured) | **≈ 1,340** | ≈ 7.6 min |
| **DailyMed labels** (pulled daily) | 11 (10 measured) | **≈ 1,275** (of which AI ≈ 480, LLM ≈ 0 thanks to the cache) | ≈ 6.3 min |
| openFDA recalls (weekly) | 8 (7 measured) | ≈ 480 | ≈ 4.2 min |
| Drugs@FDA products | 15 (9 measured) | ≈ 820 | ≈ 5.4 min |
| NDC directory | 14 (9 measured) | ≈ 855 | ≈ 5.6 min |
| RxNorm | 17 (9 measured) | ≈ 640 | ≈ 5.1 min |

Wall time is the sum of median job times, an upper bound: Foundry can run independent branches in parallel.

## Monthly cost model, pilot (T1.5 — an estimate, every input stated)
Assumed schedule (from D029 and the source clocks): DailyMed daily, openFDA recalls weekly, products and RxNorm monthly, FAERS quarterly.

| Item | Formula | Compute-s / month |
|---|---|---|
| DailyMed cascade | 30 × 1,275 | 38,250 |
| Recalls cascade | 4.3 × 480 | 2,064 |
| Products + NDC + RxNorm | 1 × (820 + 855 + 640) | 2,315 |
| FAERS | 1,340 ÷ 3 | 447 |
| **Total transforms** | | **≈ 43,000** (+ indexing and screen use) |

**Today 89% of the scheduled cost is the daily DailyMed cascade, even on days when no label changed.** That is the lever.

Dollar view (formula): monthly $ = compute-seconds × your contract rate. For example, at an assumed $X per 1,000 compute-s the pilot costs 43 × X per month. We do not quote X.

## What we can cut (levers, with the number each one moves)
| # | Lever | Today | Expected after | Status |
|---|---|---|---|---|
| L1 | **Write raw DailyMed only when the label index changed** (no new transaction → nothing downstream reruns) | 30 cascades / month | ≈ the days with a real label change (26 label/recall events in 30 days, so ≈ 10 label days) → ≈ 12,750 compute-s, **−66% on the biggest item** | To build and measure (O4) |
| L2 | **Retire one of the two FAERS paths.** The incremental path (A015) runs next to the full rebuild, and nothing downstream reads it except a monitoring check | ≈ 446 compute-s (30 days) for outputs nobody uses | 0, or swap: keep incremental only once it wins (T1.4) | Decision needed |
| L3 | Delete `raw_openfda_enforcement_access_test` (step-1 test) | 235 compute-s used, still in the build graph | 0 | Quick |
| L4 | Index only the object types the screen uses (AE Stat is not on the screen) | MSSM AE Stat 418 compute-s indexing | ≈ 0 | M4 ontology review |
| L5 | AI cache (O1, already done) | 21 model calls per build | 0 on unchanged labels | ✅ kept |

## Run log we will add (T1.2 — design)
Foundry's logs answer "how much", not "why". One small dataset `monitoring_run_log`, one row per transform per build: `transform, built_at, rows_in, rows_out, seconds, model_calls, tokens, cache_hits, changed (true/false)`. Each transform writes its row through one shared helper. This lets the officer's screen show "what ran today, how long, and why", and gives the M5 cost panel its data. Next step after you OK it.

## Incremental crossover (T1.4 — plan)
O2 showed incremental is 2.75× slower at 2 quarters. Plan: load 2025 Q1–Q4 FAERS (public, about 4 × 60 MB zips), time full vs incremental at 2, 4, 6 quarters, and find where incremental starts to win. Then decide L2.

## Verdict
**Keep.** Answer for the boss: "the logs live in Resource Management and each dataset's History; a FAERS quarter costs about 1,340 compute-seconds end to end; the daily label pull is 89% of the steady cost and we can cut most of it by not writing when nothing changed."

## Persona check
- 🔧 Data Engineer: compute-s per build is an average over 30 days (it includes the early, heavier builds). Re-measure after L1 with a clean before/after (O4).
- 🏗️ Architect: at 500 drugs, FAERS cost stays flat (it always reads all of FAERS for the background), while DailyMed and signals grow with the drug count. L1 matters more at scale.
- 🧐 Evaluator: honest gaps: no dollar rate; 7 of 30 transforms have no measured cost yet (outputs below the 50-row usage list); indexing not in the ripple numbers.
