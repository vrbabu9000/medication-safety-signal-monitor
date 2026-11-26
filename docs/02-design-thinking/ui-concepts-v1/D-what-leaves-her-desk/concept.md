# Concept D: "What leaves her desk" (the Outbox Run)

| | |
|---|---|
| **Date** | 2026-11-19 |
| **Lens** | Start from the output: her decisions only matter when someone else acts on them |
| **Stage** | Ideate → Prototype (not yet tested with the Dana persona) |
| **Reference (kept)** | Today's Morning Run: [screen-layout-v2-morning-run.md](../../screen-layout-v2-morning-run.md), [A027](../../../05-approaches/A027-morning-run-react-v1.md) |
| **Prototype** | [prototype.html](prototype.html) (static, mock data, nothing is sent) |

## TL;DR
- Keep the Morning Run engine. Change what a decision *produces*.
- Every decision drafts its handoffs for her: a pull slip for the buyer, a lockout slip for the cabinet tech, a unit notice for nurse managers, a P&T agenda item, or a watch addressed to herself. Each slip carries its source, owner and due time.
- Open handoffs come back **first** the next morning until their owner confirms. The loop closes ("did stock get pulled?"), and every step is in an append-only ledger.

## Her jobs + checkable rule
| # | Job | Where the screen answers it |
|---|---|---|
| Q1 | Which of our drugs have adverse events the label does not mention? | Queue: "Strong signals" group; card shows "searched and not found" |
| Q2 | Which of our drugs have an active recall? | Queue: "Recalls on products we hold" (Class I first) |
| Q3 | What changed since yesterday? | Queue top: "Since yesterday" line + **Open loops** (her own handoffs due or overdue, watches that fired) |
| J4 (new, from research [S6]) | Make sure what she decided actually happened (stock pulled, units told, P&T has it) | Outbox column + open-loop cards |
| Trust | Every flag traces to its source | Card evidence + every slip prints its source line |

**Checkable rule (computed live in the header):**
> Every decision that needs action leaves her desk as a slip with **a source, an owner and a due time**, and every open slip is on her first screen until its owner confirms.

How to check it (count, not feel):
| Check | Pass when |
|---|---|
| Decisions "Affects us", "Escalate" or "Monitor" with no slip | 0 |
| Slips missing source, owner or due time | 0 |
| Open slips past due that are not in "Open loops" | 0 |

## Before → Now → Why (vs today's Morning Run)
| Before (Morning Run, A027) | Now (Outbox Run) | Why |
|---|---|---|
| Decision = triage label + reason. Ends at the ledger | Decision = triage label + reason **+ drafted handoffs**. Same Action values (escalated / dismissed / monitoring) | Research: a recall is "done" only when stock is removed, units told and it is closed [S6]. Today's tool stops at step 2 of 7 |
| Buttons say what the label is ("Affects us") | Buttons say what will leave her desk ("Affects us: pull it. Leaves your desk: buyer, tech, nurse managers") | She decides knowing the consequence. No surprise work |
| Finish = one P&T packet | Finish = one packet **per recipient** (buyer, tech, nurse managers, P&T), each printable | Different people act on different parts |
| "Monitor" = a label that sits there | "Monitor" = a **watch addressed to her**, with its trigger; it comes back when the trigger fires | Monitor without a trigger is a silent dismiss |
| 49 "couldn't tell" recalls listed, not decided | One slip to the buyer: "check these 49 against purchases" | She has no purchase data. The buyer does. Route the question, don't park it |
| Since yesterday = data changes only (empty today) | Since yesterday = data changes **+ her own open loops** | Her morning starts with what she still owes |
| Audit = decisions saved in Foundry | Visible **Ledger** (L): who, when, decision, evidence snapshot, what left her desk. Append-only | Reassurance at survey (CMS, Joint Commission MM.05.01.17) and at P&T |

## Ideate: 3 directions, 1 picked
| Direction | Idea | Verdict |
|---|---|---|
| A · Outbox column | Keep the run; add a live outbox of drafted slips beside the card | **Picked**: smallest change to the engine, biggest gain in "loop closed" |
| B · Recipient lanes (kanban) | Board with a lane per recipient; items move as people act | Dropped: becomes a project tool; hides her 3 questions behind other people's work |
| C · Printable morning memo | Decisions compile into one memo she sends at 09:00 | Parked: kept as the Finish packets; alone it does not close the loop |

## The screens
| Screen | What she sees | Clicks / keys |
|---|---|---|
| **Desk** (one view, 3 columns) | Left: queue (Since yesterday · Open loops · Recalls · Signals · batch steps). Centre: one item, evidence open. Right: Outbox grouped by recipient | 0 navigation |
| **Item card** | Evidence; each option shows "Leaves your desk: …"; reason chip confirms | 1 key + 1 chip (same as today) |
| **Open-loop card** | "Did stock get pulled?" with what she asked, source and status. "Yes, buyer confirmed" or "Not yet: remind" | 1 key (+ quantity note) |
| **Watch-fired card** | "Tramadol watch fired: new label version." Close or keep watching | 1 key |
| **Batch (52)** | Mark all "not us" with the list saved as evidence. Never: Class I, couldn't-tell, our firms, new | 1 key |
| **Couldn't tell (49)** | One slip to the buyer with the list | 1 key |
| **Finish** | "7 handoffs left your desk. 6 still open." One printable packet per recipient | Print per packet |
| **Ledger** (drawer, L) | Append-only table. Printable | 1 key |

