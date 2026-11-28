# Timeline data v1 (design E)

| | |
|---|---|
| **Date** | 2026-11-27 |
| **Stage** | Prototype (local data only; no Foundry build) |
| **For** | Design E timeline: date scrubber, clickable spikes, report counts over time per drug and per side effect |
| **Script** | [tools/timeline/timeline_export.py](../../tools/timeline/timeline_export.py) → [E-tool/timeline.js](../02-design-thinking/site-designs-v2/E-tool/timeline.js) (`window.TL`) |
| **Data issues** | DQ45 (one-sender batch spike), DQ46 (event date blank, 5 off-quarter dates) in the [register](../07-data-quality/data-issues-register.md) |

---

## TL;DR
- **Grain: month of FDA receive date** (Jan–Jun 2026, 6 months), with weekly counts too (27 weeks). Day-level dates exist, so weeks are honest. Quarter is kept for "as of" maths.
- **Only two FAERS quarters exist** (2026 Q1, Q2). FAERS (the FDA's adverse event report database) is published quarterly, about 2 months after the quarter ends. So "10 days back" changes **recalls only**; FAERS looks the same.
- **Totals check out:** every drug's monthly sum equals the case count the signal pipeline uses (e.g. semaglutide 20,892, morphine 1,726). All 36 signals in `data.js` matched; counts equal `n`; the full-window IC025 equals the shown value (NAION 4.61, x 24).
- **Foundry cost (estimate): ~95 compute-s per FAERS load**, about 7% on top of a FAERS load (~1,341 compute-s). No LLM cost.

---

## 1. What the data holds

| Field | Fill | Use |
|---|---|---|
| `fda_dt` / `fda_date` (FDA got this version) | 100%; all in the quarter's months except 5 cases (Dec 2025) | **Time axis** |
| `init_fda_dt` (FDA first got the case) | 100%; goes back to 2015 for follow-ups | Not used (would scatter cases into years we hold no files for) |
| `event_dt` (when the reaction happened) | **42%** (blank on 461,219 of 792,346) | Not used |
| `quarter` (file it came from) | 100% | "As of quarter" windows |

The 13 formulary drugs are all present (exenatide is thin: 17 cases).

## 2. Counting rule (same as `ontology_signals`)
1. One row per `caseid`, **latest version wins** (D022). Cases flagged `dup_suppressed` are dropped (D023 person-key fold).
2. Reports listing **30 or more drugs** (mass polypharmacy) are left out of the main count; their number is kept as `massReportsLeftOut` (D023 v2).
3. A drug's report = a case with that ingredient as a **suspect** (concomitant never counts, D021).
4. A signal's report = a case with that drug **and** that exact reaction term. Keys match `data.js` by `slug(drug + "-" + term)`.

## 3. What `window.TL` contains

| Part | Content |
|---|---|
| `periods` / `weeks` / `quarters` | Month labels, Monday-of-week labels, quarter labels |
| `drugs[d]` | `reports` (per month), `weekly`, `byQuarter`, `total`, `lastReport`, `massReportsLeftOut`, `topTermsByMonth` (top 5 terms per month: the "what happened in this spike" answer) |
| `signals[key]` | `reports`, `weekly`, `total`, `first`, `last`, `asOfQuarter` (n, IC025, x for the window up to that quarter) |
| `recalls` | `byMonth` (report month) and `items` (start, report, end) for the 25 recalls shown |
| `notes` | Source, basis, caveats, clamped dates, unmatched keys (none) |

## 4. "As of a past date": what is honest

| Thing | Can we show it for a past date? | How |
|---|---|---|
| **Recalls open on date D** | **Yes, exactly** | Open if `report ≤ D` and (`end` is empty or `end > D`). All 25 shown are "Ongoing" today, so none has an end date yet. Status changes in between are not kept by openFDA |
| **Report counts up to D** | **Yes** | Sum the months/weeks up to D |
| **Signal strength (IC025, "x times")** as of a quarter | **Yes, cheaply, approximate** | The 2x2 table needs 4 counts per window (a, drug cases, term cases, all cases); all come from the same clean tables. One local pass takes ~6 s. Approximate because a case first sent in Q1 and updated in Q2 counts in Q2 only (26,681 cases were replaced in Q2, from the incremental log) |
| Signal strength, exact | Yes, but needs a rerun | Rerun clean + signals on the quarter files up to that quarter. Raw files are kept per quarter, so it is possible |
| Label status as of a date | **No** (not yet) | We keep only current label versions in the check. Not shown |
| Her decisions and case history | **Only from real Triage Decisions** | Never invent history. The timeline shows decisions only where a Triage Decision row exists |
| "What changed" for a past day | Only for days we ran the pipeline | `ontology_change_events` holds the days we built; other days have nothing to compare |

Example: NAION on semaglutide was IC025 5.64 (x 50, 198 reports) at the end of Q1 and 4.61 (x 24, 394 reports) at the end of Q2. More reports from other drugs too, so "x" fell while the count doubled. The UI must say "stronger / weaker vs other drugs", not "worse".

## 5. Cost in Foundry (estimate, not measured)

Proposed transform `ontology_timeline`: reads `clean_faers_cases_current`, `clean_faers_drug_reaction`, `clean_faers_case_reactions` (filtered to signal terms); writes one small dataset (~2,000 rows: drug or signal × month). Recalls "as of" is done in the app from Recall object dates, so recall pulls do **not** trigger it.

| Measured neighbour (ledger 2026-11-26) | Reads | Compute-s per job (median, range) |
|---|---|---|
| `ontology_signals.compute` (9 jobs) | same 3 clean tables + labels | 94 (69–363) |
| `ontology_changes.compute_changes` (6 jobs) | ontology outputs | 79 (55–106) |
| `clean_faers.compute_faers` (3 jobs) | raw quarter files | 169 (166–171) |
| `ontology_objects.compute_recalls` (6 jobs) | small tables | 23 (15–30) — the floor for any job |

| Estimate | Compute-s | Basis |
|---|---|---|
| **First build** | **~95** (range 70–140) | Same reads as `ontology_signals`, less work (no label text match). Assumption |
| **Per FAERS load** (quarterly) | **~95** | Full recompute. Output is tiny, so incremental saves little; and "latest version wins" moves old cases between months, so an append-only incremental would be wrong |
| Per recall / label / RxNorm load | 0 | Not an input |
| Share of a FAERS load | ~7% | FAERS load ripple today ~1,341 compute-s ([ripple_cost.md](../../tools/m2_cost/out/ripple_cost.md)) |
| Share of the whole ledger | <1% | 14,095 compute-s over 121 jobs, 4–18 Nov |
| Per year | ~380 | 4 quarterly loads |
| LLM cost | 0 | No AI step |

Once built, log the measured number in [docs/08-optimization-log/](../08-optimization-log/) against this estimate.

## 6. Caveats the UI must carry
- **Receive date, not event date.** A jump can be a late batch of old cases. Example (DQ45): semaglutide April 2026 = 11,014 cases, 97% from one sender, 8,240 on 3 days.
- **Stimulated reporting.** News, lawsuits and label changes cause waves of reports. A rise is a prompt to look, not proof of harm.
- **Duplicates.** The fold (D023) removes many but not all repeat filings of one patient.
- **Reports, not rates in people.** No count of people taking the drug. "Rate" here means reports per month.
- **Reporting lag.** No FAERS data after June 2026. Q3 2026 is due around late November.
- **Trajectory, not forecast.** Show the last months' direction ("up 3 months in a row"); never project forward.
