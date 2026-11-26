# Screen inventory v1: which screens each workflow needs (no visuals)

| | |
|---|---|
| **Date** | 2026-11-25 |
| **Stage** | Define → Ideate (still no colour, no layout) |
| **Built from** | [Workflow + expectations v1](tool-expectations-and-workflow-v1.md) (WF1–WF6, E1–E17), agreed as [D059](../06-decisions/DECISIONS.md) |
| **Status** | Draft for your review |
| **Rule** | A screen exists only if a workflow step needs it. Each screen has one job. |

---

## TL;DR
- **9 screens.** Two are case pages (recall, signal), one is the drug page, and the rest are lists or reports that lead to them.
- **Home is not a dashboard.** It answers "what is waiting on me, and why now": open cases by state, plus the rhythm prompts (*new recalls this week*, *new FAERS quarter landed*, *report due*).
- **The case page is where the work happens.** It stays open for days. Each visit adds a step, so you never decide in a single click.
- **The biggest gap is in the Ontology, not the UI:** we need a **Case** object. Today a decision is one row linked only to a Signal.

---

## 1. The screens

| # | Screen | One job | Workflow | Needs (E#) |
|---|---|---|---|---|
| S1 | **Home: what is waiting** | Show open cases by state (*new*, *assessing*, *waiting on committee*, *re-opened*, *overdue*) and the rhythm prompts. Nothing to decide here | all | E1, E7, E10 |
| S2 | **Recall cases** (list) | This week's new recalls that match our ingredients, plus open recall cases. Filter: new / open / closed | WF1 | E1, E5, E7 |
| S3 | **Recall case** (page) | Facts and match evidence (our NDCs vs the recall's NDCs, FDA record link). Assess: *Affects us / Not us / Can't tell yet*, with a reason. If it affects us: checklist for steps 3–6 (pull, notify, replace, return), each ticked with a date, then Close. History of every step | WF1 | E2, E4, E5, E8, E17 (could) |
| S4 | **Quarterly review** (list) | Signals that are **new or changed since last quarter** for our drugs, ranked by IC025, with outlier badges. Screen each one: *dismiss with a reason* or *open a case*. Progress: "12 of 40 screened" | WF2 | E1, E7, E9 |
| S5 | **Signal case** (page) | The evidence: label passage next to what the AI extracted, the FAERS counts, sender pattern, and the "searched and not found" proof. Decide *Dismiss / Watch / To committee* with a reason. Later: record the committee outcome, and see why the case re-opened | WF2, WF3 | E2, E3, E4, E6, E9, E10 |
| S6 | **Watch list** | Cases she chose to watch. Each comes back to the top only when its data changes, with what changed | WF3 | E10 |
| S7 | **Committee report** (monthly) | Recalls received / affecting us / median days to close; signals screened / escalated / outcomes; overdue items. Every line links to its case. Export | WF4 | E11, E2 |
| S8 | **Drug page** (lookup) | Search a drug: open recalls, signals and their case status, the label. Answers a prescriber's "Is X OK? Any recall?" | WF5 | E3, E12 |
| S9 | **Trust and audit** | Data health per source (last pull, failures), decision history for a surveyor, and links to Under the hood (cost, what was left out) | WF6 | E14, E15 |

"?" help (E13) and colour paired with a word and a shape (E8) apply to every screen. They are rules, not screens.

**Merged or dropped from earlier designs:**
- The "3 answers" first screen is now part of S1. The three questions are answered by the counts and prompts there.
- The one-click inbox → replaced by S2/S4 (lists) + S3/S5 (case pages).
- The Morning Run card → replaced by the case page.
- Under the hood → kept, reached from S9 only.

---

## 2. The paths (clicks from Home)

| Job | Path | Clicks |
|---|---|---|
| Weekly recall check, nothing affects us | S1 → S2 → open each new match → *Not us* + reason | 1 + 2 per recall |
| Recall affects us, first visit | S1 → S2 → S3 → *Affects us* + reason | 3 |
| Same case, days later: tick a step | S1 (case shows under *assessing*) → S3 → tick step | 2 |
| Close a recall case | S3 → last tick → Close | 2 from the case |
| Quarterly review, screen one signal | S1 (prompt: *new quarter*) → S4 → dismiss + reason, or open case | 2–3 |
| Investigate and decide a signal | S4 → S5 → read → decide + reason | 2 from the list |
| Record committee outcome | S1 (*waiting on committee*) → S5 → outcome | 2 |
| Watched item changed | S1 (*re-opened*, with why) → S5 | 1 |
| Monthly report | S1 (prompt: *report due*) → S7 → export | 2 |
| Prescriber asks about drug X | search box (on every screen) → S8 | 1 + typing |
| Surveyor: "show what you reviewed" | S9 → decision history | 2 |

On a quiet week the path is S1 only: nothing new, nothing waiting, the next quarter date is shown. That is **0 clicks**.

---

## 3. What each screen reads and writes

| Screen | Reads (exists today) | Writes / needs (gap) |
|---|---|---|
| S1 | Change Event, Source Status | **Case** (state, dates) |
| S2 | Recall, Product (NDC match) | **Case** (one per recall that matches us) |
| S3 | Recall, Product, FDA record link | **Case**: assess result, reason, checklist ticks + dates, closed date. Needs the R3 change (decisions link to Recall) |
| S4 | Signal (IC025, outlier flags), Change Event | **Review period** (which quarter we are screening) + screened mark |
| S5 | Signal, Labeled Reaction, Label passage, FAERS counts | **Case**: decision, reason, committee outcome, re-open reason, data version |
| S6 | Change Event | **Case** with state *watching* |
| S7 | — | Read-only roll-up of **Case** |
| S8 | Drug, Product, Label, Signal, Recall | — (read-only) |
| S9 | Source Status, monitoring checks, Under the hood | Read-only view of **Case** history |

**Conclusion:** 7 of 9 screens need a **Case** object (or Triage Decision grown into one). This is the next piece of work. It comes before any UI.

---

## 4. Questions for you (my recommendation first)

| # | Question | Recommend |
|---|---|---|
| S-A | Is this list of 9 screens complete enough to size the Ontology work? | **Yes**: S1–S6 and S8 are Must; S7 and S9 Should (simple versions) |
| S-B | Grow Triage Decision into a Case, or add a new Case object type? | **New Case object type**, with Triage Decision kept as the step history. One case, many steps fits WF1/WF2. This is a guess until the architect sizes it |

## 5. Next
1. (Claude) Size the Case object: properties, links, Actions, hours (🏗️ architect lens). Grows from R3 in D057.
2. (you) Agree S-A, S-B.
3. Only then: wireframes for S1, S3 and S5 (the three that carry the work), tested against the paths in section 2.
