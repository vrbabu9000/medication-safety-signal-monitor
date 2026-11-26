# Optimization log (required deliverable)

Rule: **measured, not asserted.** Every entry has a baseline, a change and an after number. Failed attempts stay in.

## Candidate targets
| Target | Metric | Lever to try |
|---|---|---|
| FAERS ingest + dedup | Build time, compute-seconds | Incremental by quarter; partition by quarter; filter to formulary early |
| LLM extraction | Tokens, cost, time | Only new versions; send relevant sections only; batch; cache by hash |
| Signal stats | Build time | Pre-aggregate counts; recompute only affected drugs |

## Entries
| # | Date | Pipeline | Baseline | Change | After | Helped? | Notes |
|---|---|---|---|---|---|---|---|
| O1 | 2026-11-04 | AI label extraction (2 labels, 9 sections) | Run 1: 9 model calls, 41,704 prompt + 29,072 completion tokens, 143 s model time, job 2 m 43 s | Cache by content hash + prompt/model version (D005), via incremental previous output | Rebuild after an upstream refresh with unchanged text: **0 model calls, 0 tokens**, 9/9 from cache, same 403 rows | Yes | Measured in Foundry (`from_cache`, `called_at` unchanged). Job wall time not yet compared like-for-like |
| O2 | 2026-11-05 | FAERS clean (2 quarters, 13 drugs) | Full rebuild `clean_faers.py`: reads both quarters (819,683 DEMO rows + DRUG/REAC), **32 s** build | Incremental by quarter ([A015](../05-approaches/A015-incremental-faers.md)): read only the new quarter, merge into a kept state, then rebuild outputs from the state | Adding Q2: reads 1 quarter (422,459 DEMO rows, 52%) + state; **88 s** (state 1 m 2 s + outputs 26 s). Outputs identical (EXCEPT ALL both ways = 0 rows) | **No** (2.75× slower) | Fixed cost of reading/writing 3 state datasets + the quarter log and a second build outweighs one quarter's parsing at N = 2. Re-measure at 4+ quarters; try one build for state + outputs |
| O3 | 2026-11-05 | DailyMed raw pull (13 drugs, 1,321 labels) | Full pull every build: ~30 index pages + **1,321 XML downloads**, **3 m 23 s** (step 9 build, same scope) | Reuse XML already held for the same setid + version: read the previous output (`@incremental`, `dataframe("previous")`), download only new or non-XML replies, replace both outputs | **2 XML downloads** (the 2 DQ42 "None" replies, re-tried by design), 1,319 reused; **1 m 23 s** (−59%). Same 1,321 rows, all 200 | **Yes** | Also cuts the HTTP 429 risk (fewer calls). Freshness unchanged: the index is still pulled every build, so a new label version is still fetched the same day. Baseline from an earlier build, not back-to-back |
| O3a | 2026-11-05 | FAERS clean (full rebuild) | Parse every column of DEMO/DRUG/REAC, then keep 4–13 | Parse only the needed columns (`read_csv(columns=…)`) | DRUG file parse 0.17–0.27 s → 0.07–0.09 s locally, outputs identical (sorted hashes); whole local run 12.3–13.0 s → 12.2 s | **No** (not worth it) | Parsing is not the bottleneck; reverted so Foundry and local stay identical |
| O4 | 2026-11-09 | Raw DailyMed pull, no-change day ([A022](../05-approaches/A022-compute-cost-observability.md), D053) | Every pull writes a new snapshot → 10 downstream transforms rerun: ≈ 1,275 compute-s; job 1 m 25 s | Compare with the last pull; abort both outputs when nothing changed; log the run | Forced rebuild with no change: index + XML **Aborted**, job **59 s**, **0** downstream reruns (≈ 925 compute-s avoided per no-change day) | **Yes** | Measured in Foundry History + pull log. Monthly estimate DailyMed 38,250 → ≈ 19,750 (−48%). Compute-s of the 59 s job not yet visible in Resource Management (usage lags) |
| O5 | 2026-11-10 | FAERS clean, full vs incremental at 2–6 quarters (T1.4, [A022](../05-approaches/A022-compute-cost-observability.md)) | Full rebuild, local data work (parquet, median of 2): 2q **1.94 s** · 4q 3.80 s · 6q **5.74 s** (2,181,462 cases at 6q) | Incremental: add the newest quarter to the saved state + rebuild outputs (2 builds in Foundry) | Local data work: 2q **1.44 s** · 4q 2.26 s · 6q **3.35 s** (−26% → −42%). Outputs identical at 6q (3 tables, sorted row-for-row). But Foundry O2 calibration on the same 2 quarters: full **32 s** for 1.37 s of data work, incremental **88 s** for 1.17 s → **96–99% of Foundry build time is fixed cost** (start-up, dataset reads/writes), not data | **No** (in Foundry, at pilot size) | Incremental wins the data work from 2 quarters, but saves ~0.4 s per extra quarter against ~56 s of extra fixed cost (2nd build + 4 state datasets). Extrapolated, the 2-build design would not pay back even at full FAERS history (~85 quarters). Fix is the design, not the idea: one build, one state table (parked). Script [faers_crossover.py](../../tools/m2_cost/faers_crossover.py), chart [43](../diagrams/png/43-faers-crossover-v1.png) |
| O7 | 2026-11-18 | Ontology backing datasets, no-change rebuild of `ontology_objects.py` (5 jobs, 9 datasets; D057 R1, [A026](../05-approaches/A026-ontology-write-on-change.md)) | Every rebuild wrote 9 new dataset versions → 9 index lines re-indexed (≈ 390 compute-s of indexing per build day, 30-day average); jobs 31–38 s (10 Nov) | Each transform compares its outputs with their last versions (order-free hash); all same → `ctx.abort_job()` | Forced rebuild, no input change: **5/5 jobs Aborted, 0 new versions** (History, all 9 datasets keep 10 Nov); jobs **10–19 s** (−50% to −74%) | **Yes** (same-day part) | Indexing saving to confirm next day in Resource Management (usage lags). First try used per-output `abort()`: lightweight outputs don't have it (build failed safely, nothing written) → job-level abort. Per transform, if any output changed, all its outputs are written |
| O1b | 2026-11-06 | AI label extraction widened (D041 v2: 5 labels, 21 sections) | Without a cache, every build would send all 21 sections to the model (21 calls) | Same cache (D005) | Widening build: **12 model calls** (only the new sections; 44,869 + 26,226 tokens), 9 sections reused. Forced rebuild with unchanged text: **0 model calls, 21/21 from cache** | Yes | Measured in Foundry SQL (`from_cache`, `called_at`). Confirms O1 at 2.3× the size |

