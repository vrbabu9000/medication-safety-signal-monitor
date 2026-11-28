# A031 — Case object (one case, many steps)

| | |
|---|---|
| **Date** | 2026-11-25 |
| **Design-thinking stage** | Define → Ideate |
| **Area** | Ontology |
| **Status** | Keep (D060 accepted after spike C0, 2026-11-25); build C1–C7 next |
| **Replaces** | A026 R3 (recall decision link) |

## What changed
| Before | Now | Why |
|---|---|---|
| A decision is one Triage Decision row, linked only to Signal; recall decisions link to nothing (R3) | New **MSSM Case** (state, assessment, checklist dates, committee outcome, data version, due/closed dates); every step stays a Triage Decision linked to its case | D059: the work is a case that runs for days or weeks; 7 of 9 screens need it ([screen inventory](../02-design-thinking/screen-inventory-v1.md)) |

## The idea in 3 lines
1. She opens a case with her first step (Action), so pipelines never hold her work and rebuilds can't wipe it.
2. "New" recalls and signals = those with no case yet, worked out in the app.
3. Six Actions move the state; each also writes a Triage Decision step with the data version she saw.

## How we tested it
**Spike C0 (2026-11-25, done):** a throw-away edits-only type *MSSM Case Spike* and an Action with 2 rules (create Case Spike; create Triage Decision with `subject_key` = the same generated id), called from the React app via OSDK. Validate-only → VALID; one real apply; read back both objects; deleted the spike case with its delete Action.

Still planned: spike C0 (one Action that creates/modifies two objects on Developer Tier), then a recall and a signal lifecycle in practice mode, then indexing cost after 2 days. Full design and sizing: [case-object-sizing-v1.md](../04-architecture/case-object-sizing-v1.md).

## Result
| Check | Result |
|---|---|
| One Action creates 2 objects on Developer Tier | ✅ added MssmCaseSpike `0a03f2d9-193e…` + MssmTriageDecision `335472b9-8865…` in one apply |
| Shared generated id | ✅ Triage `subject_key` = case id `0a03f2d9-193e-434d-9a76-913289f05588` |
| Called from our app (OSDK, no new npm install) | ✅ after adding resources + SDK 0.3.0 + fresh token; first try gave 404 on the old token |
| Object type with no backing dataset | ✅ allowed ("Continue without datasource") |
| Clean-up | Spike case deleted. Left: test Triage Decision `335472b9…` (no delete Action exists) and the spike type + 2 Actions: removed in the C2 Ontology save |

Fallback (two Actions in a row) not needed. Sizing: ≈ 13 h (Claude ≈ 10.5, you ≈ 2.5). Options A (grow Triage Decision) and B (pipeline-created cases) rejected, reasons in the sizing doc.

**C1/C2 (2026-11-25, saved):** MSSM Case built as an **edits-only** type (D060 v2): 23 properties (7 timestamps), links Case → Recall / Signal / Drug and Triage Decision → Case (on `subject_key`), Action Delete MSSM Case. Spike type and its 2 Actions removed. Left: test Triage Decision `335472b9…` (no delete Action on purpose; marked as test in C6). Diagram [49 v2](../diagrams/png/49-case-object-v2.png).

