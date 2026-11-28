# C · Formulary matrix, v2: design notes

Stage: Test → Ideate (round 2) · Built 26 Nov 2026 · Follows [UI-SPEC.md](../UI-SPEC.md) · v1: [../../site-designs-v1/C-formulary-matrix/](../../site-designs-v1/C-formulary-matrix/NOTES.md)
Open `index.html` in a browser. Screens: `#home #recalls #signals #changes #report #drug #trust`. Screenshots: [home.png](home.png) (1440×900), [home-1280.png](home-1280.png) (1280×800).

## The idea in 3 lines
1. Start from what she stocks: our 13 drugs are the rows of one matrix; the columns are her questions.
2. One plain verdict and 4 to-do items sit on top; a list of every open item sits on the right, and clicking a drug or cell filters it.
3. v2 keeps the v1 layout and fixes the type, the words and the user view: real values in every cell, no raw scores, no codes, nothing cut off.

## Palette (dark blue-grey, refined from v1)
| Role | Hex | Use |
|---|---|---|
| Page | `#172030` | Background |
| Bar | `#1A2435` | Top nav, group rows, FDA text boxes |
| Well | `#1E2939` | Matrix, panel, tables |
| Raised | `#283549` | Hover |
| Rule | `#34435A` | Lines |
| Ink | `#E8EDF3` | Main text (all headlines) |
| Muted | `#AAB6C6` | Secondary text, about 7:1 on Well |
| Faint | `#8D9AAD` | "None", separators, about 4.9:1 on Well |
| Red, act today | `#FF8E84` + ● | Class I, due today |
| Amber, check soon | `#F4C266` + ▲ | Class II, NAION, warnings on numbers |
| Green, done | `#74D7A2` + ✓ | Sources up to date, no change, done |
| Blue, clickable | `#8EC9FF` | Links, selected cell, focus |

Class III and quarterly side effects get no status colour. Colour always comes with a shape and a word.

## Type: Inter, weights 400/500/600 only
| Token | Size / line | Weight | Where |
|---|---|---|---|
| verdict | 28 / 34 | 600 | "2 recalls need action today." |
| title | 20 / 28 | 600 | Screen titles, detail headings |
| section | 16 / 24 | 600 | Panel and table titles, "To do" |
| body | 15 / 22 | 400 | Sentences, sub-line, to-do actions (500) |
| table | 14 / 20 | 400 (key cell 500) | Matrix, tables, list rows |
| label | 13 / 18 | 500 | Column headers, due words |
| meta | 12 / 16 | 400 | Glosses, recall numbers, sources |

Tabular figures on number cells only (on all text they widened hyphens, e.g. "D - 0245"). Numbers right-aligned. No monospace, no all caps, no italics.

## What changed from v1
| Area | v1 | v2 | Why |
|---|---|---|---|
| Font | Red Hat Display / Text, up to 700 | Inter 400/500/600, spec tokens | Standard UI face; weight, not size, carries the order |
| Verdict | "Two Class I recalls" in red inside the sentence | "2 recalls need action today." in ink, sub-line names both products | Spec §1 #8; plain fact + action |
| Freshness | 4 source codes | "✓ All 4 sources up to date · checked today 06:00" | She asks "is it up to date?" |
| Recall cells | "—" for 19 of 25 recalls | All 25: "● Class I recall", "▲ 3 Class II recalls", "Class III", "None" | Full live list |
| Side-effect cells | "1 signal · top score 4.9" | "3 for quarterly review" + "Look at first: Ewing's sarcoma ≥ 29×" | No raw scores; FAERS is quarterly |
| Changed column | 13 × "✓ No change" | Removed; one footer line "✓ No change on any of our 13 drugs in the last 14 days" | Every value was the same; the space went to "Look at first" |
| Case column | "Assessing", "To committee", per-row "example" tags | "Checking", "Not started", "1 of 4 done"; "example" once in the footer and in a tooltip | §4.3 words; examples marked once |
| Due words | Today / Look / This week | Due today · Due by 3 Dec · Due by 26 Dec | One vocabulary |
| Product names | Cut off ("prefilled sy…") | Short names written from the FDA text, wrapped, never cut | A cut dose is a safety risk |
| Side effects | Score, "rep", sender % | "≥ N× more than expected", report count linked to FDA, "▲ N% from one company", "▲ Few reports, number may change", gloss | Numbers with meaning |
| Signal detail | "3 labels, not found" | "Searched N labels: not found. N also read by the AI label reader" | Evidence in her words |
| Nav | Trust & data, What changed | Sources and audit, Changes | Word list §4.1 |
| Sources screen | Cost hidden in "Under the hood" | "Cost of data loads": 30-day 18,430 by type, first loads, one change, monthly 24,500 (was 43,000), planned per-load ledger | E15 with real numbers |

### Changed column: the choice
Dropped. In the live data every drug is "No change", so a whole column said the same thing 13 times. One footer line says it once and links to Changes. The freed width holds "Look at first", the strongest side effect named with its strength, which answers question 1 per drug. On a busy day the same footer line would list the changed drugs, and the matrix rows would get a "Changed" marker in the drug cell (not built here).

