# A024 — Worklist screen: from pages to a guided "Morning Run"

| | |
|---|---|
| **Date** | 2026-11-17 |
| **Design-thinking stage** | Ideate → Prototype (paper) → Test (persona) |
| **Area** | App |
| **Status** | Trying — **v2.1 Morning Run** is the current design (**D056 accepted 2026-11-18**, gate M3 passed); v1 pages superseded, kept |
| **Replaces** | the 4-tab Workshop screen of [A016](A016-three-question-screen.md) once M5 is built |

## What changed
| Before | Now | Why |
|---|---|---|
| A016: Morning brief with 3 numbers + 3 tabs; triage only for signals | **Today** page of actual rows (critical recalls, new since yesterday, changed after you reviewed, top 5 strong signals), one drawer pattern (source → why this number → decision), counters on real work, one freshness line | Demo 1 feedback point 5; [journey map + features](../02-design-thinking/officer-journey-and-features-v1.md); persona test of [v0](../02-design-thinking/screen-layout-draft-v0.md) → [v1](../02-design-thinking/screen-layout-v1.md) |

## Update 2026-11-17 — v1 rejected, v2 / v2.1 Morning Run
| Before (v1) | Now (v2.1) | Why |
|---|---|---|
| Today page + Recalls / Signals / Health pages + drawer | **One guided run**: scan list (with "Since yesterday" and a drug lookup) → one evidence-open card at a time → one decision with a required reason → finish with a P&T packet. Plus one **Under the hood** view: Cost (incl. this session's queries) · Left out (every omission traced to its rule) · Health | You: "multiple pages is not a workflow; almost the same as now". Dana, test 2: "a mix, net better"; her 5 fixes adopted (red never budget-capped, scan first, batch stop rules, richer cards, lookup) |
Docs: [v2 + v2.1](../02-design-thinking/screen-layout-v2-morning-run.md) · wireframe [46](../diagrams/png/46-morning-run-v1.png).

## The idea in 3 lines (v1, kept for history)
1. Her morning is a queue: show the rows she must act on, not counts of them.
2. Evidence before decision: the drawer shows the source and "why this number", then a sticky decision bar with a required reason.
3. Plain words on screen; cost and health detail one click away (for IT and the boss), not on her first glance.

## How we tested it
💊 Dana persona (read-only) wrote her own arrangement first, then critiqued v0. Her top 5 changes are all in v1.

## Result
Morning clicks (3 recalls + 2 signals): v0 8+ → v1 ≈ 6–8, every click a decision. Must list F1–F10 ≈ 18.5 h. Not timed yet (T5.5).

## Verdict
Trying. Build in M5 after the T5.0 OSDK check and M4.

## Diagram
[45-today-wireframe-v1.png](../diagrams/png/45-today-wireframe-v1.png) · journey [44](../diagrams/png/44-officer-journey-v1.png)

## Persona check
- 💊 Safety officer: "Rows, not counts; evidence before buttons."
- 🎨 Design lead: colour always with a word; one drawer pattern everywhere.
- 🧐 Evaluator: numbers in the wireframe are illustrative; the click count is still an estimate.