**C3 progress (2026-11-26):** Action **open-mssm-case** saved (you approved). Rule 1 creates MSSM Case (id = Unique Identifier 1, state = "assessing", opened_at = server time, opened_by = current user, rest from parameters); rule 2 creates the Triage Decision step (own id = Unique Identifier 2, subject_type = "case", subject_key = case id, decision = "opened", rationale = reason, evaluation_id = data version, server time + user). Required: case type, title, severity, rxcui, data version, due at, reason. Allowed: case type recall | signal; severity class_i | class_ii | class_iii | strong_signal. App computes `due_at` (Actions cannot do date maths). Action **record-mssm-case-assessment** saved (2026-11-26): modifies the case (assessment, state, last_reason, data_version) + creates a Triage Decision step (decision = assessment, subject_key = case id via object property). Allowed: assessment affects_us | not_us | cant_tell | dismissed | watch | to_committee; state in_progress | watching | waiting_committee (closing only via Close, which stamps closed_at). Action **tick-mssm-case-checklist-step** saved (2026-11-26, RID …d417bf2b): modifies the case (last_reason + all 4 checklist dates) + creates a Triage Decision step (decision = "checklist_tick", evaluation_id = the case's data_version). An Action cannot set just one of the four dates, so **the app must send all four** (new date for the ticked step, current dates for the rest). The Foundry session expired at Save; staged edits survived a sign-in in a new tab without reloading. Action **record-mssm-case-committee-outcome** saved (2026-11-26, RID …b6ad6370): modifies the case (committee_outcome, state, last_reason) + creates a Triage Decision step (decision = the outcome, evaluation_id = the case's data_version). Allowed: outcome no_action | staff_alert | guideline_change | order_set_change; state watching | in_progress. **Change from the sizing doc:** it cannot close the case (no conditional `closed_at` in rule-based Actions), so "committee says close" = this Action, then Close (2 app calls). Action **close-mssm-case** saved (2026-11-26, RID …60113fed): modifies the case (state = static "closed", closed_at = server time, last_reason) + creates a Triage Decision step (decision = "closed"). Inputs: case + reason, both required. **Change from the sizing doc:** no extra submission check for "Affects us needs 4 ticks or a reason": the reason is always required, so the rule always holds; the app warns about missing ticks. Blocking Close on an already-closed case is an app rule (button hidden). Foundry's own form pre-fills the reason from the case (our app always sends a new one). Action **re-open-mssm-case** saved (2026-11-26, RID …22dd8a00): modifies the case (state = static "assessing", reopen_reason and last_reason = the reason, data_version = the **new** version) + creates a step (decision = "reopened", evaluation_id = the new version). `closed_at` is kept; a later Close overwrites it, so "days to close" uses the latest close (assumption). **C3 done: 6/6 Actions saved.** **C4 done (2026-11-26):** app resources updated in Developer Console (+ MSSM Case, its 4 links, the 6 case Actions; − 3 deleted spike entries, also removed from resource restrictions; Delete MSSM Case left out on purpose), SDK **0.4.0** generated with generator 2.92.0 (not the offered 2.94.0, to match `@osdk/client` 2.93), `npm install` + fresh sign-in by you. Check page `/case-check` ([CaseCheck.tsx](../../apps/morning-run/src/components/CaseCheck.tsx)): count MSSM Case = 0 (674 ms), one Class I recall D-0708-2021 (250 ms), Open MSSM Case validate-only = **VALID** (287 ms); Morning Run home still loads. Gotcha: the Vite dev server kept a cached copy of SDK 0.2.0 ("no export MssmCase", blank page) until restarted with `--force`. **C5 done (2026-11-26):** app case data layer in `apps/morning-run/src/cases/`: [rules.ts](../../apps/morning-run/src/cases/rules.ts) (pure: due dates = our assumption, buttons per state, one open case per subject, tick keeps the other 3 dates, close nudge, home groups with overdue, re-open suggestion by data version, S7 month report with case ids behind every number) + [data.ts](../../apps/morning-run/src/cases/data.ts) (load cases, case steps, RxCUI by ingredient, data versions; wrappers for the 6 Actions, practice mode by default, "Not us"/"Dismissed" = assess then Close). 15/15 unit tests pass. Live check `/case-check` (read + validate only): 0 cases, 25 of 25 matched recalls and 36 of 36 strong signals have no case yet, home groups and month report empty as expected; opening a Class I recall case and a signal case both **VALID**. Assess / tick / committee / close / re-open need a real case to validate → C6. **C6 done (2026-11-26):** runner page `/case-lifecycle` ([CaseLifecycle.tsx](../../apps/morning-run/src/components/CaseLifecycle.tsx)); practice run (both opens VALID), then with your OK a **save run on test subjects** `TEST-C6-RECALL` / `TEST-C6-SIGNAL` (new rule `realCases`: screens and reports leave `TEST-` cases out). All 12 steps saved, 220–417 ms each. Read-back: recall case closed, **7 steps** opened → affects_us → 4 × checklist_tick → closed, **4 of 4 ticks kept** (tick re-sends all dates: proven); signal case closed, **5 steps** opened → to_committee → staff_alert → reopened → closed. `/case-check` after: 2 cases, 0 real; lists and month report unchanged. Left in Foundry on purpose: 2 closed test cases + 12 steps (audit records; no delete for steps). **C7 done (2026-11-28, read only):** 10–27 Nov, MSSM Case **157 compute-s** (114 indexing, 43 queries + Actions), almost all on 26 Nov, the C6 save day. Triage Decision 181 (111 indexing). So each type re-indexes when Actions write to it: ≈ 110 compute-s on a day with edits, ≈ 0 on quiet days. This explains Triage Decision's old 405 (several edit days). Cost model: ≈ 110 compute-s per edited type per active day (likely; one window). C7 done. App-side rules that Foundry does not enforce: Close/Re-open shown only for the right states, tick sends all 4 dates, committee "close" = 2 calls, `due_at` computed in the app.

## Verdict
Keep. D060 v2 built (C0–C2). Next C3: the 5 work Actions, each writing a Triage Decision step.

## Diagram (if structure changed)
[49-case-object-v2.png](../diagrams/png/49-case-object-v2.png) · [PDF](../diagrams/pdf/49-case-object-v2.pdf) (v1 kept: [png](../diagrams/png/49-case-object-v1.png))

## Persona check
- 🩺 PV SME: data version on every step keeps decisions tied to the evidence seen.
- 💊 Safety Officer: overdue rules (`due_at`) are our guess; needs a pharmacist.
- 🧐 Evaluator: biggest single M5 piece; cut order C7 → re-open → committee Action.