## Foundry compute view (added 2026-11-09, [A022](../05-approaches/A022-compute-cost-observability.md))
Source: Resource Management → Analysis, project filter, last 30 days (4–9 Nov build days). Unit: Foundry compute-seconds (no dollar rate on Developer Tier).

| Item | Compute-s |
|---|---|
| Project total | 18,430 |
| Transforms · Ontology indexing · LLM (Claude 5.5 Sonnet) · ontology queries (screen) · Contour | 7,700 · 3,030 · 2,310 · 3,400 · 1,840 |
| Per change, end to end (measured parts): FAERS quarter · DailyMed · recalls | ≈ 1,340 · ≈ 1,275 · ≈ 480 |
| Monthly estimate at the planned schedule | ≈ 43,000 (89% = daily DailyMed cascade) |

### Candidate levers (to measure; not yet built)
| # | Lever | Expected | Measure as |
|---|---|---|---|
| O4 | Write raw DailyMed only when its index changed (L1) | ✅ built, see O4 above (−48% on the item, not −66%) | Re-read Resource Management after a week of daily runs |
| O5 | Retire the unused FAERS path (L2), or keep only incremental once it wins (T1.4) | ≈ −446 compute-s per 30 days | Resource Management, 30 days |
| O6 | Delete `raw_openfda_enforcement_access_test` (L3) | −235 compute-s spent so far | Gone from the build graph |

## Levers looked at and deliberately not used
| Lever | Decision | Evidence | Revisit when |
|---|---|---|---|
| Partitioning (e.g. FAERS by quarter) | Not used in the pilot: datasets are written unpartitioned (**D048, proposed**) | Largest table 2,554,017 rows (`clean_faers_case_reactions`); slowest clean build 32 s; O3a showed faster parsing does not move the build, so reading rows is not the bottleneck. How much of the 32 s is Spark/container start-up was **not measured** | FAERS holds 8+ quarters, or any build passes 5 minutes |

