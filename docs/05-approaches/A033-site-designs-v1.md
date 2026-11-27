# A033 — Site designs v1: three colour designs of the whole site

| | |
|---|---|
| **Date** | 2026-11-26 |
| **Design-thinking stage** | Ideate → Prototype |
| **Area** | App |
| **Status** | Superseded for A and C by [A034](A034-site-designs-v2.md) (2026-11-26: you kept A + C, asked for UI-standard fonts, simple words, more user research); B parked |
| **Replaces** | [A032](A032-case-wireframes-v2.md) (dropped: "too many card screens") |

**Open:** [comparison page](../02-design-thinking/site-designs-v1/index.html) · [brief](../02-design-thinking/site-designs-v1/BRIEF.md) · [A Shift board](../02-design-thinking/site-designs-v1/A-shift-board/index.html) · [B Briefing note](../02-design-thinking/site-designs-v1/B-briefing-note/index.html) · [C Formulary matrix](../02-design-thinking/site-designs-v1/C-formulary-matrix/index.html)

## What changed
| Before | Now | Why |
|---|---|---|
| Grey wireframes; home = rows that open case pages | Colour; **home = big picture + summary + the lists themselves on one screen**; one screen per requirement (E#) | Your review 2026-11-26: "15 seconds — do I get a summary on what I need to look at or do … all in one screen, then additional screens for each requirement … absolutely requirement based" |
| One layout explored at a time | Three entirely different layouts and styles from one shared brief | You asked for three distinct designs to compare |

## The idea in 3 lines
1. One brief ([BRIEF.md](../02-design-thinking/site-designs-v1/BRIEF.md)): your test, requirements → 7 screens, colour rules, and only real Foundry data (26 Nov).
2. Three designers (subagents) each built one full site in parallel: **A** light operations console with 3 lanes, **B** written briefing + to-do column, **C** dark drug × question matrix + list panel.
3. Same 7 screens in each: Today · Recalls · Side effects not on the label · What changed · Committee report · Drug lookup · Trust & data.

## How we tested it
Rendered each home at 1440×900 (built-in browser + headless Chromium screenshots, `home.png` in each folder): page height = 900 for all three, so **no scrolling**. Checked hash links and tags (designers), real-data rule and "example" labels (designers + me). Fixed in A: recall numbers wrapped onto 3 lines. Not yet tested with a user or the persona.

## Result
| | A · Shift board | B · Briefing note | C · Formulary matrix |
|---|---|---|---|
| Home fits 1440×900 | Yes | Yes | Yes |
| 15-second answer | Verdict + 4 numbered actions | Verdict + 5-item to-do | Verdict + 4 actions + red drug rows |
| Lists on home | 3 lanes (most items) | 3 short inline lists | Side panel, filter by cell |
| Risk | Dense | Fewer items visible | "—" cells may read as "none" |

Known gaps (all three): the brief names only 6 of 25 recalls and 9 of 36 signals (rest shown as "N more"); full signal evidence only for NAION; no NDC/lot data in the brief; case states and history are examples.

## Verdict
Trying. Next: you pick one (or a mix) → 💊 persona blind 15-second test → build it in React on the C5 case layer.

## Persona check
- 🩺 PV SME: all three put the sender share next to the count, and B/C call out the few-reports flag on fentanyl; the "not in label" claim always links to the labels searched.
- 💊 Safety Officer: the to-do order (Class I recalls first, then the NAION signal, then Class II) matches a real morning.
- 🧐 Evaluator: C's empty cells must say "not named here" clearly or a reviewer will read them as "no recalls".