## How the home passes 15 seconds (1440×900 and 1280×800, no page scroll)
| Second | She sees |
|---|---|
| 0–3 | "2 recalls need action today." Sub-line names the fentanyl patch and the morphine syringe, and says Class I means serious harm. |
| 3–8 | To do: 2 red "Due today" pulls, then the NAION review and the 19 Class II recalls, both "Due by 3 Dec". |
| 8–12 | Matrix: 2 red-edged rows, amber where Class II recalls sit, one amber NAION cell; every cell has a real value. |
| 12–15 | Right panel: the full list, Class I first, then side effects. "1 of 25 checked", "0 of 36 reviewed", sources up to date. |

## Assumptions and data notes
- Due rule (our assumption, shown as "our rule"): Class I 1 day, Class II 7, Class III and side effects 30. **NAION is given 7 days ("Due by 3 Dec")** because the FDA acted on 9 Nov. This is our choice, not a spec number.
- Example case states, kept consistent with the real "1 of 25 checked": fentanyl and morphine "Checking"; Oxaydo 7.5 mg (D-0094-2024) "Done, Not us"; all else "Not started". The person "J. Patel" is made up.
- "126 nationwide" links to an openFDA query of ongoing recalls; that live count may differ from our 26 Nov count.
- Report-count links go to an openFDA event query (drug + reaction). The query is a source pointer; its count may not equal our 2-quarter window.
- The NAION FDA notice links to the FDA Drug Safety Communications index, not the exact notice (URL not in our data).
- Company names in "N% from one company" are title-cased from the data (e.g. "ELI LILLY AND COMPANY" → "Eli Lilly").
- Data note on Sources: "2 side effects have few reports" is from the data flags (fentanyl trigemino-cardiac reflex, oxycodone shrinking lung syndrome). The brief's "one known data-quality note" was not named, so this may not be the same note.
- 5 reactions have no gloss in the data (pneumonia, respiratory tract infection, mental disorder, post-traumatic stress disorder, disability): left without one, as the spec says.

## Round 3 (26 Nov 2026)
Some lines above are now out of date. Where they differ, this section wins.

| # | Before | Now | Why |
|---|---|---|---|
| 1 | "✓ All 4 sources up to date · checked today 06:00"; Sources table "Today 06:00 ✓ Up to date"; "Nothing new from the FDA in 14 days"; "Next recall update expected Wed 2 Dec" | Home: "▲ Data last loaded 10 Nov · loads are started by hand, no schedule yet" + Sources link. Sources: real "Last loaded" dates (labels 10 Nov, recalls 5 Nov, drug names and products 5 Nov, FDA side-effect reports 4 Nov, which holds Jan to Jun 2026); status "▲ 16 days, expected daily", "▲ 21 days, expected weekly", "✓ Within its monthly cycle", "✓ Within its 3-month cycle"; lede "▲ 2 of 4 sources overdue". Changes and matrix footer: "Nothing new … at the last load (10 Nov)". The invented 2 Dec date is removed | The pilot has no schedule. Loads are started by hand (Foundry job history) |
| 2 | Ledger line marked "planned" | Real load ledger (Foundry job records, 26 Nov): 121 loads since 4 Nov, ≈ 14,100 compute-seconds, 113 succeeded, 8 failed, 13 wrote nothing (≈ 445). Tables by day and by cause, with bars. The 9 Nov Resource Management numbers stay as "Exact, last 30 days to 9 Nov". Footnote on how the estimate is made and what it leaves out. Cost now has its own full-width section under Decision history | E15 with measured numbers |
| 3 | Two columns: "3 for quarterly review" (the same in 12 of 13 rows) + "Look at first" | One column, "Side effects not on label, look at first": strongest reaction "≥ N×" + "+2 more"; semaglutide "▲ NAION: FDA warning 9 Nov +2 more"; exenatide "None". Matrix is now 4 columns | The count told her nothing |
| 4 | Two buprenorphine vials named "(Par)" and "(Par, for Endo)" | "(Endo, May 2026)", "(Par Health, Jun 2026)", "(Par Health, Oct 2026)", with the month taken from the FDA report date | Two rows must never look the same |
| – | NAION "Due by 3 Dec" (my 7-day choice) | "Due by 26 Dec" (changed by the coordinator), using the 30-day side-effect rule | Matches our rule |

**Where the freed width went:** to the right panel (380 → 440 px at 1440, 318 → 356 px at 1280), so fewer recall names wrap and more items show without scrolling. At 1280 the recall cell now keeps the full words ("● Class I recall", "▲ 3 Class II recalls") where v2 had shortened them. "Our drug" stays as it is; it was already clear. Checked: home at 1440×900 and 1280×800 has no page scroll and nothing cut off. The 1280 footer was shortened to one line ("Click a cell to filter the list").

**Still unsure:** the status day counts (16, 21) are counted to 26 Nov and are written into the page, so they will not update by themselves. "Drug products loaded the same day" sits in the drug-name-list row because both loaded on 5 Nov; drug products is not one of the 4 sources.
