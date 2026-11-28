# A035 — Per-load compute ledger, filled automatically ("receipts")

| | |
|---|---|
| **Date** | 2026-11-26 |
| **Design-thinking stage** | Define → Ideate |
| **Area** | Monitoring / Cost |
| **Status** | **Kept (built)**: S1–S3 done 2026-11-26: live ledger of every load since 4 Nov; S4 accuracy test with C7 (28 Nov), S5 Sources screen with the UI build |
| **Replaces** | the one-off hand copy from Resource Management in [A022](A022-compute-cost-observability.md) (9 Nov) |

📊 **Diagram:** [50-compute-ledger-v2.png](../diagrams/png/50-compute-ledger-v2.png) · [PDF](../diagrams/pdf/50-compute-ledger-v2.pdf) (v1, export idea: [PNG](../diagrams/png/50-compute-ledger-v1.png))
Research: [foundry-compute-ledger-sources-v1.md](../12-research/foundry-compute-ledger-sources-v1.md) (public Palantir docs only)

## What changed
| Before | Now | Why |
|---|---|---|
| Compute read by hand once (9 Nov, 30-day window). "Per load" = 30-day total ÷ jobs, an average | Ledger: one row per load from 4 Nov to today, filled automatically from Foundry's own load receipts | You (26 Nov): "compute is not visible in the pipeline … how much on each load, earlier loads too … automate it" |
| First idea (v1, same day): Resource Management "Granular Usage Data" export to a dataset | **Dropped**: Control Panel shows "Internal dataset export" tagged **ENTERPRISE** (locked on Developer Tier). Checked read-only on 26 Nov | You can't turn it on in our tier |

## The idea in 4 lines
1. **Every load leaves a receipt.** Each build writes a **dataset transaction**, and Foundry keeps it forever: created time, closed time, status (committed or aborted). The public Datasets API v2 lists them ("List Transactions Of Dataset", scope `api:datasets-read`; a preview endpoint). So we can see **every load since 4 Nov**, with no 30-day limit.
2. **Turn time into compute-seconds with a calibration, not a guess.** Foundry's published rule is compute-seconds = `max(vCPU, GB ÷ 7.5) × seconds`. We already have the **exact** 30-day compute per dataset from 9 Nov. For each dataset, factor = exact compute ÷ summed receipt seconds over the same days. After that, each new receipt × its factor = its compute-seconds. The factor absorbs queue and start-up time.
3. **Add the "why".** Join with our run log (what changed) and lineage chain (which source feeds which dataset). Each row then gets a **cause** ("1 new label on 9 Nov"), a **waste flag** (spent on a run where nothing changed) and the **savings** from L1 and R1 (aborted or skipped loads).
4. **It runs where you already sign in.** The Morning Run app adds `api:datasets-read` and reads the receipts live with your own sign-in. No token is handled by us, and there's no new pipeline job. The Sources screen shows the ledger and a monthly forecast from the last 30 rows.

## Ledger row (proposed)
| Column | From | Example |
|---|---|---|
| `load_time` | transaction closed time | 2026-11-09 19:56 |
| `dataset`, `stage` | our dataset list (paths → RIDs, made once) | raw_dailymed_spl_xml, raw |
| `source` | lineage chain ([lineage_cost.py](../../tools/m2_cost/lineage_cost.py)) | DailyMed labels |
| `seconds` | closed − created | 41 |
| `compute_s` | seconds × factor (dataset) | ≈ 120 |
| `status` | transaction status | committed / aborted |
| `changed`, `cause` | run log + lineage | false, "no change: pull only" |
| `basis` | "calibrated estimate" + factor date | cal. 9 Nov |

## How we keep it honest (measured, not asserted)
- Calibration check: Σ ledger compute for 10 Oct–9 Nov must equal the 9 Nov exact totals (by design). A second hand read of Resource Management on 28 Nov (C7) is the **test**: ledger vs exact for 10–28 Nov, per dataset. Pass = within ±15%.
- Every screen labels these numbers as "estimate, calibrated against Resource Management on <date>".
- Re-calibrate monthly with a 10-minute hand read. That hand read is the only manual step left.

