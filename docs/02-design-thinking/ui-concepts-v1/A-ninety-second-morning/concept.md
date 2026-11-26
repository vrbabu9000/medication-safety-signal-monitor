# Concept A: The 90-second morning ("Morning answer sheet")

| | |
|---|---|
| **Date** | 2026-11-19 |
| **Lens** | Optimise for a normal day: one glance says quiet or not, done in minutes |
| **Design-thinking stage** | Define → Ideate → Prototype (self-tested only, no user test yet) |
| **Prototype** | [prototype.html](prototype.html) (static, mock data, three demo days) |
| **Compared against** | Today's Morning Run (D056, [A027](../../../05-approaches/A027-morning-run-react-v1.md)). It stays as the reference |

## TL;DR
- The first screen is **her three answers, written as sentences**, each with a status word and its source date. Not a list of 29 rows.
- One **day verdict** at the top: *Quiet* (green), *Watch* (amber) or *Act* (red), with the number of decisions left.
- **Today** holds only what is new or changed. Never-reviewed backlog goes to a separate **Catch-up** box, counted but kept out of the verdict.
- The morning ends with **Sign off** (key `S`). It writes an audit record, even on a day with nothing to decide.
- On a quiet day the whole morning is **1 keystroke**. On a Class I day it is **5 keystrokes**.

## Her jobs + the checkable rule
| # | Her job (her words) | Where the screen answers it |
|---|---|---|
| Q1 | Which drugs have reactions reported that the label does not mention? | Row 2 of the answer sheet |
| Q2 | Which of our drugs have an active recall? | Row 1 (put first: recalls are the more urgent job) |
| Q3 | What changed since yesterday? | Row 3 |
| Trust | Every flag traces back to its source | Every answer row has a source line with a date. Every item shows its source link in the evidence pane |
| Hand-off | Take escalations to P&T (Pharmacy & Therapeutics committee) | Sign-off builds the P&T packet if anything was escalated |
| Interrupted | Pick up where she left off | Decisions and the selected item are saved. A resume line says where she stopped (`R`) |

**Checkable rule:** at 1280×800, with no click and no scroll, the screen shows (a) the day verdict and (b) an answer to all three questions, each with a status word, a count and a source date.

