# A · Shift board v2: notes

Open: [index.html](index.html). Routes `#home` `#recalls` `#signals` `#changes` `#report` `#drug` `#trust`. Deep links work, e.g. `#recalls/D-0788-2026`, `#recalls/class2`, `#signals/naion`.
Screens: [home.png](home.png) (1440×900) · [home-1280.png](home-1280.png) (1280×800). Spec followed: [../UI-SPEC.md](../UI-SPEC.md).

## Idea in 3 lines
1. Same shift-board layout as v1: dark left rail, a one-line verdict, then a numbered "To do" list (numbered because it is the order to work in).
2. Under that, three lanes: recalls on our products, side effects not on the label, changes. Every lane holds the full live list (25 recalls, 36 side effects), scrolling inside the lane.
3. Inner screens are master–detail. Every number links to its source: FDA recall record, FDA report counts, "Searched N labels: not found".

## Palette (light)
| Role | Hex |
|---|---|
| Canvas | `#ECEFF3` |
| Surface / alt rows | `#FFFFFF` / `#F6F8FA` |
| Rail | `#1E2B37` (active edge `#8DBDEB`) |
| Ink / secondary ink | `#16202A` / `#4A5765` |
| Rules | `#D3DAE1` / `#E7EBEF` |
| Blue = clickable only | `#0F5AA6` on `#E5EEF8` |
| Red = act today ● | `#B3261E` on `#FBEAE8` |
| Amber = check soon ▲ | `#8A5300` text, `#B97800` mark, on `#FFF3D6` |
| Green = done ✓ | `#1E6B41` on `#E3F2E8` |

Class III and side effects for quarterly review get no status colour.

## Type tokens (IBM Plex Sans, weights 400/500/600, tabular numbers)
| Token | Size / line | Weight |
|---|---|---|
| verdict | 28 / 34 | 600 |
| title | 20 / 28 | 600 |
| section | 16 / 24 | 600 |
| body | 15 / 22 | 400 |
| table | 14 / 20 | 400 (key cell 500) |
| label | 13 / 18 | 500 |
| meta | 12 / 16 | 400 |

No monospace, no all caps, no italics. Numbers right-aligned in tables, with thousands separators.

## What changed from v1
| Area | v1 | v2 | Why |
|---|---|---|---|
| Font | Atkinson Hyperlegible, weight 800 | IBM Plex Sans, 400/500/600, 7 fixed tokens | A UI font, not a display font |
| Scores | "Score 4.9", "IC025" | "≥ 29×" (more than expected), with the method in a "?" | She can read it without the method |
| Sender share | "▲ 85%" in a "1 sender" column | "▲ 85% from one company" (company named for NAION only) | Plain words |
| Few reports | "few reports, number unstable" | "▲ Few reports, number may change" (2 rows, from the data flag) | Word list |
| Lists | 6 recalls + 9 signals, "N more" | All 25 recalls and all 36 side effects | No gaps shown as missing data |
| Names | Cut with "…" | Short product names wrap, never cut. Full FDA text on the detail | A cut dose is a safety risk |
| Due words | Due today / Look / This week | Due today / Due by 3 Dec / Due by 26 Dec | One vocabulary |
| Freshness | 4 codes in the top strip | "All 4 sources up to date · checked today 06:00"; detail on Sources and audit | Answers "is this current?" |
| Side effects framing | Mixed with today's work | "For your quarterly review". Only NAION is pulled forward, under "FDA has acted" | FDA reports change each quarter |
| Glosses | None | One grey line under each reaction (from `gloss`) | Readers outside pharmacy |
| Changes | Quiet + example | Same, truthful; example busy day marked "Example, not real data" | Spec |
| Sources and audit | Trust & data, cost hidden | Sources table, example decision history, **Cost of data loads** (9 Nov numbers, planned per-load ledger) | E15 |
| Decisions | Dismiss / Watch / To committee | No action needed / Watch / Take to committee; Affects us / Not us / Can't tell yet | Word list §4.3 |
| Checklist | Pull → Notify → Replace → Return | Pulled · Units told · Replaced · Returned | Word list |

## How the home passes 15 seconds
- 0–3 s: "2 recalls need action today." with a red edge and "● Due today". The sub-line names both products.
- 3–8 s: To do, 4 items, each verb + product + due tag: morphine syringe, fentanyl patch, semaglutide NAION, 19 Class II recalls.
- 8–15 s: the three lanes show the lists themselves. Class I sits on top in red, the NAION row first among side effects, and "Nothing new since yesterday" in green.
- No page scroll at 1440×900 or 1280×800. Lanes scroll inside.

## Examples and assumptions (labelled on screen)
- Case states: morphine D-0788-2026 = "Checking"; Oxaydo D-0094-2024 = "Done" (the "1 of 25 checked"), with example dates and history. Everything else = "Not started".
- Due rule (Class I same day, II 7 days, III and side effects 30 days) is our assumption.
- "Time to close 2 days" on the committee report is an example.