## Steps and time
| # | Step | Who | Hours |
|---|---|---|---|
| S1 | Spike: add `api:datasets-read` to the Developer Console app (a config change: plan first, your "Save it"); list transactions for 3 datasets; check times, statuses, aborted runs, history back to 4 Nov | Claude + you | 1 |
| S2 | Dataset list: path → RID for our ~40 datasets (read-only, from Foundry) | Claude | 0.5 |
| S3 | Ledger code in the app's data layer (`src/cost/ledger.ts`) + unit tests: calibration, cause join, waste, monthly forecast | Claude | 2.5 |
| S4 | Test against the 28 Nov hand read (C7) | Claude | 0.5 |
| S5 | Sources screen: ledger table + forecast | Claude | 1 |

Total ≈ 5.5 h. Running cost: a few API calls when the Sources screen opens, about 40 datasets × 1 page each. No new build job.

## Unknowns (S1 answers them)
- Does a Developer Console app on Developer Tier get the `api:datasets-read` scope? (The docs say third-party OAuth2 apps can; not yet tested on our tier.)
- Do L1/R1 runs that abort leave an **aborted transaction**, or none at all? If none, the run log's `run_at` gives those rows instead.
- Is transaction time close enough to job time? The calibration factor covers the average. Single loads may be off: show "≈".
- Jobs with several outputs (e.g. DailyMed index + XML) write one transaction per output. Usage is split evenly (documented), so we share the job's seconds across them.
- The endpoint is preview and "may change". Fallback: the Orchestration API (job times), but it needs build IDs we can't search for.

## S1 spike result (2026-11-26) — it works on Developer Tier
Set-up: Developer Console → Platform SDK: project access + **Datasets read** + **Orchestration read** (your "Save it"); app scopes `api:use-datasets-read`, `api:use-orchestration-read`; page `/ledger-spike` ([LedgerSpike.tsx](../../apps/morning-run/src/components/LedgerSpike.tsx)); raw output [ledger_spike_2026-11-26.json](../../tools/m2_cost/ledger_spike_2026-11-26.json).

**Better than planned: jobs, not only transactions.** `Datasets.jobs` lists every job that wrote a dataset; `Orchestration.Jobs.getBatch` gives each job's start, finish, status, build and outputs. That removes the "no search builds" gap.

| Dataset | Jobs found | Transactions | Every load since | Job seconds |
|---|---|---|---|---|
| raw_dailymed_spl_xml | 5 | 4 committed | 4 Nov | 117, 202, 82, 88, **62** |
| raw_openfda_enforcement | 3 | 3 committed | 4 Nov | 81, 54, 58 |
| clean_faers_cases_current | 3 | 3 committed | 4 Nov | 31, 32, 32 |

**Answers to the unknowns**
- Scope allowed on Developer Tier: **yes**.
- History: **all the way back to the first load (4 Nov)**, no 30-day limit. The 4 Dec deadline is gone.
- Aborted runs: the L1 no-change run (10 Nov 00:56 UTC, 62 s) shows as a **job with no transaction**. So jobs, not transactions, are the receipts; job-without-transaction = "ran, wrote nothing".
- Job time ≈ transaction time + 1–2 s.

**First calibration (exact 30-day compute from 9 Nov ÷ job seconds in the same window)**

| Dataset (job) | Exact compute-s | Job seconds | compute-s per second | Foundry's published rule |
|---|---|---|---|---|
| DailyMed pull (2 outputs) | 1,051 | 401 | **2.6** | lightweight 2 cores/16 GB → 2.13 |
| openFDA recalls | 439 | 193 | **2.3** | lightweight → 2.13 |
| FAERS cases (3 outputs, Spark) | 508 (3 × 169) | 95 | **5.3** | Spark small → ≈ 5 |

The measured rates sit within 10–25% of Foundry's published formula. So "job seconds × rate per engine" is a sound ledger, and the per-dataset factor tightens it.

