# What this tool is for, and the workflow it must support (v1, for agreement)

| | |
|---|---|
| **Date** | 2026-11-19 |
| **Stage** | Empathize → **Define** (we go back here on purpose) |
| **Why now** | You: "Our workflow process is not really that cohesive … I want to first understand the workflow and then design a good UI." No screen work until this document is agreed |
| **Built from** | [Brief](../00-brief/brief-summary.md) · [Demo 1 feedback](../03-meetings/2026-11-09-demo1-boss-feedback.md) · [Workflow research v1](officer-workflow-research-v1.md) (source tags [S#] point there) · [Journey map](officer-journey-and-features-v1.md) · how often our data really changes (Source Status object) |
| **Status** | **Agreed 2026-11-25** (you: "Agree all 7"; all Q-A–Q-G as recommended) → [D059](../06-decisions/DECISIONS.md). Still not checked by a practising pharmacist (Q-G open) |
| **Diagram** | [48-officer-workflows-v1.png](../diagrams/png/48-officer-workflows-v1.png) · [PDF](../diagrams/pdf/48-officer-workflows-v1.pdf) |

---

## TL;DR

1. **The research never said "a morning inbox of one-click decisions".** We said it. The research describes **several workflows with different rhythms**: recall cases that run for days, signal reviews that go to a committee over weeks, and a monthly report.
2. **Our data sets the rhythm, not the clock.** FAERS changes **4 times a year**, FDA recalls **weekly**, labels **daily**. A daily queue of "5 new signals" is invented work.
3. **The tool should be a case tracker with a weekly check-in, a quarterly review and a monthly report**, not a morning dashboard. Proposed workflows WF1–WF6 below.
4. **Seven questions need your answer** (section 8) before any screen is drawn.

---

## 1. What we got wrong (design vs research)

| What the designs assumed | What the research says | Source |
|---|---|---|
| A recall is **one decision** ("Not us · close") | A recall is a **case with 7 steps** and an end: receive → assess → remove → notify → replace → return → document and close. "Affects us" *starts* work, it does not end it | [S6] |
| She checks signals **every morning**, 5 a day | Hospitals do **not mine FAERS today**; they react to FDA communications and label changes. FAERS reviews are **new work** we add, and FAERS only changes **quarterly** | Research §2, §4; Source Status |
| A signal decision is **one click** (dismiss / monitor / escalate) | Signal handling is **assess → act (tell staff, change a guideline or order set) → committee (P&T) → follow-up**, often over weeks; early work gets overturned when new facts arrive | [S11][S12][S13] |
| The morning is the unit of work | The units are **the recall case**, **the signal review**, **the monthly committee report**. The officer has many other duties; outside alerts are one slice | [S1][S3][S5] |
| Our tool is the first place she hears of a recall | Recall notices reach her **faster** by email, wholesaler and recall services (often a paid service like OneRecall). Our openFDA feed is **weekly**. We are a **cross-check and record**, not the first alarm | [S6][S16][S17]; Source Status |
| Monthly reporting was "Could" (F13) | Monthly recall reports (time from notice to closure) and **KPIs to P&T** are part of the job, and what surveyors ask for | [S5][S6][S20][S21] |
| The brief's **drug drill-down** (label passage next to what the AI extracted) | Required by the brief (part C) and is the trust proof for "not on the label". The calm v1 screens dropped it | Brief |

---

## 2. Who uses it

| Person | Uses it for | How often |
|---|---|---|
| **Medication safety officer** (primary; usually a pharmacist) | Recall cases, signal reviews, committee prep, answering "is drug X safe?" | A short slot most days; a longer review when FAERS updates |
| Pharmacy buyer / technicians | Receive "pull stock" tasks; confirm done | When a recall affects us |
| P&T / medication safety committee | Reads the officer's escalations and the monthly report | Monthly |
| Surveyor / auditor (Joint Commission, CMS) | Asks "show me your recall process and records" | Rare, high stakes |
| Boss / engineers (us) | Cost, data health, what was left out and why | As needed (Under the hood) |

---

## 3. The rhythm: how often things really change

| What changes | How often (our sources) | So the officer needs… |
|---|---|---|
| FDA recalls (openFDA enforcement) | **Weekly** | A weekly recall check-in, plus live tracking of open recall cases |
| DailyMed labels | **Daily** | To know when a label now mentions a reaction she is watching (closes or changes a signal) |
| FAERS reports (our signal engine) | **Quarterly** | A **quarterly signal review**: new and changed signals, worked over days or weeks |
| RxNorm drug identity | Monthly | Nothing visible (engine only) |
| Her own open cases | Daily | "What is waiting on me / on others" |
| Committee | Monthly | A report pack: recalls, time to close, signals escalated, outcomes |

---

## 4. The workflows (proposed)

### WF1 · Recall case (weekly in, days to close)
| Step | What happens | Who | Tool does | Tool does not |
|---|---|---|---|---|
| 1 Receive | New or changed FDA recall for one of our ingredients | system | Matches recall NDCs to our products; Class I first; de-duplicates | Replace her email or recall service |
| 2 Assess | "Do we hold it?" NDC and lot vs our products | officer | Shows the match evidence and the FDA record; she records **Affects us / Not us / Can't tell yet** | Know our stock or lots (no inventory data) |
| 3 Remove | Pull, lock out in dispensing cabinets, quarantine | buyer / tech | Checklist tick with date (Q-B, Q-F: no tasks for others) | Lock cabinets or move stock |
| 4 Notify | Units, prescribers, patients if needed | officer | Drafts the notice text with the recall facts | Send messages |
| 5 Replace | Find an alternative | officer / P&T | Shows other products of the same ingredient we hold | Clinical choice |
| 6 Return | Return or destroy | buyer | Checklist tick with date | — |
| 7 Close | Document and close | officer | Case closes; time from notice to close recorded | — |

**Done means:** every recall for our ingredients is either "Not us" with a reason, or "Affects us" and closed, with dates.

### WF2 · Quarterly signal review (when FAERS updates; days to weeks)
| Step | What happens | Tool does |
|---|---|---|
| 1 New quarter lands | New and changed signals for our drugs | Lists **what is new or changed since last quarter**, ranked by IC025, outlier flags explained |
| 2 Screen | Quick first pass: "worth a closer look?" | One line per signal; dismiss with a reason, or open |
| 3 Investigate | Read the evidence | **Drug drill-down**: the label passage next to what the AI extracted, the FAERS counts, sender pattern, FDA communications; "searched and not found" proof |
| 4 Decide | Dismiss · Watch · Take to committee | Records the decision, reason, who, when, which data version |
| 5 Committee | P&T or the medication safety committee discusses | Builds the committee item with its sources |
| 6 Outcome | Committee result: no action, staff alert, guideline or order-set change | Records the outcome on the same case |
| 7 Follow up | Watched signals re-open when data changes; label later adds the reaction | Re-opens the case and says why |

**Done means:** every new strong signal for our drugs has a decision with a reason; escalated ones carry the committee outcome.

### WF3 · Watch list (ongoing)
Signals and recalls she chose to watch come back **only when their data changes** (new quarter, reclassified recall, label update), with what changed.

### WF4 · Monthly committee report
Recalls received, needing action, median days to close; signals reviewed, escalated, outcomes; anything overdue. Exportable, every line traced to its source.

### WF5 · Quick question ("Is drug X safe? Any recall?")
Any time, from a prescriber or nurse: look up a drug and see its open recalls, its signals and their status, and its label.

### WF6 · Trust and audit
- **Officer:** "Is this data fresh? Did a pull fail?" → health per source.
- **Surveyor:** "Show me what you reviewed and why" → the decision history.
- **Boss / us:** cost, what was left out and by which rule → Under the hood.

---

## 5. What is expected from the tool (requirements)

Source: **B** = brief, **F** = boss / Etter feedback (Demo 1), **R** = research, **O** = our own call.

| # | Requirement | From | Workflow | Priority (proposal) |
|---|---|---|---|---|
| E1 | Answer the 3 questions: not-on-label reactions, active recalls, what changed | B | WF1, WF2, WF3 | Must |
| E2 | Every flag traces to its source (FDA record, label passage, FAERS counts) | B | all | Must |
| E3 | Drug drill-down: label passage next to the AI-extracted reactions | B | WF2, WF5 | Must |
| E4 | A triage action that writes back to the Ontology | B | WF1, WF2 | Must |
| E5 | Recall as a **case with status and steps**, ending in "closed" with dates | R | WF1 | Must |
| E6 | Signal review as a **case** with decision, committee outcome and follow-up | R | WF2 | Must |
| E7 | Progress you can see: "X of Y reviewed", what is waiting on whom | F | WF1, WF2 | Must |
| E8 | Severity by colour, always paired with a word and a shape | F | all | Must |
| E9 | "Why is this number big?" (outlier badges, plain words) | F (Etter) | WF2 | Must (built: slice 2) |
| E10 | Changed since you reviewed: cases re-open with a reason | R | WF3 | Must |
| E11 | Monthly committee report with time to close | R | WF4 | Should |
| E12 | Drug lookup | R, O | WF5 | Should |
| E13 | "?" help in plain words on each part | F | all | Should |
| E14 | Data health per source | B (monitoring) | WF6 | Should |
| E15 | Cost and "left out" view, out of the officer's way | F | WF6 | Should (built: Under the hood) |
| E16 | Tasks for others (pull stock) with owner and done mark | R | WF1 | **Out for Demo 2** (Q-F): steps 3–6 are a checklist on the case |
| E17 | Notice text drafted from the recall | R | WF1 | Could |

### Out of scope (say so plainly in the demo)
Inventory and lot stock · locking dispensing cabinets · sending messages · replacing a paid recall service · patient-level data (no PHI).

---

## 6. Review of every part against these workflows

| Part | What exists today | Fits the workflows? | Gap |
|---|---|---|---|
| **Pipelines** (FAERS, DailyMed, openFDA, RxNorm) | Built; write on change (L1, R1); run log | ✅ Data cadences known | Since-last-quarter comparison for WF2 needs two FAERS windows side by side (now: one 2-quarter window) |
| **AI label extraction** | 5 labels read by AI, 745/745 quotes grounded; synonyms | ✅ for E3 | Drill-down screen not built in React |
| **Signal engine** | PRR + IC025 ranking, outlier flags (D052), 1,070 ranked | ✅ | "New vs last quarter" status not computed |
| **Ontology** | Drug, Product, Label, Labeled Reaction, Signal, Recall, Change Event, Source Status, Triage Decision | ⚠️ Partial | **No case object**: Triage Decision is one row per decision, links only to Signal (R3 pending). No status lifecycle, no committee outcome, no tasks |
| **Actions** | One triage Action (decision + reason) | ⚠️ Partial | Needs case status changes (open → assessing → affects us → closed) and committee outcome |
| **App (React, slice 1–2)** | Morning Run: one-item cards, practice mode, Under the hood | ❌ Built for a daily inbox | Rethink after this document is agreed |
| **Monitoring** | Run log, source status, data checks | ✅ for WF6 | Shown only under the hood |
| **Cost** | 30-day numbers, per change, session calls | ✅ (boss) | Calibration per load (T5.5) |

---

## 7. What this changes (if you agree)

| Before | After |
|---|---|
| "Morning check" every day | **Open cases** as the home (what is waiting on me or others), with weekly recall check-in and quarterly signal review as events |
| Decision = one click | Decision = a **status change on a case**; the case keeps its history |
| Signals: 5 a day | Signals: **a review per FAERS quarter**, new and changed only |
| Committee report later | Committee report is a core output (WF4) |
| Drill-down dropped | Drill-down is the heart of signal investigation (E3) |

---

## 8. Questions to agree (my recommendation first)

| # | Question | My recommendation | Why |
|---|---|---|---|
| Q-A | Is the core unit a **case** (recall case, signal case) rather than a daily item? | **Yes** | Matches the 7-step recall process and the committee path [S6][S13] |
| Q-B | Recall: do we track all 7 steps, or only assess + close (with dates)? | **Assess + close, with dates; steps 3–6 as a simple checklist** | No inventory or messaging; still gives "time to close" for the report |
| Q-C | Signal rhythm: quarterly review when FAERS lands, not daily? | **Yes**, plus label changes (daily) re-opening cases | Our data only changes quarterly |
| Q-D | Are we a recall **first alarm** or a **cross-check + record**? | **Cross-check + record** | openFDA is weekly; hospitals get notices faster elsewhere |
| Q-E | Is the monthly committee report in scope for Demo 2? | **Yes, simple version** | It is how her work is judged; low build cost from case history |
| Q-F | Tasks for others (buyer pulls stock): in or out? | **Out for Demo 2** (a checklist on the case instead) | Needs a new object type and users we don't have |
| Q-G | Can we get **one real pharmacist** to read this document? | **Yes, if at all possible** | Every row above is research + persona, not an interview |

---

**Agreed 2026-11-25:** all seven as recommended (you: "Agree all 7"). Logged as [D059](../06-decisions/DECISIONS.md).

## 9. Next (agreed; in progress)
1. Update the decision log (new D-number for "case-based workflow") and the journey map v2.
2. **Screen inventory:** which screens each workflow needs and the path between them, still no visual design → [screen-inventory-v1.md](screen-inventory-v1.md) (draft)
3. Ontology changes for cases (R3 grows into a Case object), sized in hours.
4. Then UI design, tested against WF1–WF6.
