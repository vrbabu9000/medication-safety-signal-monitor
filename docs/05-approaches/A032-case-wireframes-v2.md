# A032 — Case wireframes v2 (S1 Home, S3 Recall case, S5 Signal case)

| | |
|---|---|
| **Date** | 2026-11-26 |
| **Design-thinking stage** | Ideate → Prototype (grey wireframes, before colour) |
| **Area** | App |
| **Status** | **Dropped** (2026-11-26): your review — "none of these are what I need … too many card screens"; you want a 15-second home (big picture + summary + lists on one screen) and one screen per requirement → [A033](A033-site-designs-v1.md) |
| **Replaces** | none (builds on [A029](A029-wireframes-v1-calm.md) layout ideas; the Morning Run card of [A027](A027-morning-run-react-v1.md) is replaced by the case page, per the [screen inventory](../02-design-thinking/screen-inventory-v1.md)) |

**Open:** [gallery.html](../02-design-thinking/wireframes-v2-cases/gallery.html) (6 screens, scoring table, 4 questions).

## What changed
| Before | Now | Why |
|---|---|---|
| Wireframes v1: one daily Morning Run, one decision per card | Case screens: S1 says what is waiting; S3/S5 are pages a case returns to for days | D059 workflow (cases, not a daily inbox) + the Case object and Actions now proven live (C3–C6) |
| Decide = open card + click | First visit: one button opens the case **and** records the assessment (2 Actions behind 1 click) | An empty "assessing" step adds a click and nothing she needs (question W-B) |

## The idea in 3 lines
1. **S1 Home** answers in one sentence ("2 things need you today" / "Nothing needs you today"), then ≤ 5 rows that each open the work directly; a quiet week is 0 clicks and shows *when* it was checked.
2. **S3 Recall case**: 3 facts + FDA link → 3 full-sentence buttons; later the same page is the 4-step checklist + history.
3. **S5 Signal case**: strength, sender pattern, label proof (each with a source link) → Dismiss / Watch / To committee; later the committee outcome in 1 click.

## How we tested it
Walked every path from the screen inventory (section 2) on the wireframes and counted clicks; counted things on each first view against design rules v1 (≤ 7, one main button). Real items from Foundry today (recall D-0245-2025; semaglutide · NAION: 394 reports, IC025 4.6, rank 2, 68% from Novo Nordisk, not in the 3 labels). Case states and history are made up to show each state. Not yet tested by a user or the persona (next step after your pick).

## Result
| Path | Budget | Wireframes |
|---|---|---|
| Quiet week | 0 | 0 |
| Recall affects us, first visit | 3 | **2** |
| Weekly recall, not us | 1 + 2 each | **1 + 1 each** |
| Tick a step days later | 2 | 2 |
| Close a recall case | 2 | 2 |
| Decide a signal from the list | 2 | 2 |
| Committee outcome | 2 | 2 |
| Watched item changed | 1 | 1 (+1 to re-open, on purpose) |

Things on first view: S1 6 · S3 7 · S5 7 (limit 7). All within budget; two paths beat it.

## Verdict
**Dropped.** Lesson: a case page per item made the home a list of cards to open; the officer needs the lists themselves on the first screen. What survives: the click-path scoring, the real-data rule, full-sentence decision buttons. Was: Trying. Next: you pick (W-A–W-D) → blind click test with the 💊 safety-officer persona → colour (design rules) → build in React on the C5 data layer.

## Persona check
- 🩺 PV SME: S5 puts the sender share next to the count and the label proof next to the claim, so "not in label" is never shown without the passages searched.
- 💊 Safety Officer: "Due today" on a Class I and the checklist match how a recall is really worked; the due rules are still our assumption (shown as such).
- 🧐 Evaluator: risk = S1 row 5 ("Coming up") is the only place new FAERS signals surface; if the quarter just landed, that row must become a full row with a count.