**A surprise: nothing loads by itself.** The pilot has **no schedules**: builds start by hand (D054 log, 10 Nov). The last DailyMed job was 10 Nov and the last recall job was 5 Nov. So:
- A022's monthly model (≈ 43K → 24.5K compute-s) is the cost **at the planned schedule**, not what we spent. The ledger will show the real spend: a few loads, all by hand.
- The designs' "All 4 sources checked today" is not true today. It becomes true only once schedules exist. Fix in design round 3 (show the real last-check date) or turn on schedules (a cost decision, yours).

## S2–S3 result (2026-11-26) — the full ledger, live
Code: registry [ledger_registry.py](../../tools/m2_cost/ledger_registry.py) → `apps/morning-run/src/cost/registry.json` (51 datasets, RIDs read from the project folders, lineage from our code, exact 9 Nov compute) · rules [ledger.ts](../../apps/morning-run/src/cost/ledger.ts) + 7 tests · loader [data.ts](../../apps/morning-run/src/cost/data.ts) · page `/ledger` ([Ledger.tsx](../../apps/morning-run/src/components/Ledger.tsx)) · snapshot [ledger_2026-11-26.json](../../tools/m2_cost/ledger_2026-11-26.json) · chart [51](../diagrams/png/51-compute-ledger-by-day-v1.png) ([PDF](../diagrams/pdf/51-compute-ledger-by-day-v1.pdf)).

How it works: for all 51 datasets, read jobs + transactions (103 read calls, 10 s, 0 errors); one row per job (a job that wrote 3 datasets counts once); rate per transform = exact 30-day compute ÷ job seconds before 10 Nov (22 transforms calibrated, 0.7–5.4 compute-s per second); the other 9 use the median rate (2.05). "Wrote nothing" = the job's own output transaction is not committed. Cause = the public source pulled in the same build, else "rebuild by hand".

| Since 4 Nov | Value |
|---|---|
| Loads (jobs) | **121** (113 succeeded, 8 failed) |
| Compute | **≈ 14,100 compute-seconds** (calibrated estimate) |
| Load days | 4 Nov ≈ 5,450 · 5 Nov ≈ 4,670 · 6 Nov ≈ 1,800 · 10 Nov ≈ 1,910 · 18 Nov ≈ 270. **Nothing since 18 Nov** (no schedules) |
| By cause | Rebuilds by hand 105 loads ≈ 9,990 · new pulls: labels ≈ 1,440 · products ≈ 920 · FAERS ≈ 800 · recalls ≈ 440 · RxNorm ≈ 330 |
| Wrote nothing | 13 loads ≈ 445: the R1 no-change runs on 18 Nov (10 jobs, 17–24 s each) and 3 early runs |

**Checks**
- By design, the calibrated part of the window equals Resource Management's per-dataset numbers (≈ 11,070). That number is higher than A022's "transforms 7,700" line. Likely reason (not yet proven): the per-dataset figures also include ontology indexing (3,030), and 7,700 + 3,030 ≈ 10,730 is within 3%. C7 on 28 Nov checks this with a fresh read.
- 18 Nov matches O7: 10 R1 jobs, all "wrote nothing", 17–24 s each.

**Limits (say them)**
- An estimate, not a bill. Rates come from one 30-day read; 9 transforms use the median rate.
- The ledger covers pipeline builds only. Ontology indexing after each build, screen queries, Contour and LLM tokens are not jobs here (in A022 they were about 40% of the project total).
- 8 failed jobs are counted, because they also used compute.

## S4 result: accuracy test (28 Nov, C7 read) — FAIL, cause found
Fresh read of Resource Management → Analysis, read only, 28 Nov. Window **10–27 Nov** (Foundry shows "UTC"), Source = **Transforms**, grouped by resource. Data: [rm_transforms_2026-11-10_27.csv](../../tools/m2_cost/out/rm_transforms_2026-11-10_27.csv) · comparison [c7_compare_2026-11-28.json](../../tools/m2_cost/out/c7_compare_2026-11-28.json).

| Check | Foundry (exact) | Ledger | Result |
|---|---|---|---|
| Transforms total, 10–27 Nov | **1,703** compute-s | 2,181 | Ledger **+28%** → fail (rule ±15%) |
| Datasets within ±15% | 27 datasets | 5 of 27 | **Fail** |
| Worst | AI reader 37.5 | 127 | +239% (rate 5.3 from one heavy run) |
| Foundry per job-second | **1.3–2.1** (median ≈ 1.5) on every dataset | rates 0.7–5.4 | Old rates do not carry over |

