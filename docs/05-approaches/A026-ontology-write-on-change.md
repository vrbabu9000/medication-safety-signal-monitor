# A026 — Ontology cost refactors: write on change, drop AE Stat objects, fix recall decisions (M4 · T2.3)

| | |
|---|---|
| **Date** | 2026-11-18 |
| **Design-thinking stage** | Ideate → Prototype |
| **Area** | Ontology |
| **Status** | **R1 built in Foundry and measured same-day (2026-11-18)**; next-day indexing check pending · R2, R3 not built |
| **Replaces** | none (extends L1 / D053 from the raw layer to the Ontology layer; L4 in [A022](A022-compute-cost-observability.md)) |

## What changed
| Before | Now | Why |
|---|---|---|
| Every ontology rebuild writes a new version of every backing dataset, so all 14 index lines re-index | Proposed: a backing dataset is written only when its content changed (fingerprint, as in the run log D055); AE Stat leaves the Ontology; recall decisions get their own link | Measured in the [walk-through](../04-architecture/ontology-walkthrough-v1.md): Ontology indexing 3.91K + queries 4.95K = about the same as all pipelines (9.14K); indexing follows build count, not size |

## The idea in 3 lines
1. **R1 · Write on change:** each ontology transform compares its new output with the last one (order-free fingerprint, the D055 code). Same content → abort the output → no new version → no re-index.
2. **R2 · Drop the AE Stat object type:** keep `ontology_ae_stats` as a dataset (the ledger and the "show me the rows" link can read it). Add `c`, `d` (or `n_reaction_cases`, `n_total_cases`) to Signal so "why this number" needs no search-around.
3. **R3 · Recall decisions:** the same Action, but the link moves from one foreign key to two (`signal_key`, `recall_number`), each filled by subject type. This needs a new Action version, and it fixes a link that would otherwise point at nothing.

## Expected effect (estimates until measured)
| Refactor | Basis (30 days) | Expected saving | How we measure |
|---|---|---|---|
| R1 | 10 Nov: only labels changed, yet about 850 compute-s of indexing. Unchanged on such a day: Drug, Product, Recall, links, AE Stat, Triage, often Signal | About 9 of 14 lines skip → **≈ 50–60% of indexing per label-change day** (≈ 450 per day; at about 10 label days a month ≈ 4.5K a month) | (a) Same-day: a no-change rebuild of `ontology_objects` shows **Aborted** outputs in History. (b) Next day: Resource Management indexing for those types = 0 on that day |
| R2 | AE Stat: indexing 492 + queries 46 = 538 | ≈ 100 per build day; the type that grows fastest at scale (drugs × reactions) | Next day: no AE Stat line |
| R3 | — (correctness) | none; avoids broken links for F4 | Validate-only Action from the React app, then one real recall decision shows on the recall |

## Order and risk
- **R1 first:** biggest, same pattern as L1 (already proven), touches no object type.
  - Risk: an incremental transform (`ontology_changes`) must keep its history. Leave it unchanged in round 1; it only appends real changes anyway.
- **R2 second:** it changes the Ontology. Check first that no Workshop variable uses AE Stat or the Signal → AE Stat link. The React app does not need it.
- **R3 with M5 (F4):** it needs a new Action version and a decision.
- **Unexplained:** Triage Decision indexing 405 with an empty, input-less seed. Check its indexing history in Ontology Manager before claiming any saving there.

## Result — R1 (2026-11-18, Foundry)
| | Before (10 Nov rebuild) | After (no-change rebuild, 6:19 PM) |
|---|---|---|
| Jobs (5) | all wrote; 31–38 s each | **all Aborted**; 10–19 s each |
| New dataset versions (9) | 9 → 9 index syncs | **0** → nothing to re-index |
| Outputs | — | unchanged (History: last version still 10 Nov) |

- Local: 4/4 jobs abort on no change; a tampered output → that transform writes (900 / 930 rows restored); unit tests 7/7 ([test_write_on_change.py](../../tools/m4_ontology/tests/test_write_on_change.py)).
- **Found while building:** lightweight (polars) incremental outputs have **no `abort()`** ("IncrementalLightweightOutput object does not have an attribute abort"). The first build failed safely (no transactions). Fix: `ctx.abort_job()`, so the decision is per transform, not per output.
- **Still to confirm (next day):** Resource Management shows no indexing for these 9 lines on 18 Nov. Expected saving ≈ 390 compute-s of indexing per no-change build day (30-day average of these 9 lines ÷ 5 build days), plus about 20 s less job time per transform.

## Verdict
**Keep R1** (same-day evidence). Extend the same helper to `compute_source_status` and `ontology_signals` after the next-day check; R2 next.
