# Foundry compute ledger: what the public docs allow (v1)

🔎 Researcher · 2026-11-26 · Read-only scan of public Palantir docs (palantir.com/docs). No login, no sign-up, no downloads.
Design-thinking stage: **Define** (what can we measure automatically?).

Goal: one row per build/job (date, dataset, duration, compute-seconds) for our small Developer Tier project, built from documented features only.

Labels: **confirmed** = the doc says it · **likely** = my inference from the docs · **unknown** = not found.
PHI: none of these sources touch patient data. They hold platform metadata only (resource IDs, times, usage numbers).

---

## TL;DR

- Foundry publishes the **compute-seconds formula**: `max(vCPU, GiB RAM ÷ 7.5) × seconds`, summed over driver and each executor. So we can **estimate** compute-seconds per job from duration plus resource profile.
- The **Orchestration API v2** (Foundry's build/schedule API) returns per-job **start time, finish time, status and output datasets**, but **no compute number**.
- The only **exact** usage numbers are in Resource Management. The exportable **Granular Usage Data** dataset is per resource per date (likely daily), not per job, and needs the **Resource Management Administrator** role.
- Best fit: a small transform that calls the Orchestration API for job times, multiplies by the known profile (estimate), and reconciles once a day against the Granular Usage Data export (truth), if Developer Tier allows that export.

---

## 1. How Foundry defines compute-seconds

| Workload | Formula / rule | Status | Source |
|---|---|---|---|
| General definition | A compute-second is "a unit of work", not a measure of time. Billing uses **allocated** cores, not used cores. | confirmed | [Usage types](https://www.palantir.com/docs/foundry/resource-management/usage-types) |
| Spark batch (Code Repositories) | Driver: `max(num_vcpu, GiB_RAM/7.5) × num_seconds`. Executors: `num_executors × max(num_vcpu, GiB_RAM/7.5) × num_seconds`. Total = driver + executors. Dynamic allocation: compute each executor-count segment and add. | confirmed | [Code Repositories compute usage](https://www.palantir.com/docs/foundry/code-repositories/compute-usage) |
| GPU | `num_gpu × gpu_usage_rate × num_seconds` (vCPU rate = 1; e.g. T4 1.2, A100 1.3). | confirmed | same page |
| Lightweight (single-node Python: polars, pandas, DuckDB) | No separate formula found. Most likely the same `max(vCPU, GiB/7.5) × seconds` with one node and no executors. | likely | [Compute engines](https://www.palantir.com/docs/foundry/transforms-python/compute-engines/) (no formula there) |
| Ontology indexing (loading a dataset into the Ontology) | Same driver + executor formula. Shown in the Builds app and attached to the object type. Also covers "Ontology export" jobs (edits written back to datasets). | confirmed | [Ontology indexing compute](https://www.palantir.com/docs/foundry/ontologies/compute-usage) |
| AIP / LLM calls | Tokens are converted to compute-seconds at a per-model rate per 10,000 tokens, input and output priced separately. Usage goes to the resource that made the call. | confirmed | [AIP compute usage](https://www.palantir.com/docs/foundry/aip/aip-compute-usage) |
| Functions | 4 compute-seconds overhead per run, plus vCPU time. | confirmed (search summary of the page) | [Functions: optimize performance](https://www.palantir.com/docs/foundry/functions/optimize-performance/index.html) |

Worked example from the Ontology page: 10 s run, driver 1 vCPU / 6 GiB, two executors 1 vCPU / 4 GiB → 10 + 20 = **30 compute-seconds**.

## 2. Resource Management usage (exact numbers)

| Question | Answer | Status | Source |
|---|---|---|---|
| Can usage be exported? | Yes, to a **Foundry dataset**, via Control Panel → Internal dataset export → "Resource Management: Granular Usage Data". | confirmed | [Internal dataset export](https://www.palantir.com/docs/foundry/administration/internal-dataset-export) |
| Who can export it? | Only users with the **Resource Management Administrator** role. | confirmed | same page |
| Does it stay up to date? | Yes. Once exported it "remain[s] up to date" with new data. First data can take several minutes; contact Palantir if missing after 30 min. | confirmed | same page |
| Columns | `enrollment, invoiced_dimension, source, summary_resource_rid, granular_resource_rid, date, usage, usage_unit`. Names of resources are **left out** (only RIDs, i.e. Foundry resource IDs). | confirmed (2023 schema; may have changed) | [July 2023 announcement](https://www.palantir.com/docs/foundry/announcements/2023-07) |
| Time grain | A `date` column, and jobs count on the **UTC date they finish**. So per resource per day, **not per job**. | likely daily | [Usage types](https://www.palantir.com/docs/foundry/resource-management/usage-types) |
| Lag | Not documented. | unknown | — |
| Cost of the export | The export build is free; using the data later (pipelines, Contour, Ontology sync) is billed normally. | confirmed | [Internal dataset export](https://www.palantir.com/docs/foundry/administration/internal-dataset-export) |
| AIP token usage | Separate export: one row per model × metric × resource × **day**, with compute-seconds and currency. | confirmed | same page; [AIP compute usage](https://www.palantir.com/docs/foundry/aip/aip-compute-usage) |
| CSV download | No documented CSV download of usage views. | not found | — |
| Usage API (REST) | No public API for compute usage found. | not found | — |
| Available on Developer Tier? | Not mentioned. Developer Tier limits live on the "Your Plan" page in Control Panel (community posts). | unknown | [Community: Dev Tier billing](https://community.palantir.com/t/developer-tier-billing-and-usage/1074) |

UI views (manual, not automatable): Resource Management app ("Usage by resource", project usage with daily/weekly/monthly buckets), and each dataset's **Details → Resource usage metrics** timeline. Multi-output jobs split usage **evenly** across outputs (confirmed, [Code Repositories compute usage](https://www.palantir.com/docs/foundry/code-repositories/compute-usage)).

## 3. Orchestration API v2 (builds and jobs)

Endpoints listed in the docs: Get Build, Get Builds Batch (max 100), Create Build, Cancel Build, List Jobs Of Build, Get Job, Get Jobs Batch, and for schedules: List Runs Of Schedule, Get Schedule, Run Schedule, etc. **No "search builds" endpoint found.**

| Endpoint | Returns | Compute field? | Status | Source |
|---|---|---|---|---|
| `GET /api/v2/orchestration/builds/{buildRid}` | `rid, branchName, createdTime, createdBy, jobRids, status (RUNNING/SUCCEEDED/FAILED/CANCELED), finishedTime, scheduleRid`… | No | confirmed | [Get Build](https://www.palantir.com/docs/foundry/api/orchestration-v2-resources/builds/get-build) |
| `GET /api/v2/orchestration/builds/{buildRid}/jobs` | Paged jobs: `rid, buildRid, startedTime, latestAttemptStartTime, finishedTime, jobStatus` | No | confirmed | [List Jobs Of Build](https://www.palantir.com/docs/foundry/api/v2/orchestration-v2-resources/builds/list-jobs-of-build) |
| `Get Job` | Adds `outputs` (dataset and media-set outputs only). `jobStatus` enum adds WAITING, DID_NOT_RUN. **Preview** endpoint: needs `preview=true`, may change. | No | confirmed | [Get Job](https://www.palantir.com/docs/foundry/api/orchestration-v2-resources/jobs/get-job) |
| `GET /api/v2/orchestration/schedules/{scheduleRid}/runs` | Paged runs: `rid, scheduleRid, scheduleVersionRid, createdBy, createdTime`. Build RID not shown in the example. | No | confirmed (build link unknown) | [List Runs Of Schedule](https://www.palantir.com/docs/foundry/api/v2/orchestration-v2-resources/schedules/list-runs-of-schedule) |

- **OAuth scope:** `api:orchestration-read` for all of the above (confirmed).
- **Rate limit:** 4 requests/second, 25 concurrent (confirmed on Get Build).
- **From a Function:** yes. Python and TypeScript v2 Functions can use the platform SDK (`foundry-platform-sdk` / `@osdk/foundry`) and their client has `api:orchestration-read`. Preview endpoints need `preview=True`. ([Platform SDK in Functions](https://www.palantir.com/docs/foundry/functions/platform-sdk)) — confirmed.
- **From an OSDK / Developer Console app:** the scope exists for OAuth2 third-party apps, so likely yes if the app is granted `api:orchestration-read`. Not tested.
- **From a transform:** likely, by calling the REST API with an external-transform source or `ctx.auth_header`. No doc shows this exact pattern. — likely.
- **How to find build RIDs automatically:** not cleanly documented. Options: schedule runs (build link not confirmed), or the build RID returned by Create Build / Run Schedule if we trigger builds ourselves. — unknown.

## 4. Can a transform read its own job metadata at run time?

| Item | Answer | Status | Source |
|---|---|---|---|
| `TransformContext` (`ctx`) properties | `abort_job()`, `auth_header`, `environment` (conda packages), `fallback_branches`, `parameters`, `spark_session`. **No job RID, build RID, start time or resource profile.** | confirmed (absent) | [TransformContext](https://www.palantir.com/docs/foundry/api-reference/transforms-python-library/api-transformcontext) |
| Lightweight context | `abort_job()`, `auth_header`, `is_incremental`. | confirmed (search summary) | same family of pages |
| `ParamContext` | Has an optional `job_rid`, but it is a different class (parameters), not the main context. | confirmed exists; usable for us unknown | [ParamContext](https://www.palantir.com/docs/foundry/api-reference/transforms-python-library/api-paramcontext) |
| Workaround | Record `datetime.now()` at start and end inside the transform and write it to a log dataset. Gives wall-clock duration, not billed compute. | likely (our own code) | — |

## 5. Default resource profiles (to estimate from duration)

| Engine | Default | Est. compute-seconds per second of run | Status | Source |
|---|---|---|---|---|
| Lightweight (legacy `@lightweight`) | `cpu_cores=2`, memory 16 GB | `max(2, 16/7.5=2.13)` ≈ **2.13** | confirmed (decorator deprecated since 3.85.0; new `transform.using()` default not documented) | [lightweight API](https://www.palantir.com/docs/foundry/api-reference/transforms-python-library/api-lightweight) |
| Lightweight, set by us | `.with_resources(cpu_cores=…, memory_gb=…)` | `max(cores, GB/7.5)` | confirmed syntax | [Advanced compute](https://www.palantir.com/docs/foundry/transforms-python/advanced-compute/) |
| Spark, Code Repositories | ≈ SMALL profiles + 2 executors: driver 1 core / 3 GB, executor 2 cores / 6 GB (+1.5 GB overhead) | driver 1 + 2 × 2 = **≈ 5** | confirmed table; "approximated by SMALL" per doc | [Spark profiles reference](https://www.palantir.com/docs/foundry/optimizing-pipelines/spark-profiles-reference), [Spark concepts](https://www.palantir.com/docs/foundry/optimizing-pipelines/spark-concepts) |
| Spark, Pipeline Builder | "Small" = driver 1 core / 2 GB, executor 1 core / 3 GB, 1–2 dynamic executors; "Extra Small" = 1 core total | ≈ 2–3 (Small), ≈ 1 (XS) | confirmed, but conflicts with the table above | [Pipeline Builder build settings](https://www.palantir.com/docs/foundry/pipeline-builder/management-build-settings) |

Caution: the estimate assumes the allocation is held for the whole job. Dynamic executors and memory overhead can move the real number. Calibrate against Resource Management once.

## 6. Other documented features

| Feature | What it gives | Automatable? | Status | Source |
|---|---|---|---|---|
| Dataset Details → Resource usage metrics | Usage timeline per dataset | No (UI) | confirmed | [Code Repositories compute usage](https://www.palantir.com/docs/foundry/code-repositories/compute-usage) |
| Spark details (per job) | Job-level compute metrics | No (UI) | confirmed | same page |
| Data Lineage node colouring | "Compute" (engine type), "Spark usage" (executor CPU time over a period), "Time last built" | No (UI); good demo visual | confirmed | [Node coloring](https://www.palantir.com/docs/foundry/data-lineage/node-coloring), [Usage optimization](https://www.palantir.com/docs/foundry/optimizing-pipelines/usage-optimization) |
| Linter, Resource Savings mode | Rules flag waste (e.g. snapshot → incremental, over-frequent schedules) and **estimate** savings, normalised to 30 days; verified impact compares the week before vs after (≈ 7 days) | No API found | confirmed | [Linter rules](https://www.palantir.com/docs/foundry/linter/rules), [Impact tracking](https://www.palantir.com/docs/foundry/linter/impact-tracking) |
| Pipeline Builder "managed profiles" | Looks at the last 5 builds and scales resources down if under-used | n/a | confirmed | [Build settings](https://www.palantir.com/docs/foundry/pipeline-builder/management-build-settings) |
| Pipeline Builder pre-build compute estimate | — | — | not found | — |
| "Build history" or "job metrics" dataset | — | — | not found | — |

---

## Comparison: ways to build the ledger

| Option | Per job? | Exact? | Automatic? | Needs | Risk |
|---|---|---|---|---|---|
| A. Orchestration API job times × known profile | Yes | Estimate | Yes | `api:orchestration-read`; a way to find build RIDs | Build-RID discovery; Get Job is preview |
| B. Granular Usage Data export | No (per resource per day) | Yes (billed) | Yes, once exported | Resource Management Administrator; unknown on Dev Tier | May not be available to us |
| C. Self-timing inside each transform | Yes | Wall-clock only | Yes | Code change per transform | Misses queue/start-up time |
| D. Resource Management UI, copied by hand | Per resource | Yes | No | Manual time | Slow, error-prone |

## Recommendation (🔎 Researcher)

Build **A + B**: a daily ledger row per job from the Orchestration API (times, status, output dataset) with an **estimated** compute-seconds column (`max(cores, GB/7.5) × duration`), plus a daily **reconciliation** column from the Granular Usage Data export matched on dataset RID and date. Label the estimate "estimate" in every screen, so the claim stays "measured, not asserted". If B is not available on Developer Tier, keep A and do one manual calibration from the Resource Management UI.

## Open questions

1. Can a Developer Tier user hold the Resource Management Administrator role and see "Internal dataset export"? (Check Control Panel → Your Plan / Internal dataset export.)
2. Does a schedule run link to its build RID? The example response does not show it.
3. What is the default resource for the new `transform.using()` lightweight syntax?
4. What is the reporting lag of the Granular Usage Data export?
5. Does `granular_resource_rid` equal the output **dataset** RID for transform jobs? (Likely, since batch compute is "tracked per dataset".)
6. Can a transform call the Orchestration API with `ctx.auth_header`, or does it need an external-transform REST source?