**Why it failed (measured):**
1. The 9 Nov numbers used for calibration were per dataset with **all sources**, not Transforms only. A dataset row also carries other compute: `ontology_signal_signals` = 147 all sources vs 49 Transforms; the gap (98.6) equals the project's **Data health** line exactly. This answers the open check above: the per-dataset figures include more than transforms.
2. So the calibration window gives **2.74** compute-s per job-second, while Foundry charged **1.53** in this window. Out of sample, that flat 2.74 is +79%.
3. Per-dataset rates absorbed one-off heavy runs (AI reader 5.3, monitoring 2.7).

**Fix (D070, proposed):** calibrate on **Transforms only**, one rate for all jobs (≈ 1.5 compute-s per job-second, from this read). Fitted here it gives 1,698 vs 1,703 and 21 of 27 datasets within ±15%, but that is **in sample**: it needs one more read (next loads) to count as a pass. Past ledger totals (≈ 14,100) will drop by about 40% after recalibration; say so on the Cost screen.

**Not in the ledger, same window (all sources 4.95K):** transforms 1,703 (34%) · ontology indexing 1,411 · object queries 1,441 (aggregation 791 + base 650) · Actions 279 · data health 99 · SQL 20. Biggest single resource: **MSSM Morning Run** app 1.43K (screen queries while building C4–C6).

## Recalibration (D070, 28 Nov) — done
| | Before (first calibration) | Now (D070) |
|---|---|---|
| Rate | 22 per-pipeline rates (0.7–5.4) + median 2.05 | **1.53** for every job = 1,703 ÷ 1,110 job-s (Transforms only, 10–27 Nov) |
| Since 4 Nov | ≈ 14,095 | **≈ 8,343** (−41%) |
| Costliest load | 4 Nov 21:41 AI reader rebuild ≈ 1,203 | **4 Nov 12:06 FAERS pull ≈ 401** (longest job, 262 s) |
| AI reader, 9 runs | ≈ 4,096 (29%) | **≈ 1,182 (14%)**; with model tokens ≈ 3,492 |
| Fit, 10–27 Nov | +28%, 5/27 within ±15% | 1,698 vs 1,703, 21/27 (in sample) |

What changed: `FLAT_RATE` + mode in [ledger.ts](../../apps/morning-run/src/cost/ledger.ts) (history mode `perTransform` kept; 7 tests pass), page text in Ledger.tsx, [recalibrate_snapshot.py](../../tools/m2_cost/recalibrate_snapshot.py) → `ledger_2026-11-28.json` (26 Nov file kept), loads.js + ai_reader.js regenerated, design E Cost screen: new **All project compute** card (exact, 10–27 Nov; hidden in past views), Help text + shots (new `cost-loads` shot).

Limits: the rate is fitted on one 18-day window, so it is not yet a pass. **Out-of-sample test:** the next Foundry read after new loads must be within ±15% (BACKLOG T1.8). One rate hides real differences (a bigger executor would cost more per second); none seen across 27 datasets. The monthly model on the Savings card (≈ 43,000 → 24,500) came from the 9 Nov all-source read and is not yet redone (T1.8).

## Verdict
Kept. The ledger answers "how much did each load cost, earlier loads too" from Foundry's own receipts, automatically. S4 ran on 28 Nov and **failed** (+28%); recalibrated the same day (D070): one Transforms-only rate, ≈ 8,343 since 4 Nov. Next: out-of-sample check on the next read (T1.8), then S5.

## Persona check
- 🔧 Data Engineer: no new Foundry job, history back to day 1, and calibration ties it to Foundry's own numbers. Weak spot: preview endpoint.
- 🏗️ Architect: at scale, move the same code into a scheduled Function that writes a ledger dataset. Same logic, same calibration.
- 🛡️ Compliance: platform metadata only (dataset IDs, times, statuses). No PHI. Uses the user's own sign-in. Claude never handles a token.
- 🧐 Evaluator: say "calibrated estimate" every time. The 28 Nov check is the evidence a reviewer will ask for.
