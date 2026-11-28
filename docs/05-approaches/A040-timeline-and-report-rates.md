# A040 — Timeline: look back to any date, spikes, report rate per drug and side effect

| | |
|---|---|
| **Date** | 2026-11-27 |
| **Design-thinking stage** | Ideate → Prototype |
| **Area** | App + Pipeline (proposed transform) |
| **Status** | Trying: prototype built on real local data; Foundry transform proposed, not built |
| **Decisions** | D065 |
| **Data note** | [timeline-data-v1](../04-architecture/timeline-data-v1.md) · data issues DQ45, DQ46 |

## Your ask (27 Nov)
"The overview shows only today. I want to know what happened 10 days back or a couple of months back: a timeline or a drag button. If a metric is spiky, I want to go to that point and see what it was. Same for drugs and side effects: when was it last reported, how often, where is it heading. Not forecasting, insight. And how much compute will it cost?"

## What we built (design E)
| Where | What | Rule |
|---|---|---|
| New **Timeline** screen (rail) | **As-of date** slider + jumps (Today · 10 d · 2 mo · 6 mo · ±1 week). Four numbers recompute: Recalls open (exact), FAERS reports received (by week), Side effects above the bar (at quarter end, approx), Spikes to date | T-A1, T-A2, T-A3, T-S1 |
| Timeline | **Weekly chart**: reports received for the 13 drugs, recall dates below by class (● ▲ ●), dashed as-of line, hatched weeks with no FAERS file yet. Click a bar → that week | — |
| Timeline | **Selected week**: top drug, its weekly median, known cause (with its note id), recalls that week, top reactions that month | — |
| Timeline | **Spikes** table: weeks over 3× the drug's weekly median and ≥ 50 reports | T-S1 |
| Timeline | **Report rate by drug**: sparkline Jan–Jun, latest month, latest vs before (▲ ≥ +25%, ▼ ≤ −25%, → within), total, last report | — |
| Drug page | **Reports over time**: monthly bars (spike months amber), last report, latest vs before, peak month, spike weeks; click a month → top reactions | — |
| Side-effect page | **Over time**: monthly bars, first and last report, end-Q1 vs end-Q2 report count and ≥ N× (e.g. NAION 198 · ≥ 50× → 394 · ≥ 24×) | — |

## Honest limits (shown on screen)
- FAERS has 2 quarters on disk (Jan–Jun 2026). Later weeks are hatched "Not in data yet".
- A wave of reports received is **not** a rise in harm. Example found: semaglutide April 2026 = 11,014 cases, 97% from one company, 8,240 on 3 days (DQ45). The screen shows the known cause with its note id.
- Side-effect strength exists only at quarter ends; marked approx.
- Label status on a past date, decision history and changes on days with no load are **not** reconstructed.

## Compute cost (estimate, to be measured)
| Item | ≈ compute-s | Basis |
|---|---|---|
| New `ontology_timeline` transform, first build | ≈ 95 (70–140) | `ontology_signals` median 94 over 9 jobs (26 Nov ledger) |
| Each FAERS load after that | ≈ 95 | Full recompute (output is tiny; "latest case version wins" moves cases between months, so append-only would be wrong) |
| Share | ≈ +7% of a FAERS load ripple (≈ 1,341) · < 1% of all compute since 4 Nov · ≈ 380 a year · no LLM | |
| Recall "as of" | 0 extra | Computed in the app from Recall dates |

## Verdict
Keep the prototype. Build the transform only on your go (≈ 3–4 h).
