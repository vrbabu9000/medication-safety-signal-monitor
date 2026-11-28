# A043 — "Pull now" from the Sources screen

| | |
|---|---|
| **Date** | 2026-11-28 |
| **Design-thinking stage** | Ideate → Prototype |
| **Area** | App / Pipelines |
| **Status** | Trying (practice mode built; real pull waits on write access, D072 proposed) |
| **Replaces** | none (today every load is started by hand in Foundry) |

## What changed
| Before | Now | Why |
|---|---|---|
| Sources showed data age and "Pull due", but a fresh pull meant opening Foundry and building by hand | Each source row has **↻ Pull now**. It opens a check (pipelines that would run, estimate in compute-s and $, time), then a practice run | You (28 Nov): "can I pull in or update the data sources … from the UI itself?" |

## The idea in 3 lines
1. A pull = the source's pull step **plus every pipeline after it** in the lineage graph (same graph as the Cost map).
2. Before running, show what it costs: median compute-s of earlier runs per pipeline (ledger, D070) × the $ rate (A044).
3. Real app: one Foundry build of those datasets via the public API, then follow it to "done".

## How it works in Foundry (real app, not built)
| Step | Foundry public API | Scope |
|---|---|---|
| Start the pull | `Orchestration.Builds.create` (`POST /api/v2/orchestration/builds/create`), target = the source's raw dataset(s) + downstream | `api:orchestration-write` (**not granted**; Developer Console change, your OK) |
| Follow progress | `Orchestration.Builds.get` / `getBatch` (already used by the ledger) | `api:orchestration-read` (granted) |
| Alternative | One Foundry **schedule** per source (made by you in Foundry), app calls "run schedule" | same write scope |

Guards for the real button: confirm dialog with the $ estimate; one running pull per source; FAERS only when a new quarter file is out (manifest check); DailyMed stops early when nothing changed (L1, D053), and Foundry should then skip the steps after it because their inputs did not change (expected from how builds skip up-to-date datasets; check on the first real pull).

## Result (practice mode, measured in the browser)
| Source | Pipelines | Estimate | Time |
|---|---|---|---|
| Drug labels | 1 pull + 11 after | ≈ 692 compute-s (≈ 135 if nothing new) | ≈ 8 min |
| Recalls | 1 + 8 | ≈ 520 | ≈ 6 min |
| Drug names | 1 + 17 | ≈ 995 | ≈ 11 min |
| Drug products | 2 + 18 | ≈ 1,104 | ≈ 12 min |
| Side-effect reports | 1 + 10 | ≈ 922 | ≈ 10 min |

$ at the placeholder rate is cents (≈ $0.007–0.015). Practice run shows Queued → pull → "N pipelines after" → Done, with "0 sent to Foundry". Hidden in past views. Code: [pull.js](../02-design-thinking/site-designs-v2/E-tool/pull.js).

## Verdict
Keep as the design. Build the real call only after you grant `api:orchestration-write` (D072). Automatic daily pulls (schedules) are the other half of "automate" and stay your call (today: no schedules, by design for cost).

## Persona check
- 💊 Safety Officer: one button where she already sees "Pull due". The cost line tells her it is cheap.
- 🛡️ Compliance: a write scope lets the app start builds as the signed-in user; audit = Foundry build history. Keep it to the 6 raw datasets + downstream.
- 🔧 Data Engineer: estimates are medians of past runs, not quotes; the first real pull should be checked against the ledger.
- 🧐 Evaluator: label it "Practice" until the real call exists.
