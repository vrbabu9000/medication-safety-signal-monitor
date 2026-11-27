# A · Shift board — notes

Open: [index.html](index.html) (all 7 screens, `#home` `#recalls` `#signals` `#changes` `#report` `#drug` `#trust`; deep links like `#recalls/D-0788-2026`, `#signals/naion`).

## Idea in 3 lines
1. An operations console for the start of a pharmacy shift: one verdict sentence, then a numbered "Do now" queue.
2. Under it, three side-by-side lanes (Recalls · Side effects not on the label · What changed) as dense row lists, not cards.
3. Every inner screen is master–detail: the list on the left, the open case with its source, decision and checklist on the right.

## Palette
| Role | Hex |
|---|---|
| Canvas (cool slate) | `#EAEEF2` |
| Work surface | `#FFFFFF` (alt rows/headers `#F5F7F9`) |
| Nav rail | `#22303C` |
| Ink / secondary ink | `#16212B` / `#4A5867` |
| Rules | `#D2D9E0` |
| Accent, clickable only | `#1258A0` (soft `#E4EEF8`) |
| Red = act today | `#B42318` on `#FCEBE9` · shape ● |
| Amber = look at it | `#8A5300` on `#FFF2D4` (mark `#B97800`) · shape ▲ |
| Green = done / nothing to do | `#1D6B40` on `#E3F2E8` · shape ✓ |

Class III gets no status colour (neutral ◇), so red/amber stay rare.

## Type
Atkinson Hyperlegible Next (Braille Institute's face, built so similar letters and digits like 1/l/I and 0/O never get confused — chosen because she reads codes like D-0788-2026 and doses at speed). Single family; tabular numbers; body 15 px, verdict 29 px / 800.

## Layout
- 84 px dark rail (icon + short word) for 7 screens; 40 px freshness strip (date + 4 source ticks) on every screen.
- Home: verdict bar split in two (sentence with a red edge on the left, numbered Do-now list on the right), then 3 lanes at 1.08 / 1.08 / 0.84 width filling the rest of 1440×900. The page never scrolls; a lane scrolls inside itself only if needed.
- Lane header = title, count, "X of Y reviewed" bar. Rows grouped Class I first.
- Recalls/Signals: master–detail with sticky table headers; recall case has a 4-step horizontal tracker (Pull → Notify → Replace → Return).
- What changed: real quiet feed, then a dashed, hatched "Example, not real data" table for a busy day.
- "?" help is an 18 px circle with a tooltip on hover/focus.

## How home passes the 15-second test
- 0–3 s: the sentence "Two Class I recalls hit products we hold. Check both today." with a red edge.
- 3–8 s: the Do-now list, numbered because it is the order to work in, each with a due tag.
- 8–15 s: three lanes show the actual lists (6 named recalls, 9 top signals, the quiet "nothing new" state) with "1 of 25" and "0 of 36" reviewed.

## Not fitted / honest gaps
- Only 6 of the 25 recalls and 9 of the 36 signals are named in the brief; the rest show as "N more in the live app".
- Our NDC / lot match is not in the brief, so "Does it touch us" shows the formulary drug match and asks her to confirm stock.
- The one known data-quality note's wording is not in the brief; it is shown as a count with a pointer to Under the hood.
- PRR and label passages are filled in for NAION only. Case states, dates, history and committee outcomes are labelled "example".
- Not checked in a browser (no renderer was available to this session), so the 1440×900 fit is estimated from the CSS.
