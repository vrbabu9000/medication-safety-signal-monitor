# A034 — Site designs v2: A Shift board + C Formulary matrix, rebuilt from the user's side

| | |
|---|---|
| **Date** | 2026-11-26 |
| **Design-thinking stage** | Test → Prototype (round 2) |
| **Area** | App |
| **Status** | Trying: we iterate on both with you until they're good, then you choose what to build |
| **Replaces** | [A033](A033-site-designs-v1.md) for A and C (B parked) |

**Open:** [UI spec v2](../02-design-thinking/site-designs-v2/UI-SPEC.md) · [A Shift board v2](../02-design-thinking/site-designs-v2/A-shift-board/index.html) ([notes](../02-design-thinking/site-designs-v2/A-shift-board/NOTES.md)) · [C Formulary matrix v2](../02-design-thinking/site-designs-v2/C-formulary-matrix/index.html) ([notes](../02-design-thinking/site-designs-v2/C-formulary-matrix/NOTES.md)) · [live data](../02-design-thinking/site-designs-v2/live-data-2026-11-26.json)

## What changed
| Before | Now | Why |
|---|---|---|
| Display fonts (Atkinson at 800, Red Hat Display) | IBM Plex Sans (A), Inter (C). Weights 400–600, 7 type tokens from 12 to 28 px, tabular right-aligned numbers | You: "font is not a dashboard or UI standard" |
| Engine words: "Score 4.9", "IC025", "1 sender", "Assessing", "FAERS 2026Q2" | One word list: "≥ 29× more than expected", "▲ 85% from one company", "Checking", "All 4 sources checked today" | You: "appropriate simple wordings" |
| Brief data only: "15 more…", "—" cells | All 25 recalls and 36 side effects, pulled read-only from Foundry | "—" read as "no recall"; "N more" looked like missing data |
| Rules from taste | Rules tied to research ([workflow research v1](../02-design-thinking/officer-workflow-research-v1.md), S1–S22) and public standards (NHS England dashboard guide, NHS service manual) | You: "not enough research from a user perspective" |
| Signals felt urgent | Grouped as "for your quarterly review" (FAERS is quarterly). Only NAION is in "FDA has acted" | Research: hospitals act on FDA communications, not on raw FAERS |

## How we tested it
- Screenshots at 1440×900 and 1280×800: no page scroll, nothing cut off, on both homes (`home.png`, `home-1280.png` in each folder). Every inner screen opened once by its designer.
- Word scan: FAERS / DailyMed / RxNorm appear only on the Sources screen and in tooltips (A).
- Fixed by me after review: "up to date" → "checked today · no failed pulls" (the recall feed's own date is 28 Oct); "reviewed" → "checked" (C); NAION due date made the same in both (signal rule, 26 Dec); A's home now says case states are examples.
- Not yet: 💊 persona think-aloud, real pharmacist.

## Result (home, 15-second read)
| | A Shift board v2 | C Formulary matrix v2 |
|---|---|---|
| 0–3 s | "2 recalls need action today." + both products named | Same sentence, both products named |
| 3–8 s | 4 numbered to-dos with due tags | 4-step to-do strip with due tags |
| 8–15 s | 3 lanes: recalls by class, side effects ("FDA has acted" first), changes | 13-drug matrix (recalls, side effects, "look at first", case) + list panel |
| Best at | Working down lists | "Is anything wrong with drug X?" |

## Open points for the next round
1. C repeats "3 for quarterly review" in 12 of 13 rows. That column could carry something more useful.
2. Two buprenorphine recalls (D-0596, D-0876) share one short name. Add the date or the lot quantity to tell them apart.
3. NAION due date: our signal rule says 30 days (26 Dec). Should an FDA warning shorten it? Your call.
4. Example names ("J. Patel") and all case states are made up and labelled "example".

## Round 3 (2026-11-26, same evening)
| Change | Why |
|---|---|
| Freshness is now true: amber "▲ Data last loaded 10 Nov · loads are started by hand, no schedule yet"; Sources shows "Last loaded" per source, "▲ 2 of 4 overdue" | The ledger showed there are no schedules (A035). "Checked today" was false |
| "Last load (10 Nov): 1 new tramadol label, no new recalls" (was "nothing new") | The persona caught it, and our records confirm a new tramadol hydrochloride label on 10 Nov (A023 build 3) |
| Sources and audit → Cost of data loads = the real ledger: 121 loads ≈ 14,100 compute-s, by day and by cause | A035 built |
| C: one side-effect column ("≥ N× +2 more"); "Pull …" → "Check our stock of …"; "products we hold" → "our formulary products" | Repeated column; the tool knows the formulary, not our stock |
| Both: buprenorphine recalls told apart by firm + FDA report month | Two rows had one name |

## 💊 Persona think-aloud (round 3) — [full write-up](../02-design-thinking/site-designs-v2/persona-test-round3.md)
Simulated user, not a real pharmacist.

| | A Shift board | C Formulary matrix |
|---|---|---|
| 15-second read | Named both Class I products, "today", NAION by 26 Dec; ≈ 70% sure | "Pull fentanyl and morphine" (now fixed); ≈ 60% sure |
| Trust | Higher: per-label proof table, quoted FDA text, minutes lines with sources | Lower: the grid leads with cancers on opioids |
| Best part | Proof and the committee report | The 13-drug grid: "is my drug clean?" |

**Pick: A as the base, plus C's drug grid on the home page**, C's plain "why is this number big" text, recall number and report date columns, and the one-line drug lookup answer.

**Top fixes for round 4 (not done yet)**
1. [both] Link the exact label version, section and search terms, not a DailyMed search page.
2. [both] Show the full FDA record with lot numbers. Our data file cut product text at 200 characters ("76045-00"). That is my bug, not Foundry's.
3. [both] Flag likely confounders: the illness being treated, or pregnancy exposure (cancers on opioids, microcephaly). Sort them below the rest. This needs a rule in the pipeline (PV SME), not only a UI change.
4. [both] Source links to FDA pages, not raw openFDA JSON. The NAION link should open the 9 Nov notice.
5. [both] Remove internal codes (E5, E12) and engineer words (compute-seconds etc.) from her screens. Cost belongs under "Under the hood".

## Verdict
Trying. Round 3 done and persona-tested. Next: your call on round 4, either a merged design (A base + C grid, the persona's pick) or keep iterating both, plus the top 5 fixes.

## Persona check
- 🩺 PV SME: "≥ N× more than expected" is a fair reading of IC025 (lower 95% bound, log2). Ewing's sarcoma with morphine tops the list: likely confounded by why morphine is used (cancer pain). We have no flag for that yet; say so if asked.
- 💊 Safety Officer: the to-do order (Class I stock checks → NAION → Class II) and "checked" language match how she reports work.
- 🧐 Evaluator: the "Cost of data loads" section answers the boss's Demo 1 cost question in the officer's own app, out of her way.
