# The officer's morning: journey map (T4.2) and scored feature list (T4.3)

| | |
|---|---|
| **Date** | 2026-11-17 |
| **Milestone** | M3 Workflow → feeds M5 UI ([tracker](../../DEMO2-TRACKER.md)) |
| **Design-thinking stage** | Define → Ideate |
| **Built from** | [Workflow research v1](officer-workflow-research-v1.md) (source tags [S#] point there) · today's screen [A016](../05-approaches/A016-three-question-screen.md) · M1 [A021](../05-approaches/A021-outlier-handling-robust-ranking.md) · M2 [A022](../05-approaches/A022-compute-cost-observability.md), [A023](../05-approaches/A023-run-log-observer.md) |
| **Status** | Draft v1, for your approval (gate M3). Not checked by a real pharmacist |

📊 **Diagram:** [44-officer-journey-v1.png](../diagrams/png/44-officer-journey-v1.png) · [PDF](../diagrams/pdf/44-officer-journey-v1.pdf)

**The one idea:** her morning is a **queue to work down**, not a dashboard to look at. Every screen answers "what needs me, how far am I, and why should I trust this row?"

---

## Part 1 — Journey map (T4.2)

### Who
**Medication safety officer (MSO)**, usually a pharmacist. Leads safety work across the hospital; outside alerts are one slice of a busy day [S1][S2]. Has about **30 minutes** at 07:30 before rounds and error reports take over (time is our guess).

### Jobs to be done
| # | When… | she wants to… | so that… | Morning question |
|---|---|---|---|---|
| J1 | a recall is issued | know in minutes if it touches our formulary, and how serious | no recalled drug reaches a patient (CMS, Joint Commission) [S20][S21] | Q2 |
| J2 | FAERS or a label moves | see reactions people report that our label does not mention, ranked so noise is not on top | she can bring a real signal to P&T before it becomes an FDA warning [S13] | Q1 |
| J3 | she comes back after a day or a week | see only what changed since she last looked | she does not re-check everything [S13] | Q3 |
| J4 | the month ends or a surveyor asks | show what she reviewed, when, and why | the process is documented, not on paper [S6][S17] | all |
| J5 | a number looks odd | see why it is big and where it came from | she can trust, or reject, the row in seconds | trust rule |

### A morning, step by step (today vs with the new screen)
| Time | Step | Today: what she does (research) | Today: our Workshop screen | Pain (feeling) | New screen: what she sees |
|---|---|---|---|---|---|
| 07:30 | 1 · Arrive | Opens email: MedWatch, FDA DSCs, recall notices, wholesaler notes, many duplicates [S6][S16] | Morning brief: 3 numbers (1,070 · 126 · 26) and "as of" dates | 😩 "Too many channels; half are drugs we don't buy" | **Today's queue**: "3 critical · 12 to review · 2 changed since your last review", with progress bars |
| 07:35 | 2 · Critical recalls first | Matches recall NDCs/lots to purchases by hand [S6] | Recalls tab, filter by class; no "reviewed" state | 😟 "Did I already look at this one?" | Red rows = **Class I on our formulary**, top of the list. Counter "**2 of 126 reviewed**" |
| 07:45 | 3 · Decide each recall | Decides "affects us / not us", starts pulls [S6] | No action to record it | 😟 Paper or spreadsheet trail | One click: **Affects us · Not us**, short reason, saved with time and name |
| 07:55 | 4 · Unlabeled reactions | Not done today: hospitals react to FDA, they don't mine FAERS (research §2) | Page 1: ranked list, triage button | 🤔 "Is this number real?" (Demo 1 outlier) | Ranked by IC025; **badges** (few reports, single sender); counter "**40 of 1,070 reviewed**" |
| 08:05 | 5 · Check one odd row | — | Has to open SQL or ask us | 😕 "Why is this 89,943?" | **"Why this number" panel**: a/b/c/d, IC025, top sender share, in plain words |
| 08:10 | 6 · Trace to source | Opens FDA site, DailyMed, separately | Label panel (A016 trace) | 😐 Several tabs | **Source panel**: label passage, FAERS counts, recall record, FDA DSC link |
| 08:15 | 7 · What changed | Remembers from yesterday | Page 3: date picker, 26 events | 😐 Mix of label updates and real findings | **Changed since your review** badge on rows she already triaged; source changes and rule changes told apart |
| 08:20 | 8 · Is the data fresh? | Trusts the email date | "As of" table | 😐 Can't tell if a pull failed | **Health strip**: each source's last check (pull log), last change (run log), checks pass/warn |
| Monthly | 9 · Report to P&T | Builds a spreadsheet: recalls received, time to close [S6] | Not supported | 😩 ~30 min | **Monthly view**: reviewed counts, median days to close, export |

**Moments that matter (for the demo):** step 2 (red at the top, counter moves), step 5 (the outlier explained on screen, Etter's question), step 8 (cost and health one click away, the boss's question).

### Pain points we can fix vs cannot
| We fix | We cannot fix (say so plainly) |
|---|---|
| Sorting, matching to formulary, duplicates, "did I review this?", audit trail, odd numbers explained, freshness | Physical pulls and unit notices [S6] · lot-level stock (we have no inventory data) · real minutes per task (needs an interview with a practising MSO) |

---

## Part 2 — Scored feature list (T4.3)

**How scored.** Value 1–5 (how much it helps her morning or a feedback point). Effort = Claude hours, rough. Clicks: from opening the app to the done state, today's Workshop vs the new screen (counted from A016's layout, not yet timed). Minutes saved per morning are **guesses** from the research (§6); T5.5 will measure clicks and seconds for real.

| ID | Feature | Morning Q / feedback | Value | Clicks today → new | Min saved / morning (guess) | Effort (h) | Data ready? | Pick |
|---|---|---|---|---|---|---|---|---|
| F1 | **Today's queue** home: critical / to review / changed since review, with progress bars | Q1–Q3 · boss 5 | 5 | 2–3 → 0 | 3–5 | 3 | ✅ (needs F4 for recalls) | **Must** |
| F2 | **Progress counters** "X of Y reviewed" per queue | boss 5 (his exact example) | 5 | n/a (not possible) → 0 | 1–2 | 1 | ✅ signals · ❌ recalls (F4) | **Must** |
| F3 | **Critical rule + colours**: Class I on formulary = red; Class II / strong signal = amber; Class III / small count = grey; reviewed = green. Always with a word or icon | Q2 · boss 5 | 5 | 3 (filter) → 0 | 3–5 | 1.5 | ✅ | **Must** |
| F4 | **Recall review Action**: Affects us · Not us, reason, who, when (new write-back) | Q2 · J1, J4 | 5 | impossible → 1 | 2–5 | 3 | new Action | **Must** |
| F5 | **Signal triage** Dismiss · Monitor · Escalate + reason (exists; restyle) | Q1 | 4 | 3 → 1 | 1 | 1 | ✅ (D040) | **Must** |
| F6 | **Outlier badges** on rows: few reports, small c, single sender | Etter (point 3) · J5 | 5 | n/a → 0 | 1–2 (fewer false starts) | 1 | ✅ (D052 columns) | **Must** |
| F7 | **"Why this number" panel**: a, b, c, d, PRR, IC025, top sender share, one plain sentence | Etter (point 3) | 5 | SQL → 1 | 2 per odd row | 2 | ✅ | **Must** |
| F8 | **"?" help** on every block, plain words, 1–2 lines | boss 5 | 4 | n/a → 1 | onboarding | 1.5 | text only | **Must** |
| F9 | **Health and cost strip**: each source's last check / last change (pull log + run log), checks pass/warn, link to cost per change | boss 1, 4 | 4 | not on screen → 1 | 1 | 2 | ✅ (D053, D055) | **Must** |
| F10 | **Source / lineage panel**: label passage, FAERS counts, recall record, FDA DSC link, data path raw → clean → object | trust rule · boss 5 | 4 | 2–3 tabs → 1 | 1–2 per item | 2.5 | ✅ mostly (DSC link manual) | **Should** |
| F11 | **Changed since your review** badge on already-triaged rows | Q3 · J3 | 4 | 3 → 0 | ~5 | 2 | ✅ change feed + triage time | **Should** |
| F12 | **Time-saved line** on the home screen ("about 15–25 min saved on sorting, estimate") | boss 5 | 3 | — | — | 0.5 | text | **Should** (label it an estimate) |
| F13 | **Monthly P&T view**: reviewed counts, median days to close, export | J4 | 3 | spreadsheet → 1 | ~30 per month | 3 | needs F4 history | **Could** |
| F14 | **FDA DSC flag** next to a signal ("FDA has a communication on this", e.g. GLP-1 NAION) | Q1 | 3 | — | ~2 per signal | 2 | manual list | **Could** |
| F15 | "We stock this lot" tick-box | J1 | 2 | — | — | 1 | ❌ no inventory | **Won't** (pilot): say "formulary only" plainly; F4's "Affects us" already records her judgement |

**Click budget:** open → see a critical item → read its source → decide = **3 clicks** (today: about 6–8, and recall decisions cannot be recorded at all).

**Minutes (guess, from research §6):** existing tasks 20–30 → 4–6 min, about **15–25 min saved per morning**; FAERS review is **new** work (5–10 min) that buys earlier warning, not minutes.

### What "Must" adds up to
F1–F9: about **16 h** of Claude build, plus one new Action (F4). That is the core of M5 (T5.1–T5.4). F10–F12 bring it to about 21 h.

### Decisions this list needs from you (gate M3)
1. **Approve the Must list** (F1–F9) as the M5 scope.
2. **"In stock" (F15):** we recommend *formulary only* plus the F4 judgement, no fake stock tick-box.
3. **Order risk:** you chose UI before M4. Safe because M4 refactors mainly *drop* unused things (e.g. AE Stat indexing), while the screen reads Signal, Recall, Label, Change Event. We will design and run the OSDK check now (T5.0, T5.1) and wire pages after M4's refactor list is known.

---

## Update after the persona test (2026-11-17)
💊 Dana reviewed the layout ([v0](screen-layout-draft-v0.md) → [v1](screen-layout-v1.md)). Changes to this list: **F10 → Must** (with "searched and not found" proof) · **F14 → Should** · **F12 off the home page** (Health & cost page only) · **F2 counters count only real work** (strong signals, recalls for our ingredients) · **F11 split** into "New since yesterday" + "Changed after you reviewed". Must = F1–F10 ≈ 18.5 h. Layout and wireframe: [screen-layout-v1](screen-layout-v1.md), approach [A024](../05-approaches/A024-worklist-screen-today-page.md).

## Persona check
- 💊 **Safety officer:** "Red at the top and a counter that moves: that's my morning. I need 'Not us' to be one click, and I need to see if a recall I closed came back."
- 🎨 **Design lead:** every colour paired with a word (colour-blind safe); the queue, not charts, is the home screen; one detail panel pattern everywhere.
- 🩺 **PV SME:** badges must not hide signals, only explain them; keep clusters visible but unranked (D052).
- 🧐 **Evaluator:** minutes are still guesses; T5.5 must time it. F9 and F7 are what Etter and the boss will test first.