Visual idea: each handoff is a **slip** with a dashed tear-off line between its status/due stub and its text, like a carbon-copy requisition. That is the one memorable element; the rest stays quiet. One motion only: a new slip slides in 14 px when drafted (off with reduced motion). Colour always comes with a word (Class I, Overdue, Confirmed, Watching).

## The one innovative idea, and why it is practical
**The decision button is the handoff.** Choosing "Affects us: pull it" drafts the buyer's pull slip, the cabinet lockout slip and the nurse-manager notice, pre-filled from the recall record, with the source line and a due time set by class. The slip then stays open and comes back first tomorrow until someone confirms.

Why practical:
- No new decision type. Same triage Action, same values. Slips are a second object written next to it.
- No email or integration needed. "Hand over" = copy text or print, then she phones or Teams it. The app tracks state; the hospital keeps its channels.
- Recipients need no login in the pilot. She records the reply ("buyer confirmed, 3 boxes"). A buyer view is a later step.
- It produces the monthly recall report fields for free: notice-to-closure time, recalls needing action, quantity returned [S6].

## Self-test results (prototype, mock data, timings are guesses)
| Test | Result |
|---|---|
| Q1 unlabeled signals | Visible on the first screen (queue). First signal card: 1 click. **Pass** |
| Q2 active recalls | Visible on the first screen, Class I first. **Pass** |
| Q3 since yesterday | "Since yesterday" line + Open loops at top. **Pass**, but the data part is empty live until builds run again (same gap as A027) |
| Trust: flag → source | Evidence on card (0 clicks); every slip prints its source line. **Pass** in mock; live source links depend on R3 |
| Checkable rule | Header shows "Rule holds" after a full mock run (7 decisions, 7 slips). **Pass** in prototype logic |
| Clicks, 1 recall that affects us | 1 key + 1 chip + 1 "Hand over" = **3** (today: 2). One more click, on purpose: handing over is a real act |
| Clicks, "not us" / dismiss | **2**, same as today; nothing leaves her desk |
| Clicks, whole mock run (2 loops + 4 recalls + 3 signals + batch + 49 + finish) | ≈ **22** keys/clicks, incl. "Hand over all" once. Today's run for the same items ≈ 18 |
| Time | Guess: +5–10 s per "affects us" recall to scan the drafted slips. Not measured |
| 1280×800 and 1440×900 | All three columns fit; no text under 14 px; checked by screenshot |
| Colour-blind | Every colour has a word on it. Contrast picked for AA; not tool-checked |

**What fails or is weak (honest):**
- Day one has 24 recall cards. If many "affect us", the outbox gets long (up to 3 slips each). Needs a "group by recipient" packet, which Finish has, but the column will scroll.
- Unit names on nurse-manager notices are blank: we have no inventory or cabinet data. The slip says "units that stock it", not which units.
- Due times by class (Class I today 12:00, II 72 h, III 7 days) are **our assumption**. No official hospital timeline was found in research.
- She records replies herself. If she forgets, loops stay open (safe direction, but noisy).

## Build cost in our React app (rough, guess)
| Work | Hours |
|---|---|
| Ontology: new object type **Handoff** (id, subjectKey, decisionId, recipientRole, body, sourceLine, sourceRecordIds, dueAt, status drafted/handed/confirmed/overdue, handedAt, confirmedAt, confirmNote, createdBy) + link Handoff → Triage Decision | 3 |
| Actions: create handoffs inside the triage Action (function-backed) or a second **Create handoffs** Action; **Hand over**; **Confirm handoff** (note required); **Close watch** | 5 |
| Watch triggers: store trigger on the Handoff (role = watch); run builder re-opens it on new FAERS quarter / label version / report rise (uses existing change feed) | 4 |
| Run builder: "Open loops" tier first (open + due/overdue handoffs, fired watches) | 2 |
| UI: Outbox column, slip component, option "Leaves your desk" text, open-loop card, couldn't-tell slip, per-recipient Finish packets, Ledger drawer | 10–12 |
| Slip templates per recipient (plain text, reviewed by Dana persona) | 2 |
| Tests in practice mode + regenerate SDK | 3 |
| **Total** | **≈ 29–31 h** |

Depends on **R3** (recall link on Triage Decision, D057) so slips trace to the recall object. Ledger can read the Triage Decision + Handoff history; no extra dataset.

## Risks / not verified
- Not tested with the Dana persona yet. Run persona test #3 before any build decision.
- Real recipients (buyers, nurse managers) were not interviewed. Slip wording is a guess.
- Assumes a Foundry Action can create several Handoff objects in one call (function-backed Action). Not verified on Developer Tier.
- Workload risk: adding Handoff work to M5 competes with D052 properties, R3 and T5.5 timing. If time is short, ship only the **Watch** (Monitor with trigger) and the **Open loops** tier; they need the fewest changes.
- Open-loop examples in the prototype (product C pull, tramadol watch) are **example scenarios**: no decisions are saved live yet (practice mode). Fentanyl, tirzepatide D-0040-2027, semaglutide/NAION, methadone/EEG and all counts come from A027 and the v2 design.
