# Case object: design and sizing v1

| | |
|---|---|
| **Date** | 2026-11-25 |
| **Stage** | Define → Ideate (no build yet) |
| **From** | [Screen inventory v1](../02-design-thinking/screen-inventory-v1.md) (7 of 9 screens need a Case) · [D059](../06-decisions/DECISIONS.md) · [Ontology walk-through](ontology-walkthrough-v1.md) · D057 R3 |
| **Approach** | [A031](../05-approaches/A031-case-object.md) · Decision **D060 (accepted 2026-11-25; spike C0 passed, see A031)** |
| **Diagram** | [49-case-object-v2.png](../diagrams/png/49-case-object-v2.png) · [PDF](../diagrams/pdf/49-case-object-v2.pdf) (v1 kept) |

---

## TL;DR
- **A new object type, MSSM Case**: one case per recall or signal she works on. It holds the current state and dates. Every step she takes is still written as a **Triage Decision**, which now links to its case. That gives one case with many steps.
- **Cases are opened by her, not by the pipeline.** "New" items on S2/S4 are recalls and signals that have no case yet. No pipeline change is needed, and rebuilds can't wipe a case.
- **Size: about 13 hours** (Claude ≈ 10.5, you ≈ 2.5). It **replaces D057 R3**, because the case links to Recall and Signal, so the recall-link problem goes away.
- **One unknown gates it:** can one Action on Developer Tier create *and* modify two objects (Case + Triage Decision)? It's a 1-hour spike, done first.

---

## 1. Three ways to hold a case (architect view)

| Option | How | Good | Bad | Verdict |
|---|---|---|---|---|
| **A. Grow Triage Decision** | Add state and dates to each decision row; the "current" state = latest row | No new object type | State is spread over rows; the monthly report must replay history; no single thing to link to, list or count | ❌ |
| **B. Pipeline creates cases** | A transform writes one case row per matching recall / strong signal per quarter; she edits them (edits on) | "New" cases exist without her | Rebuild risk: if a row leaves the pipeline (recall reclassified, rule change), her edits are orphaned. Every build re-indexes it (the cost lesson from D057) | ❌ |
| **C. She opens cases (Action-created)** ✅ | The case is created by her first step. "New" = Recall or Signal with no case, worked out in the app | Rebuild-safe (like Triage Decision today). Empty backing dataset, so near-zero indexing. One object to count for S1 and S7 | Lists S2/S4 need an app-side "has no case yet" join | **Recommend** |

## 2. MSSM Case: properties

| Property | Type | Set by | Why (screen) |
|---|---|---|---|
| `case_id` | string, UUID (key) | system | — |
| `case_type` | `recall` \| `signal` | open | S1 groups, S7 counts |
| `recall_number` | string, nullable | open | Link to Recall (S3) |
| `signal_key` | string, nullable | open | Link to Signal (S5) |
| `rxcui`, `ingredient_name` | string | open | Link to Drug; S8 lookup |
| `title` | string | open | One line in lists ("fentaNYL patch 25 mcg/h · Class I") |
| `severity` | `class_i` \| `class_ii` \| `class_iii` \| `strong_signal` | open | Colour + word + shape (E8) |
| `state` | `assessing` \| `in_progress` \| `watching` \| `waiting_committee` \| `closed` | each step | S1 groups, S6 |
| `assessment` | `affects_us` \| `not_us` \| `cant_tell` (recall) · `dismissed` \| `watch` \| `to_committee` (signal) | assess / decide | S3, S5, S7 |
| `last_reason` | string | each step | Shown on the case and in lists |
| `pulled_at`, `notified_at`, `replaced_at`, `returned_at` | timestamp, nullable | checklist tick | WF1 steps 3–6 (Q-B), S3 |
| `committee_outcome` | `no_action` \| `staff_alert` \| `guideline_change` \| `order_set_change` | committee step | S5, S7 |
| `faers_quarter` | string (e.g. `2025Q4`) | open (signal) | S4 "screened this quarter" |
| `data_version` | string (signal `evaluation_id` / recall last FDA report date) | each step | Re-open check (E10) |
| `opened_at`, `opened_by`, `closed_at` | timestamp / user | system | Time to close (S7), audit (S9) |
| `due_at` | timestamp | open, by rule | "Overdue" on S1. **Our rule, to check with a pharmacist:** Class I = 1 day, Class II = 7 days, Class III = 30 days, signal = 30 days |
| `reopen_reason` | string, nullable | re-open | S1 "re-opened", S6 |

The checklist is four date properties, not an array. Arrays hide structure and broke counts before (A010).

## 3. Links

| Link | Kind | Replaces |
|---|---|---|
| Case → Recall | many-to-one on `recall_number` | **D057 R3** (recall decisions linked to nothing) |
| Case → Signal | many-to-one on `signal_key` | — |
| Case → Drug | many-to-one on `rxcui` | — |
| Triage Decision → Case | many-to-one on new `case_id` | Triage Decision → Signal stays for the 2 old test rows |

## 4. Actions (all write a Triage Decision step too)

