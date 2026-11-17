# A022 — Compute cost: where the logs are, what one change costs, what to cut (M2 Cost)

| | |
|---|---|
| **Date** | 2026-11-09 |
| **Design-thinking stage** | Test (Demo 1) → Define → Prototype |
| **Area** | Pipelines / Monitoring |
| **Status** | Kept (measured); **L1 built in Foundry 2026-11-09** (D053); T1.4 crossover measured 2026-11-10 (O5) → L2 = D054 accepted and applied |
| **Replaces** | none (extends the [optimization log](../08-optimization-log/optimization-log.md)) |

📊 **Diagram:** [42-ripple-cost-v2.png](../diagrams/png/42-ripple-cost-v2.png) · [PDF](../diagrams/pdf/42-ripple-cost-v2.pdf) (v1 kept: [PNG](../diagrams/png/42-ripple-cost-v1.png))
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
| L1 | **Write raw DailyMed only when the label index changed** (no new transaction → nothing downstream reruns) | 30 cascades / month | The pull itself still runs daily (≈ 350); the 10 transforms after it run only on change days (≈ 10/month): 30 × 350 + 10 × 925 ≈ **19,750** vs 38,250, **≈ −48% on the biggest item** (my first estimate of −66% wrongly skipped the daily pull too) | ✅ **Built 9 Nov** (O4) |
| L2 | **Retire one of the two FAERS paths.** The incremental path (A015) runs next to the full rebuild, and nothing downstream reads it except a monitoring check | ≈ 446 compute-s (30 days) for outputs nobody uses | 0, or swap: keep incremental only once it wins (T1.4) | ✅ **D054 accepted, applied 10 Nov** (T1.4 below): stop building the incremental path; full rebuild stays |
| L3 | Delete `raw_openfda_enforcement_access_test` (step-1 test) | 235 compute-s used, still in the build graph | 0 | Quick |
| L4 | Index only the object types the screen uses (AE Stat is not on the screen) | MSSM AE Stat 418 compute-s indexing | ≈ 0 | M4 ontology review |
| L5 | AI cache (O1, already done) | 21 model calls per build | 0 on unchanged labels | ✅ kept |

## L1 as built (2026-11-09)
| Item | Result |
|---|---|
| Code | [raw_dailymed_spl.py](../../foundry/pipelines/raw/raw_dailymed_spl.py): `change_reason()` compares this pull with the last one; no change → `index_out.abort()` + `xml_out.abort()`; new output `raw_dailymed_pull_log` (1 row per run). Unit test 6/6: [test_dailymed_change_reason.py](../../tools/m2_cost/tests/test_dailymed_change_reason.py) |
| Monitoring | `dailymed.freshness` now reads the pull log ("days since DailyMed was checked"), so skipped writes never look stale. History kept (84 rows back to 5 Nov) |
| Build 1 (7:51 pm) | Real change found: **1 new label** (1,321 → 1,322), 3 downloads, 1,319 reused → written. Not yet propagated downstream |
| Build 2 (forced, 7:56 pm) | `no change` → index and XML **Aborted**, job 1 min 25 s → **59 s**, 0 downstream reruns. Pull log has both rows |
| Monthly effect | DailyMed item 38,250 → ≈ 19,750 compute-s; whole pilot ≈ 43,000 → ≈ **24,500** (−43%), an estimate at the planned schedule |

## Run log (T1.2) — built 2026-11-10 as an observer, see [A023](A023-run-log-observer.md) (D055). Original design kept below

### Original design (superseded)
Foundry's logs answer "how much", not "why". One small dataset `monitoring_run_log`, one row per transform per build: `transform, built_at, rows_in, rows_out, seconds, model_calls, tokens, cache_hits, changed (true/false)`. Each transform writes its row through one shared helper. This lets the officer's screen show "what ran today, how long, and why", and gives the M5 cost panel its data. Next step after you OK it.

## Incremental crossover (T1.4 — measured 2026-11-10)
📊 **Chart:** [43-faers-crossover-v1.png](../diagrams/png/43-faers-crossover-v1.png) · [PDF](../diagrams/pdf/43-faers-crossover-v1.pdf) · script [faers_crossover.py](../../tools/m2_cost/faers_crossover.py) · output `tools/m2_cost/out/faers_crossover.json`

**Set-up.** 6 public FAERS quarters (2025q1–2026q2, 1.8 GB of text). The real transform functions run locally; outputs and state saved as parquet (as Foundry does). Median of 2 runs. Local seconds = the data work only.