## What's different vs today's Morning Run
| Before (Morning Run, D056) | Now (answer sheet) | Why |
|---|---|---|
| First screen: "29 items need you", a 30-row scan list | First screen: 3 sentences answer her 3 questions + one verdict | She asked 3 questions, not "show me 29 rows". The answer comes first; the rows sit under it |
| Today and backlog mixed: 24 recall cards on day one | **Today** = new or changed only (Class I always). **Catch-up** = never reviewed (22 recalls, 36 signals, 52 batch, 49 couldn't tell) | A backlog in the main list makes every day look like a crisis. She stops trusting the count |
| 5 backlog signals join every run, so no day is ever empty | Daily 5 signals move to Catch-up. FAERS (the FDA adverse event database) updates quarterly, so most days Q1 is honestly "none new" | A quiet day must be able to look quiet |
| One card at a time, full screen, after a Start step | Split view: answers stay on the left, evidence on the right. No Start step | She keeps the shape of her morning in view while deciding. After an interruption she sees context at once |
| Finish screen with counts | **Sign off** (`S`): a timed audit record "checked at 07:31, sources OK, 2 decided" | A quiet morning with no record is invisible to auditors. A signed one counts |
| Cost panel behind a header button | One quiet line in the footer: "This page: 7 calls, 194 objects, 3.5 s · How this was made" | The engine stays real and visible but does not stand between her and the decision |
| Keys: A/N, D/M/E, reason chips, 10 s undo | Same keys and reasons (reused from [data.ts](../../../../apps/morning-run/src/run/data.ts)) + `J`/`K` move, `S` sign, `C` catch-up, `R` resume, `/` lookup | Muscle memory stays. Nothing she learned is lost |

## The screens (walkthrough)
| Part | What she sees |
|---|---|
| Top bar | Title, drug lookup (`/`), "Sources checked 06:10, all OK" |
| Verdict band | One sentence in a big type size and one colour + word. E.g. "Act: 1 Class I recall, then 1 change." Right side: "0 of 2 decided, about 2 min left (guess)" |
| Answer sheet (left) | Q2, Q1, Q3 as rows: question in small grey type, answer in bold, status tag (word + colour), source line with date, and that day's items under it |
| Catch-up box (left, below) | Dashed box, not urgent. Four counts and "Do 10 minutes of catch-up (`C`)". Pressing `C` swaps the list to today's 5 catch-up signals |
| Evidence pane (right) | The selected item, evidence already open: why you're seeing this, facts, source link, how sure, left out. Decide row: key + reason chip. The reason confirms |
| Footer | Sign off (`S`, disabled until Today is decided), session cost line, "How this was made" link to Under the hood |
| After sign-off | Verdict turns green "Signed off. You're done." Stamp with time, counts and the P&T packet link. **This is the only motion on the page** (a 0.5 s settle; off with reduced motion) |

**Three demo days in the prototype:**
| Day | Today items | Verdict |
|---|---|---|
| Quiet (simulated) | 0 | "Quiet. Nothing new needs you." |
| Class I (simulated from real items) | fentanyl patch Class I + semaglutide → NAION "+12 since you chose Monitor" | "Act: 1 Class I recall, then 1 change." |
| Day one (live counts, 2026-11-18) | 2 Class I (fentanyl patch, morphine sulfate injection) | "Act: 2 Class I recalls. The rest is catch-up." |

## The one innovative idea: the signed-off morning
**The morning is a thing she signs, not a list she empties.** The verdict tells her if today is quiet, and `S` turns "I looked, nothing needed me" into an auditable record with the source dates she saw.

Why it is practical:
- It is **one more triage-style record** per morning (a "morning review" decision with the time, counts and source freshness). The existing triage Action pattern can write it; no new platform piece.
- The verdict is a **3-line rule**, not AI: Class I on our products not decided → *Act*; any changed or new item → *Watch*; else *Quiet*.
- It makes the quiet day **count**. Today, a calm morning leaves no trace; for CMS and Joint Commission, "reviewed daily" is exactly what she must show.

## Self-test results
Counted by walking the prototype with the keyboard at 1280×800 (Chrome). Seconds are **guesses** (reading time), not timed with a user.

| Day | Keys / clicks to answer Q1–Q3 | Keys to finish (decide + sign) | Time (guess) | Checkable rule |
|---|---|---|---|---|
| Quiet | 0 | **1** (`S`) | about 15 s | Pass |
| Class I | 0 | **5** (`A` `1` `M` `2` `S`) | about 60–90 s | Pass |
| Day one | 0 | **5** (`A` `1` `N` `1` `S`) for Today; catch-up extra | about 90 s + catch-up | Pass (Q3 row ends at 720 px of 800; catch-up box is below the fold, but its counts are in the Q1/Q2 source lines) |
| Today's Morning Run (reference) | Start + walk cards | about 10–18 for 7 items (D056 v2.1) | "about 9 min" (guess) | Fail: Q1 and Q3 are not stated as answers in the first view |

Other checks: no horizontal scroll at 375 px; no text under 14 px (script check); every colour has a word (Class I, Recall, Signal, None new, No change, Done: …); focus ring visible. Contrast was picked for AA but **not measured with a tool**.

**What fails or is weak (honest):**
- On day one Catch-up is below the fold at 1280×800. She sees the counts in sentences, not the box.
- Moving the daily 5 signals out of Today means Q1 work only happens if she presses `C`. Risk: catch-up never gets done. Mitigation: the backlog count and "about 8 days" stay on screen; a weekly "catch-up is growing" amber verdict could be added (not built).
- Signal card numbers (N, PRR CI low, IC025) are placeholders in the mock. The live Signal object still lacks IC025 and the outlier flags (A027 gap).
- The "+12 reports" on semaglutide → NAION is the example from D056, not a live count.

## What it costs to build in our React app (rough)
| Piece | Hours (guess) |
|---|---|
| Split layout + answer sheet component (reuse the card fields) | 4 |
| Today vs Catch-up split in `loadRun` (move budget signals and never-reviewed recalls to catch-up) | 2 |
| Verdict rule + answer sentences | 2 |
| Sign-off record via the triage Action (`subjectType: "morning"`) + stamp | 3 |
| Resume state (localStorage, per user) + `J`/`K`/`S`/`C`/`R` keys | 2 |
| Test on live data in practice mode | 2 |
| **Total** | **about 15 h** |

## Risks / not verified
- **No user test.** Dana (persona) has not seen it. Her past point "I triage by eye in 20 s first" supports the answer sheet; her "a strong signal with deaths could wait 4 days" means red signals must still go to Today (the rule does this; not shown in the mock data).
- Whether the triage Action accepts a `"morning"` subject type is **unverified**. Fallback: a small Morning Review object.
- Quiet and Class I days are **simulated** from real items. Only day-one counts are live.
- Seconds are guesses until T5.5 times a real run.
- localStorage is per browser. A shared hospital PC needs the resume state stored per user in Foundry.
