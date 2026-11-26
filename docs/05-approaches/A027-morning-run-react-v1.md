# A027 — Morning Run v1 in React + OSDK (M5 build, slice 1)

| | |
|---|---|
| **Date** | 2026-11-18 |
| **Design-thinking stage** | Prototype → Test |
| **Area** | App |
| **Status** | Trying — slice 1 runs on localhost against live Foundry data; practice mode by default |
| **Replaces** | the Workshop module MSSM Safety Officer (A016), once accepted; design D056, platform D050 |

## What changed
| Before | Now | Why |
|---|---|---|
| Workshop: 4 pages, no recall decisions, no counters, no cost or left-out view | [apps/morning-run](../../apps/morning-run): scan list → one card at a time → decide (key + reason, 10 s undo) → batch card → finish with P&T packet; **Under the hood** with Cost · Left out · Health | D056 (Morning Run), D050 (React + OSDK), Demo 1 point 5 |

## The idea in 3 lines
1. A **run builder** in the app ([data.ts](../../apps/morning-run/src/run/data.ts)) picks today's items from the Ontology. The order is: recalls on products we hold (Class I first), then items you reviewed that changed since, then new strong signals up to a budget of 5 a day. Red items are never capped.
2. Each card opens with its evidence already shown. A decision is a key plus a required reason chip. It is sent through the **existing triage Action** (recalls use `subjectType: "recall"`) after a 10-second undo window.
3. Every Ontology call is counted and timed ([queryLog.ts](../../apps/morning-run/src/run/queryLog.ts)); that is the "This session" block of the Cost panel.

## How we tested it
Live, in Chrome on localhost:8080, signed in to Foundry. All decisions were made in **practice mode**, so Foundry validated them and saved nothing.

## Result (live Foundry, 2026-11-18)
| Check | Result |
|---|---|
| Scan list | **29 items**: 2 critical (Class I) + 22 Class II/III recalls on products we hold + 5 strong signals (backlog 36) · batch card for 52 · 49 "couldn't tell" never batched ([screen](assets/A027-scan-list-live.jpg)) |
| Recall card | Class I fentanyl patch recall, with the openFDA record link, lots and "stock not checked" ([screen](assets/A027-recall-card-live.jpg)) |
| Decisions | Recall "Not us · Not our NDC" and signal "Monitor" / "Escalate" → **VALID** from Foundry after the undo window; nothing saved |
| Batch | 1 sample validated in practice mode (batch apply has no validate-only mode) |
| Finish | Counts + **P&T packet** with each item's source; print button ([screen](assets/A027-finish-live.jpg)) |
| Under the hood | **This session: 7 calls · 194 objects · 3.5 s** · 30-day Resource Management lines · Left out (live): signals 1,952 → 1,070 ranked, by bucket with rule codes; recalls 126 = 25 on our products + 52 batch + 49 couldn't tell · Health per source ([screen](assets/A027-under-the-hood-live.jpg)) |
| Cross-check | Live counts match the earlier local numbers (25 / 101 recalls; 45 + 4 = 49; 596 not clinical; 1,070 ranked) |
| Typecheck | `tsc --noEmit` clean |


## Slice 2 result (live, 2026-11-19)
| Check | Result |
|---|---|
| Ontology | 7 D052 columns mapped as properties on MSSM Signal (25 → 32); SDK **0.2.0** published and installed |
| Outlier check row | All 5 signal cards show it live ([screen](assets/A027-outlier-check-live.jpg)). Today's top 5 carry **no flags** (expected: D052 ranks flagged signals down). IC025 4.20–4.88, said in words |
| Sender wording | Dulaglutide: Eli Lilly = 85% of reports, but sender lift < 3 → card says "about its usual share for this drug, so not a cluster" |
| Ranking | Fresh signals now sort by IC025 (was PRR 95% low); NAION is #2 for semaglutide |
| Not seen live | A warning badge (Few reports / Ratio unstable / One sender): no flagged signal is in today's run. Code path typechecked only |

## Known gaps (next slices)
- ~~Signal object type lacks the D052 columns~~ → fixed in slice 2.
- **Recall decisions link to nothing** in the Ontology (the Triage Decision → Signal link only). R3 (D057) adds the Recall link. Until then the app matches decisions by `subjectKey` itself.
- Signal cards do not yet show serious-outcome counts, quarter trend or the FDA communication flag (Dana's fix 4). That data is not in the Ontology yet.
- The "Since yesterday" line is honest but empty: no builds have run since 10 Nov.
- Cost per load in compute-seconds still needs the calibration (T5.5).
- Hosting inside Foundry is not tried yet (localhost now). `npm audit` warnings must be fixed before hosting.
- The first morning holds 24 recall cards: the backlog of never-reviewed recalls. After that, only new or changed ones appear.

## Verdict
**Keep (slice 1).** The whole loop works on live data in practice mode. Next: the D052 properties on Signal, then R3 (the recall link) with a saved decision, then timing (T5.5).

## Persona check
- 💊 Safety officer: "Red first, one card, a reason chip, done. 24 recall cards on day one is the backlog, not the morning: tell me that on the scan list."
- 🧐 Evaluator: every number on Under the hood is live or dated with its source; the compute-seconds limit is said on screen.