| Quarters held | Full rebuild (1 build) | Incremental: add 1 quarter + outputs (2 builds) | Incremental vs full |
|---|---|---|---|
| 2 | 1.94 s | 1.14 + 0.30 = **1.44 s** | −26% |
| 3 | 2.72 s | 1.55 + 0.44 = 1.99 s | −27% |
| 4 | 3.80 s | 1.68 + 0.58 = **2.26 s** | −41% |
| 5 | 4.79 s | 2.01 + 0.74 = 2.75 s | −43% |
| 6 | 5.74 s | 2.32 + 1.03 = **3.35 s** | −42% |

Correctness at 6 quarters: all 3 outputs identical, row for row (2,181,462 cases · 6,907,568 reactions · 889,056 drug-reaction rows).

**The surprise: data work is not where Foundry's time goes.** Same 2 quarters as O2 (2026q1 + q2):

| Path | Local data work | Foundry build time (O2) | Fixed cost (Foundry − local) |
|---|---|---|---|
| Full rebuild | 1.37 s | 32 s | ≈ 31 s (96%) |
| Incremental (state + outputs) | 1.17 s | 62 + 26 = 88 s | ≈ 87 s (99%) |

So the incremental path *does* do less work, from 2 quarters on. But it pays ~56 s more fixed cost (a second build, plus reading back and writing 4 state datasets), and it saves only ~0.4 s of data work per extra quarter. Extrapolating the lines (an estimate, not measured), that gap does not close even at the full FAERS history (~85 quarters since 2004).

**What this means.**
1. At pilot size, FAERS cost is set by **how many builds and datasets**, not how many rows. Fewer builds is the lever, not fewer rows read.
2. The idea of incremental is right; **our 2-build design** is what loses. A single build that holds one state table would remove most of the extra fixed cost (parked for scale, `docs/09-roadmap/`).
3. **L2 → D054 (accepted and applied 10 Nov; monitoring now checks the production path):** keep the full rebuild as the production FAERS path; stop building the incremental path (code, datasets and A015 proof stay). Re-open when FAERS history reaches 20 quarters or the full build exceeds 5 minutes (same trigger as D048).

Caveats: local CPU ≠ Foundry container; Foundry times are one build each (O2); 2 repeats locally (runs agreed within 0.4 s).

## Teach-back (2 minutes, T1.L)
1. **Where the logs are.** "Foundry keeps two: Resource Management shows compute-seconds per dataset, object type and app; each dataset's History shows every build and how long it took. Our own run log adds *what changed and why*, one row per key dataset per build."
2. **What one change costs.** "It ripples. A new FAERS quarter reruns 10 transforms, about 1,340 compute-seconds. A DailyMed change about 1,275. Recalls about 480. No dollars: Developer Tier shows compute-seconds, and the rate is in each contract."
3. **Where the money went, and the fix (L1).** "89% of the planned monthly cost was the daily label pull rerunning everything even when nothing changed. Now the pull compares with yesterday and writes nothing when nothing changed: 59 s instead of 85 s, zero reruns. About 43K → 24.5K compute-seconds a month."
4. **Incremental (L2).** "Incremental FAERS does 26–42% less data work, and it's identical. But in Foundry 96–99% of a small build is fixed start-up and dataset I/O, and our incremental design pays that twice. So we keep the full rebuild and park incremental until 20 quarters or a 5-minute build."
5. **The lesson.** "At pilot size, cost is set by how many builds and datasets run, not how many rows. That's why the run log is one observer, not 30 logs."

**Hard questions to expect:** Why not dollars? · Why keep incremental code you don't run? · How do you know nothing changed on a no-change day? (pull log + run log fingerprints) · What happens at 500 drugs? (DailyMed and signals grow; FAERS stays flat because it always reads all of FAERS for the background)

## Verdict
**Keep.** Answer for the boss: "the logs live in Resource Management and each dataset's History; a FAERS quarter costs about 1,340 compute-seconds end to end; the daily label pull is 89% of the steady cost and we can cut most of it by not writing when nothing changed."

## Persona check
- 🔧 Data Engineer: compute-s per build is an average over 30 days (it includes the early, heavier builds). Re-measure after L1 with a clean before/after (O4).
- 🏗️ Architect: at 500 drugs, FAERS cost stays flat (it always reads all of FAERS for the background), while DailyMed and signals grow with the drug count. L1 matters more at scale.
- 🧐 Evaluator: honest gaps: no dollar rate; 7 of 30 transforms have no measured cost yet (outputs below the 50-row usage list); indexing not in the ripple numbers.