| Action | Moves state | Checks (Foundry validates) | Screen |
|---|---|---|---|
| **Open case** | — → `assessing`, or straight to `closed` (*Not us* / *Dismissed* at screening) | type + subject + reason required; one open case per subject (app check; Foundry can't enforce uniqueness, so this is an assumption to test) | S2, S4 |
| **Record assessment** | `assessing` → `in_progress` / `watching` / `waiting_committee` / `closed` | assessment value fits the case type | S3, S5 |
| **Tick checklist step** | stays `in_progress` | step ∈ pull/notify/replace/return; recall cases only | S3 |
| **Record committee outcome** | `waiting_committee` → `closed` or `watching` | outcome required | S5 |
| **Close case** | → `closed` | reason required; a recall marked *Affects us* needs all 4 ticks or a reason | S3, S5 |
| **Re-open case** | `closed` / `watching` → `assessing` | reason required (the app pre-fills what changed) | S1, S6 |

**Re-open is suggested, not automatic, in Demo 2.** The app compares `data_version` with today's Signal / Recall / Change Event and shows "changed since you decided". She confirms with one Action. Running this automatically (Foundry Automate) goes in the [roadmap](../09-roadmap/), not into pilot scope.

## 5. Sizing

| # | Task | Who | Hours |
|---|---|---|---|
| C0 | **Spike:** one Action that creates a Case *and* a Triage Decision (or modifies a Case and creates a step), applied via OSDK in practice mode on Developer Tier | Claude + you (Ontology Manager clicks) | 1 |
| C1 | ~~Seed transform~~ **Dropped (D060 v2): edits-only type, no transform** · was: Seed transform `compute_case_seed` (empty schema), plus `case_id` on the triage seed; build | Claude | 0.75 |
| C2 | Ontology Manager: Case object type, 23 properties, 3 links + Triage Decision → Case | Claude drives, you approve the save | 2 · **done 2026-11-25** |
| C3 | The other 5 Actions with value checks and submission rules | Claude | 2.5 |
| C4 | New SDK version + `npm install` | you | 0.5 |
| C5 | App data layer: read cases, "no case yet" lists for S2/S4, re-open check, roll-up for S7 | Claude | 3 |
| C6 | Test: one full recall lifecycle and one signal lifecycle in practice mode, then one saved test case each; check counts in Foundry SQL | Claude | 1.5 |
| C7 | Cost check: indexing and query compute for the Case lines after 2 days (Resource Management) | Claude | 0.5 |
| C8 | Docs: A031, D060, diagram, walk-through update | Claude | 1 |
| | **Total** | Claude ≈ 10.5 · you ≈ 2.5 | **≈ 13** |

Guess, not measured. The biggest uncertainty is C0/C3. If multi-object Actions are not allowed, the fallback is two Actions called one after the other from the app (+1 h, and less safe: a step can be saved without its case update).

## 6. Cost (expected, to be measured in C7)
- **Indexing:** the backing dataset is empty and never rebuilt, so we expect it to be close to zero. But Triage Decision cost **405 compute-s in 30 days with 2 rows**, and we never explained why (edits indexing?). C7 measures Case against that. If it repeats, it's a fixed cost per edited type, and it goes in the cost model.
- **Queries:** expected volume is tens of cases per month. S1 needs 1 aggregation; S2/S4 need cases + recalls/signals (2 calls).
- **At scale:** cases grow with her work, not with data size (about 50–100 per month for one hospital). This is the cheapest type to scale.

### C7 result (2026-11-28, measured, read only)
| Type | 10–27 Nov | Indexing | Queries + Actions |
|---|---|---|---|
| MSSM Case | **157** compute-s | 114 | 43 |
| MSSM Triage Decision | 181 | 111 | 70 |

Not close to zero. Indexing runs when Actions write (C6 saved 12 steps on 26 Nov). Quiet days cost ≈ 0. Rule for the cost model: ≈ 110 compute-s per edited object type per day with edits (one window, so "likely"). Real use (a few cases a week) ≈ 2 types × 110 × edit days.

## 7. Persona check
- 🏗️ **Architect:** C keeps the rule we already defend: *people write only through Actions, pipelines never hold her work*.
- 🩺 **PV SME:** `data_version` on every step means a decision always points at the evidence she saw. The same idea as the rule in the Signal key.
- 💊 **Safety officer:** "Overdue" depends on `due_at` rules we invented. Ask a real pharmacist (Q-G).
- 🛡️ **Compliance:** no PHI. Reasons are free text, so the app warns her not to type patient details. Practice mode stays the default.
- 🧐 **Evaluator:** the risk is scope. 13 h is the biggest single M5 piece. If time runs short, cut first: C7 → re-open check → committee outcome Action.

## 8. Questions for you (recommendation first)
| # | Question | Recommend |
|---|---|---|
| C-A | Option C (she opens cases; no pipeline-created cases)? | **Yes** |
| C-B | D060 replaces D057 R3? | **Yes** |
| C-C | `due_at` rules (Class I 1 day, II 7, III 30, signal 30) as a placeholder until a pharmacist checks them? | **Yes**, labelled "our assumption" on screen |
| C-D | Start with spike C0 now? | **Yes**: 1 hour, and it decides the Action design |
