# Design rules v1 — calm, few clicks, colour with one meaning

| | |
|---|---|
| Date | 2026-11-19 |
| Stage | Define |
| Trigger | Your review of A028: "not from a user perspective … too crammed and complicated"; bring in colour theory and click counts |
| Applies to | Every Morning Run screen from now on. A screen that breaks a rule fails, however nice it looks |

## 1. Start from her, not from our data
She arrives, checks if anything is on fire, works the list, goes to her real job. She does not want to *read a dashboard*; she wants to know *what to do*.

| Her question | Answer must be | Click budget |
|---|---|---|
| Is anything recalled that we hold? | On the first screen, in words | **0** |
| Any new side effects not on the label? | On the first screen: how many + which drugs | **0** (see them) · **1** (see evidence) |
| What changed since yesterday? | On the first screen, one line | **0** |
| Decide one item | Open + one button | **2** |
| Prove it (see the FDA record) | One link on the item | **1** |
| A quiet day, start to finish | — | **≤ 2** |

## 2. Less on the screen
| Rule | Limit |
|---|---|
| Things on the first screen | ≤ 7 (one sentence, 3 answers, 1 main button, little else) |
| Facts on an item before "Show details" | ≤ 3, plus 1 source link |
| Main buttons per screen | 1 (one obvious next step) |
| Numbers per item | ≤ 2 in the main view; statistics behind "Show details" |
| Cost / left-out / health | Not on her screen. "Under the hood" is for the boss and auditors, reached from a small link |
| Decision + reason | **One button = one full sentence** ("Not our NDC — close", "We hold it — pull stock"). No separate reason step |

## 3. Colour theory (applied, checkable)
| Principle | Our rule |
|---|---|
| **60-30-10** | 60% calm neutral background, 30% white surfaces and text, 10% colour. Colour is rare so it means something |
| **One colour = one meaning** | Red = act today. Amber = look at it. Green = done. Blue = you can click it. Nothing else gets colour |
| **Alarm fatigue** (clinical systems) | If everything is red, nothing is. Red only for Class I or "affects us"; **a quiet day shows no red at all** |
| **Saturation = urgency** | Backgrounds pale and desaturated; full colour only on the small marker that needs attention |
| **Cool calm, warm attention** | Cool grey-blue neutrals for the base (calm, clinical trust); warm red/amber only for attention |
| **Colour-blind safe** | Colour is never alone: always with a word and a shape (● ▲ ✓). Red vs green never the only difference |
| **Contrast** | Text ≥ 4.5:1 (WCAG AA); body ≥ 16 px |

## 4. Process (to avoid the A028 mistake)
1. **Wireframes first** (grey, real words, no colour) → compare layouts on clicks and item counts.
2. You pick 1–2 → **colour and type** applied with the rules above.
3. **Blind click test**: the safety-officer persona gets only the screen and her 3 questions; we count clicks and where she gets lost.
4. Only then build in React.

Wireframe gallery: [wireframes-v1](wireframes-v1/gallery.html).
