# C · Formulary matrix — design notes

Stage: Ideate → Prototype · Built 26 Nov 2026 · Open `index.html` in a browser (screens: `#home`, `#recalls`, `#signals`, `#changes`, `#report`, `#drug`, `#trust`).

## The idea in 3 lines
1. Start from what she stocks, not from the data feeds: our 13 formulary drugs are the rows of one matrix.
2. Columns are her questions (recalls on our products · side effects not on label · changed · case), so one glance down a column answers one question.
3. A verdict sentence and a numbered "Do now" strip sit above; a live list panel sits beside, and clicking any cell filters that list.

## Palette (dark, deep blue-grey)
| Role | Hex | Use |
|---|---|---|
| Base | `#18212F` | Page background |
| Well | `#1F2A3B` | Matrix, panels, tables |
| Raised | `#283649` | Hover, group rows |
| Rule | `#34445B` | Lines |
| Text | `#E4E9F0` | Main text |
| Muted text | `#A3B0C2` | Secondary text (≥4.5:1 on base) |
| Red · act today | `#FF8A7F` + ● | Class I, affects us, overdue |
| Amber · look at it | `#F3BE5A` + ▲ | Class II, signals |
| Green · done/nothing | `#6FD39C` + ✓ | No change, sources OK |
| Accent · clickable | `#86C5FF` | Links, selected cell, primary button |

Status colours appear only with a word and a shape. Hover and selection use the accent, never a status colour.

## Type
- **Red Hat Display** (500–700): verdict, headings, big numbers.
- **Red Hat Text** (400–600): body 15 px, tables, labels. Tabular numerals everywhere for counts.
- Sentence case throughout; no all-caps labels.

## Layout
- **Home (fits 1440×900, no scroll):** top band = verdict sentence (left) + progress "1 of 25 recalls, 0 of 36 signals reviewed, no change" (right), then a 4-step "Do now" strip in priority order. Below: formulary matrix (left, ~2/3) + "Everything that needs you" list panel (right, ~1/3). The panel's footer always shows "What changed".
- **Recalls:** class totals bar, recall table grouped Class I → II → III, sticky case detail on the right (facts, source link, our-formulary match, Affects us / Not us / Can't tell, pulled → notified → replaced → returned step line, history).
- **Side effects:** ranked signal table with a sender-share bar; detail on the right shows reports, cautious score, sender share ("why is this number big"), label passages searched (NAION: 3 labels, not found; AI found retinopathy, not NAION), FDA 9 Nov warning, Dismiss / Watch / To committee, committee outcome.
- **What changed:** truthful "nothing new in 14 days" + per-drug change table; a dashed, labelled "Example" feed shows a busy day with re-open reasons.
- **Committee report:** two tables (recalls, signals) + overdue; every line links to its case; Export as PDF (print).
- **Drug lookup:** search box + formulary chips; a one-sentence answer, then the drug's recalls and signals, and a DailyMed label link.
- **Trust & data:** one-line health verdict, 4-source table, example decision history, "Under the hood" collapsed so cost and left-out stay out of her way.
- "?" help buttons on each part (tooltip on hover/focus).

## How the home passes the 15-second test
| Second | She sees |
|---|---|
| 0–3 | The verdict sentence: two Class I recalls, fentanyl patches and morphine syringes, check stock today. |
| 3–8 | "Do now" strip: four ordered actions, each with colour + word + shape and the recall ID. |
| 8–12 | Matrix: two red-edged rows (fentanyl, morphine); amber in a few cells; the whole "Changed" column is ✓ No change. |
| 12–15 | Right panel: the actual recall and signal items, most urgent first. Progress "1 of 25 / 0 of 36" says how far she is. |

## Honesty notes
- Per-drug cells show only what the brief names: 6 of 25 recalls, 9 of 36 signals. Other cells are "—", and the matrix footer says "— = none named in this prototype, not none exists".
- Case states, checklist dates, history, committee outcome and the "changed" feed are **examples**, tagged "example" in the UI.
- Due dates (Class I 1 day, II 7, III 30, signal 30) are tagged "our rule".
- The NDC match is shown as a product match to our formulary drug; no NDC numbers are shown because the brief gives none.
