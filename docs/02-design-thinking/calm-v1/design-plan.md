# Calm v1: design plan (W1 three answers → W3 inbox)

| | |
|---|---|
| Date | 2026-11-19 |
| Stage | Prototype |
| Rules | [design rules v1](../design-rules-v1.md) · wireframes [W1 + W3](../wireframes-v1/gallery.html) |
| Prototype | [prototype.html](prototype.html) |

## Subject, audience, job
- **Subject:** a hospital pharmacy's morning drug-safety check.
- **Audience:** the pharmacy safety officer, on a ward desktop at 07:30, interrupted often.
- **Job:** tell her in one look whether anything needs her, then let her clear it in a few clicks, each one traceable to the FDA record.

## Where the look comes from: the pharmacy's own vernacular
| Pharmacy thing she sees every day | How the design uses it |
|---|---|
| **Auxiliary labels**: small coloured stickers on bottles ("Shake well", "May cause drowsiness"), one colour + a few words | Every status marker is an auxiliary-label sticker: solid colour, a shape, 1–2 words. This is the one bold element |
| **Tall Man lettering** (fentaNYL, HYDROmorphone) to stop look-alike mix-ups | Drug names use it where it applies (to check against the ISMP list) |
| The prescription label: plain, black on white, facts in a fixed order | The item screen: 3 facts in a fixed order (Problem, Ours?, Source) |

## Colour (60-30-10, one colour = one meaning)
| Token | Hex | Share | Meaning |
|---|---|---|---|
| Ward (background) | `#EEF2F4` | 60% | Calm, cool, clinical |
| Sheet (surfaces) | `#FFFFFF` | 30% | Where reading happens |
| Chart ink (text) | `#17252F` | — | Body text, 14:1 on Sheet |
| Graphite (secondary text) | `#55656F` | — | 5.9:1 on Sheet |
| Act today (red sticker) | `#B42318` + white | ≤ 10% | Class I / affects us. **Absent on a quiet day** |
| Look at it (yellow sticker) | `#F5C04A` + `#2B2100` | ≤ 10% | New side effect (yellow is the classic caution auxiliary label) |
| Done (green sticker) | `#2E7D4F` + white | — | Cleared |
| Clickable (blue) | `#1F5FAD` | — | Links and the one main button only |

Saturated colour lives only on stickers and the main button. Everything else is cool grey and white.

## Type
**Atkinson Hyperlegible** (Braille Institute), one family for everything. It was designed so look-alike letters (I/l/1, O/0) cannot be confused, which is the same job Tall Man does for drug names. Scale: 34 / 22 / 17 / 15 px; body 17 px; nothing under 15 px.

## Layout
```
First screen (W1), left aligned, one column ≤ 720 px
┌───────────────────────────────────────────────┐
│ Morning check                Data as of …     │
│                                               │
│ Good morning.                                 │
│ 2 recalls need you today.        (34 px)      │
│                                               │
│ [Act today]  Recalls on our shelf      2  ›   │
│ [Look]       New side effects          5  ›   │
│ [✓ None]     Changed since yesterday   0      │
│                                               │
│ [ Start with the 2 recalls ]                  │
└───────────────────────────────────────────────┘

Work screen (W3)
┌──────────────┬────────────────────────────────┐
│ list (7)     │ fentaNYL patch 25 mcg/h        │
│ ● fentaNYL   │ Problem / Ours? / Source        │
│ ● morphine   │ [Pull stock     ] [Close       ]│
│ ▲ semaglut…  │  We hold lot …    Not our lot   │
└──────────────┴────────────────────────────────┘
```
Buttons are two lines: the action (bold) plus the reason (small). One click records both.

## Review against generic defaults (what I changed)
| First idea | Why it was generic | Changed to |
|---|---|---|
| A big KPI number with a small label | The default dashboard hero | A sentence that answers her: "2 recalls need you today" |
| Coloured dots and pill badges | SaaS kit | Auxiliary-label stickers, taken from her world |
| Buttons like "Not our lot — close" | The "WORD — fragment" tell | Two-line buttons: action + reason |
| Middle dots joining every fact | Template chrome | Facts in fixed labelled rows, like a prescription label |
| Inter / system sans | Default | Atkinson Hyperlegible, chosen for legibility |

## Motion
One: when she decides, the item's sticker turns to "Done" and the next item slides in. Reduced motion respected.
