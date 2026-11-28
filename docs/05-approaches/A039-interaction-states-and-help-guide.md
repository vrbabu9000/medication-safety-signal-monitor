# A039 — Design E round 2: hover that lights the whole box, "?" after the title, detailed Help guide with annotated screenshots and a live tour

| | |
|---|---|
| **Date** | 2026-11-27 |
| **Design-thinking stage** | Prototype → Test |
| **Area** | App (design E prototype) |
| **Status** | Trying: built, checked in the browser |
| **Builds on** | [A037](A037-design-e-tool.md) |
| **Decisions** | D066 |

## Your review (27 Nov)
- "When I move the mouse over something I can click, the whole box should light up, not only the blue text. Use colour theory."
- "Put the text first and the question mark after it. Think about it."
- "Learn more must be detailed: examples, what goes where, screenshots with arrows, inside the tool. The first 5 minutes should be a demo walkthrough."

## What changed
| Before | Now | Why |
|---|---|---|
| Hover turned only the label blue | **One hover rule for every clickable box**: the whole box fills with the accent tint (`#EFF4FF`, same hue as the accent `#1849A9`, 97% lightness), the border goes to `#84ADFF`, the label and number turn accent, and a soft shadow tinted with the accent hue appears. Pressed = one step deeper (`#E0EAFF`). Keyboard focus looks the same as hover | You: "the whole box lit up" |
| — | **Hover keeps the hue the box already owns.** Red product chips get a deeper red on hover, not blue. Cost rows and the map button use the teal cost scale | Colour theory: a hue means one thing (blue = clickable, red/amber/green = status, teal = cost). Changing the hue on hover would change the meaning |
| "?" before the title | **"?" after the title**, smaller (18 px) | You read the name first and the help second. It also matches the usual pattern for info icons. Done with CSS `order`, so the markup and the screen readers' order stay simple |
| Help entries were 1–3 sentences | **Detailed guide** (`help-guide.js`): Start here (5-minute demo walkthrough), each screen and panel with "what each part means", a worked example with real values, next steps and related entries; more FAQs and glossary terms | You: "much more detailed" |
| No pictures | **Annotated screenshots** (`help-shots/`), numbered callouts and arrows anchored to the real elements. A script re-shoots them after UI changes (`tools/help_shots/`) | You: "screenshots with arrows" |
| — | **Live tour** (`tour.js`, ▶ Start tour): coach marks walk the demo path on the real screens | You: "help a user navigate inside the tool" |

## Colour reasoning (short)
- 60/30/10 stays: slate neutrals / navy rail / blue accent for interaction only.
- Hover is a **tint of the accent**, not a new colour. It is bright enough to see the whole box but stays a background, so text contrast is unchanged (measured: ink on `#EFF4FF` 16.1 : 1; accent 7.4 : 1; grey label `#667085` 4.51 : 1; red text on the red hover 5.45 : 1; all ≥ 4.5).
- Status and cost boxes light up in their own hue, so a red chip never turns blue.

## Result
Checked in the browser at 1440×900: key numbers, highlights, formulary rows, queue rows, buttons and cost rows all light up as whole boxes. The "?" sits after every title.

## Verdict
Keep.
