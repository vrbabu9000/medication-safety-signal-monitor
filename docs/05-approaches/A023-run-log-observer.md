# A023 — Run log: one observer, not a log per transform (T1.2)

| | |
|---|---|
| **Date** | 2026-11-10 |
| **Design-thinking stage** | Prototype → Test |
| **Area** | Monitoring |
| **Status** | Kept (built in Foundry 2026-11-10, D055) |
| **Replaces** | the T1.2 design in [A022](A022-compute-cost-observability.md) ("each transform writes its row through one shared helper") |

## What changed
| Before | Now | Why |
|---|---|---|
| Plan: every transform appends a row (rows in/out, seconds, model calls, tokens, cache hits) to one `monitor_run_log` through a shared helper | One **observer** transform, [monitoring_run_log.py](../../foundry/pipelines/monitoring/monitoring_run_log.py), reads 10 key datasets after a build and appends one row per dataset to `monitoring_run_log` | In Foundry a dataset has exactly **one** producing transform, so a shared append-log is impossible. One log per transform = ~30 more datasets, and T1.4 (O5) showed per-dataset fixed cost is what drives our build time |

## The idea in 3 lines
1. Each run, for each watched dataset: rows, rows since last run, a **content fingerprint** (order-free hash; pull/build timestamps left out), and **changed** = fingerprint differs from the last run.
2. Datasets that already report their own work add it: DailyMed pull log (reason, downloads, reused), AI extraction (model calls, tokens, cache hits), FAERS cases (quarters held).
3. Duration and compute-seconds are **not** in it: code cannot read them. They stay in Foundry (dataset History, Resource Management; A022).

## What it answers for the officer and the boss
"What ran, what changed, and why" in one table: e.g. *labels changed (+1 row) because DailyMed found 1 new label; signals same content; AI 0 model calls, 21/21 from cache.* It is the data source for the M5 cost/lineage panel.

## How we tested it
- Unit tests [test_run_log.py](../../tools/m2_cost/tests/test_run_log.py): 6/6 (order-free fingerprint, timestamps ignored, change detected, first / same / changed runs, AI and pull-log self-reports).
- Local, real data: 8 of 10 datasets (2 exist only in Foundry), two runs → all "same content", rows_delta 0; 792,346 FAERS cases fingerprinted in well under a second.
- Foundry: build 1 (first run), build 2 (no change in between) → see Result.

## Result
Foundry, dataset `monitoring_run_log` (10 Nov, build 1 at 06:53 UTC, build 2 at 06:55 UTC, nothing changed in between):

| | Build 1 | Build 2 |
|---|---|---|
| Rows written | 10 (one per dataset) | 10 more → **20** (history kept) |
| `changed` | all true ("first run") | **all false**, rows_delta 0 for all 10 |
| AI extraction | 21 sections, 0 model calls, 0 tokens | 0 model calls, **21/21 from cache** |
| DailyMed | — | last check 10 Nov 00:56 UTC: no change; 1,320 reused (2 empty labels re-tried by design, D047) |
| FAERS | 792,346 cases | "2 quarters (2026q1..2026q2)" |

It also showed a real gap: `clean_label_versions` = 1,321, so the new DailyMed label found on 9 Nov had not reached downstream. Closed in build 3 below.

**Build 3 — first real change (10 Nov, after sending the new DailyMed label downstream):**

| Dataset | Rows | Δ | Changed |
|---|---|---|---|
| clean_label_versions | 1,322 | +1 | ✅ |
| ontology_label_labels | 1,322 | +1 | ✅ |
| ontology_change_events | 2,915 | +17 | ✅ |
| signals, recalls, FAERS, AI extraction, openFDA, pull log | same | 0 | no (AI: 0 model calls) |

The 17 change events: **2 label events** (new tramadol hydrochloride label: "new" + "version effective") and **15 signal changes** from the D052 ranking (single-source cluster cautions, some signals no longer ranked), the ~15 expected since D052. Monitoring: all checks pass except the known DQ38 warning; label rows check "1321 → 1322".

## Verdict
**Keep.** Cheap (one transform, one small dataset), honest about what code can and cannot see, and it turns "trust me, nothing changed" into a row per dataset.

## Persona check
- 🔧 Data Engineer: one extra job per build round (~30 s fixed). Worth it for one dataset; not worth it ×30.
- 💊 Safety Officer: "what changed since yesterday" now has a pipeline-level answer, not just a signal-level one.
- 🧐 Evaluator: duration is still only in Foundry's UI; say so, don't imply the log has it. A polars upgrade can change hash values once (all rows "changed" one time).
