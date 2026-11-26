# A028 — Four UI concepts for the officer's morning (design sprint, 4 lenses)

| | |
|---|---|
| **Date** | 2026-11-19 |
| **Design-thinking stage** | Ideate → Prototype |
| **Area** | App |
| **Status** | **Dropped (2026-11-19)** — your review: none of the 4 thinks from her side; too crammed and complicated; no colour theory, no click discipline. D058 withdrawn. Kept as "what we tried". |
| **Builds on** | D056 (Morning Run), A027 (slice 1 live). Today's Morning Run stays as the reference; nothing is deleted. |

## What changed
| Before | Now | Why |
|---|---|---|
| One design (Morning Run), checked only by us | 4 rival concepts from 4 design agents, each with a prototype, a checkable rule and a self-test | Lesson from Lionhearted: "loving a design is not evidence"; ask whose question the first screen answers |

## The 4 concepts
| | Concept | Big idea | Checkable rule | Self-test (agent walk, not timed with a user) | Build |
|---|---|---|---|---|---|
| A | [90-second morning](../02-design-thinking/ui-concepts-v1/A-ninety-second-morning/concept.md) · [prototype](../02-design-thinking/ui-concepts-v1/A-ninety-second-morning/prototype.html) | First screen = her 3 answers as sentences + a day verdict (Quiet / Watch / Act). Backlog in a separate Catch-up box. `S` signs off the morning (audit record even on a quiet day) | 3 answers + verdict visible at 1280×800, 0 clicks | Pass. Quiet day 1 key ≈ 15 s; Class I day 5 keys ≈ 60–90 s | ≈ 15 h |
| B | [Trust you can defend](../02-design-thinking/ui-concepts-v1/B-trust-you-can-defend/concept.md) · [prototype](../02-design-thinking/ui-concepts-v1/B-trust-you-can-defend/prototype.html) | Each card: How sure (Solid ● / Moderate ◐ / Thin △ / Held back ⊠ + range bar) · **the case against this flag** (P&T's questions, each Cleared / Weak point / Your call) · source · left out. Escalate unlocks only when "Your call" items are answered | 0 numbers on screen without a source | Pass (18 numbers, 0 unsourced). Escalate = 3 actions (+2 on purpose) | ≈ 32–38 h |
| C | [Our shelf](../02-design-thinking/ui-concepts-v1/C-our-shelf/concept.md) · [prototype](../02-design-thinking/ui-concepts-v1/C-our-shelf/prototype.html) | Home = one shelf label per drug (Recall / Signal / Changed rows). `Y` = since-yesterday overlay. Run goes drug by drug; "Clear today" stamps make the shelf the progress bar. Tall Man names | Her 3 answers in the top strip | Partial (Changed line has no source link). Whole morning ≈ 69 keys vs ≈ 59 | ≈ 19 h; needs a drug-class source at 500 drugs |
| D | [What leaves her desk](../02-design-thinking/ui-concepts-v1/D-what-leaves-her-desk/concept.md) · [prototype](../02-design-thinking/ui-concepts-v1/D-what-leaves-her-desk/prototype.html) | The decision button **is** the handoff (buyer pull slip, P&T agenda item, watch). Open handoffs come back first as "Open loops" until closed. Append-only ledger | 0 action decisions without a slip; 0 slips without source/owner/due | Pass on mock. ≈ 22 actions vs ≈ 18 | ≈ 30 h; new Handoff object + 3–4 Actions; needs R3 |

## Recommendation (one direction): "Answer sheet + trust card"
The concepts are not rivals; they solve different moments. Combine in this order:

| Order | Take from | What | Why first | Rough h |
|---|---|---|---|---|
| 1 | **A** | Answer sheet as the first screen: verdict + 3 answers + Catch-up box; `S` sign-off | Biggest gap today: a normal quiet day still costs ~9 min and the first view doesn't answer her questions | ≈ 12 |
| 2 | **B** (subset) | "How sure" shape + range bar and "The case against this flag" on signal cards, from the D052 fields now on Signal | Answers Demo 1 point 3 on screen (the PRR outlier); the data is already live (SDK 0.2.0) | ≈ 12 |
| 3 | **D** (lite) | Monitor = a watch that resurfaces on change; Escalate pre-fills the P&T item | Closes the loop without a new object type; full handoffs wait for R3 | ≈ 6 |
| Later | **C** | Shelf as the drug lookup / progress view | Strong for prescriber questions; needs drug classes to scale | — |

Total ≈ 30 h for 1–3. Escalation locks (B) and full handoff objects (D) are parked until a pharmacist tests them.

## Risks / not verified
- All timings are the agents' own walk-throughs, not timed with a user. Dana persona test still to run on the combined design.
- Some metric values in prototypes are illustrative (marked † in B; placeholders in A).
- Tall Man list in C is from memory; check against the ISMP list before use.
- D's due times per recall class are an assumption.

## Verdict
**Dropped.** Your review (2026-11-19): "they do not really think from a user perspective … the whole UI looks too crammed and complicated." Lesson: 4 lenses each *added* features (verdicts, ledgers, shelves, locks); nobody was asked to *remove*. Next round starts from her clicks and a colour budget ([design rules v1](../02-design-thinking/design-rules-v1.md)).
