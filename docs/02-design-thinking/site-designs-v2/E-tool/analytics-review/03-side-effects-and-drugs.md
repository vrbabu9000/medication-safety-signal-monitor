# Analytics review 03 · Side effects, Drug page, Report

| | |
|---|---|
| **Date** | 2026-11-27 · prototype "today" = 2026-11-26 |
| **Lens** | PV SME view (pharmacovigilance: signal methods, FAERS quirks, label semantics) |
| **Stage** | Define → Ideate (proposals only; prototype not edited) |
| **Data** | Local run `foundry/tools/local_run/out/` + raw FAERS 2026 Q1/Q2 zips (OUTC, RPSR, INDI, DRUG) |
| **Scripts** | scratchpad only, not in repo (counting rule = `ontology_signals`: latest version, dup-suppressed out, ≥30-drug reports out, suspect = PS/SS/I) |
| **Tags** | **(M)** measured on local data today · **(E)** estimate or judgement |

---

## TL;DR
- The screens answer "what is flagged" well, but not "is this real, is it new, is it getting worse". The data to answer that is already in FAERS and mostly unused: **outcome codes, reporter type, sender, country, indication**.
- Three things in today's data would mislead a reader if shown raw: (1) **sender names are split** ("NOVO NORDISK" vs "NOVO NORDISK A/S"), so "Top company share" for NAION is 68% shown vs **96% after merging** (M); (2) the **tramadol trio** (polyarthritis, inflammatory marker, electric shock) is the **same 10 reports from ~2 people** (M, person-key estimate); (3) the **as-of date leaks the future**: it uses quarter end, but the Q2 file was only published ~30 Jul 2026 (E, zip timestamp).
- Top must-haves (~14 h): sender merge, "serious share" and "reports · people (est.)" on every side effect, a per-drug small-multiple strip, and an as-of rule keyed to **file publish date**.

---

## 1. Quick read of the screens as they are

| Screen | What it shows now | What works | Gap for "which drug, what kind, how often, trend" |
|---|---|---|---|
| **Side effects** (`#signals`) | 36 rows in 2 groups (FDA action / Quarterly review); detail: ≥N×, reports, top-company %, Jan–Jun; monthly bars; End Q1 vs End Q2; label check; read-with-care; decision | Clear queue; Q1→Q2 IC025 already there; "Read with care" is the right instinct | No seriousness, no reporter type, no duplicate hint, no drug filter or sort; "Top company share" uses unmerged names; trend tag on 6 monthly points is fragile |
| **Drug page** (`#drug/x`) | Recalls table, side-effect table, monthly bars + top 5 terms per month, last report, peak month, spike weeks | Top terms per month is the best "what popped up" answer in the app | Only one drug at a time, no comparison; no "who reports" or "how serious"; spike month shows terms but not sender |
| **Report** (`#report`) | Recall tallies, side-effect tallies, minutes lines | Good committee output | Counts only; no per-drug line, no Q-on-Q change; no standard caveat line for the minutes |

---

## 2. FAERS field inventory (70,162 formulary cases, unique, current version) (M)

| Need | FAERS field (file) | Fill | Usable? | Notes |
|---|---|---|---|---|
| Seriousness / outcome | `outc_cod` (OUTC): DE death, LT life-threat, HO hospital, DS disability, CA congenital, RI intervention, OT other serious | **36%** of cases have ≥1 code | **Yes** | Blank = non-serious *or* not stated. Not in clean tables yet (raw only) |
| Reporter type | `occp_cod` (DEMO): MD, PH, OT, HP = health professional; CN consumer; LW lawyer | **41%** | Yes, with "Not stated" as a visible slice | 59% blank; semaglutide 73% blank (DQ45 batch is 92% blank) |
| Report source | `rpsr_cod` (RPSR) | **3%** | **No** | Too sparse |
| Occurrence country | `occr_country` (DEMO) | **93%** | Yes | Tramadol only 7% US (52% EU) — matters for a US hospital |
| Age | `age` + `age_cod` (DEMO) | **62%** | Aggregate bands only | Median and IQR per drug; suppress cells < 5 |
| Sex | `sex` (DEMO) | **80%** | Aggregate share only | |
| Sender | `mfr_sndr` (DEMO) | **100%** | Yes, after name merge | Name variants split one company in two |
| FDA got this version | `fda_dt` | 100% | **Time axis** (current) | |
| FDA first got the case | `init_fda_dt` | 100% | Yes for "follow-up of an old case" | 2,579 drug-cases first received > 1 year before this version |
| Event date | `event_dt` | **37%** | Only as a lag metric, never as the axis | DQ46 |
| Report type | `rept_cod` | 100% | Yes | 65% periodic (PER), 31% expedited (EXP), 3% direct (DIR) |
| Follow-up flag | `i_f_code` | 100% | Yes | Hydromorphone 52% follow-ups; semaglutide 15% |
| Role | `role_cod` (DRUG) | 100% | Yes | Primary suspect share: semaglutide 91%, tirzepatide 98%, morphine 35%, methadone 27%, tramadol 26% |
| Indication | `indi_pt` (INDI, joined on drug_seq) | 97% have a row | Yes, with care | **43%** say "Product used for unknown indication" |

---

## 3. Analytics catalogue (with real numbers)

Effort = Claude hours for the prototype (E). As-of: "prefix" = sum of weekly arrays up to the cut week; "snapshot" = value stored per published file.

### 3.1 Per-drug small multiples of weekly reports — **Keep**
- **Question:** which drug is moving, and when? **Fields:** `fda_dt`, suspect roles. **Chart:** 13 sparklines, one row each, shared x, **own y** (tirzepatide 38,259 vs exenatide 17 would flatten a shared y), spike weeks marked.
- **Numbers (M):** spike weeks by the existing rule (> 3× drug median, ≥ 50): semaglutide 20 Apr (7,725, 20.5×) and 27 Apr (2,195, 5.8×); liraglutide 16 Feb (480, 16×); fentanyl 8 Jun (320, 4.6×); buprenorphine 16 Mar, 1 Jun, 15 Jun (~4×); hydrocodone 19 Jan (3.2×).
- **As-of:** prefix. **PV caveat:** "Received", never "happened". **Effort:** 3 h.

### 3.2 Serious-outcome share per drug — **Keep (must)**
- **Question:** how bad are the reports? **Fields:** OUTC. **Chart:** 100% stacked bar per drug (Death · Hospital · Other serious · None stated).

| Drug | Serious % | Death % | | Drug | Serious % | Death % |
|---|---|---|---|---|---|---|
| tramadol | 95 | 20 | | buprenorphine | 57 | 15 |
| methadone | 94 | 30 | | dulaglutide | 60 | 2.1 |
| hydromorphone | 92 | 20 | | liraglutide | 57 | 1.3 |
| morphine | 90 | 31 | | semaglutide | 47 | 1.0 |
| fentanyl | 84 | 31 | | tirzepatide | 21 | 0.6 |
| oxycodone | 75 | 27 | | exenatide | 14 of 17 | — |
| hydrocodone | 74 | 40 | | | | |

- **As-of:** prefix (stacked weekly arrays). **PV caveat:** death in a report ≠ death caused by the drug; opioid deaths are often overdose or poly-drug. **Effort:** 3 h (add OUTC to clean step).

### 3.3 Reporter-type mix (HCP vs consumer vs lawyer) — **Keep, with "Not stated"**
- **Numbers (M), share of drug's cases:** dulaglutide **26% lawyer**, 30% consumer, 5% HCP; tirzepatide 37% consumer, 6% HCP; liraglutide 45% consumer; methadone 64% HCP; tramadol 55% HCP; morphine 50% HCP. Class: GLP-1 9% HCP / 27% consumer / 62% blank; opioid 45% HCP / 12% consumer / 41% blank.
- **Chart:** stacked bar per drug; on a side effect, same bar for its reports. **PV caveat:** lawyer share = litigation-stimulated reporting (dulaglutide event→FDA lag median **1,196 days**). **Effort:** 2 h.

### 3.4 One-sender share (batch detection, generalise DQ45) — **Adapt**
- Today's "Top company share" is wrong in two ways. **(a) Name split (M):** after merging variants, top sender share rises: semaglutide 69→**90%**, tirzepatide 60→**94%**, dulaglutide 45→**85%**. On signals: NAION 68→96%, semaglutide cyclic vomiting 74→98%, tirzepatide injection-site coldness 52→100%. **(b) Wrong baseline:** for a GLP-1, the maker sending 90% is normal. The batch test is **share in a week vs that drug's usual share**, plus volume.
- **Proposed rule (E):** flag a drug-week when volume > 3× median **and** one merged sender ≥ 80% **and** that sender's share is ≥ 1.3× its usual share. Generalises DQ45 and catches **fentanyl June: 244 "Anaesthetic complication neurological" reports, all MYLAN, all in June** (M) — a second batch nobody had noted.
- **As-of:** prefix. **Effort:** 3 h (merge table + rule + chip "Batch · 1 company").

### 3.5 Reports vs people (duplicate hint) — **Add (must)**
- **Question:** are these reports independent? **Fields:** existing `person_key` (age, sex, country, event date), counted, never shown per person.
- **Numbers (M):** tramadol polyarthritis / inflammatory marker / electric shock = **the same 10 reports, ~2 people**; methadone atelectasis / hyperammonaemia / EEG abnormal = 23 reports, 15 in all three, **~7 people**; hydrocodone and morphine "Gastric cancer" share 13 of 14 reports, ~5 people. 8 of the 36 shown signals sit in just 3 case series.
- **Chart:** figure `10 reports · ~2 people (est.)` + "Same reports as: …" link list. **PV caveat:** a person key is a heuristic; blanks merge strangers and typos split one patient. **Effort:** 3 h.

### 3.6 IC025 by quarter (new / rising / fading) — **Keep, but restrict**
- **Cumulative, 36 shown (M, hand count from `timeline.js`):** 22 rose ≥ 0.25, 6 flat, 4 fell (NAION 5.64→4.61, semaglutide early satiety 3.75→2.80, cyclic vomiting 5.23→4.69, dulaglutide malnutrition 4.49→4.13), 4 new in Q2 (3 methadone, buprenorphine cardio-respiratory distress).
- **Quarter-only, all pairs with ≥ 3 reports and IC025 > 0 (M):** 883 new, 588 fading, 548 steady, 122 rising, 150 falling. Too noisy to show: use only on the 1,069 ranked signals, and require ≥ 5 reports.
- **Distortion (M):** semaglutide "rising" terms are the April batch: Weight increased 948 of 1,266 Q2 reports, Hunger 479 of 597, Device leakage 331 of 599 came from it. GI terms "fall" because the batch swells the drug's denominator.
- **Chart:** slope chart Q1→Q2 per signal, with "batch-affected" marker. **Wording:** "Stronger vs other drugs" / "Weaker vs other drugs", never "worse". **Effort:** 2 h.

### 3.7 Top new terms this quarter vs last — **Adapt**
- **Numbers (M), ≥ 5 Q2 reports, 0 in Q1:** semaglutide 63 terms (top: product storage issue 77, injection site indentation 77); fentanyl 35 (anaesthetic complication neurological 244 — the MYLAN batch); oxycodone 30 (oligohydramnios 30, congenital CNS anomaly 16 — one pregnancy series likely); liraglutide 1 ("Recalled product administered" 54 — link to Recalls tab).
- **Adapt:** split **product/device/use-error** terms from **clinical** terms (the pipeline already buckets these). Show per drug, top 5, each with merged-sender share. **Effort:** 2 h.

### 3.8 Drug × side-effect heatmap — **Drop for main view; keep as Report appendix**
- 13 drugs × thousands of terms is unreadable; cells mix 38,259-case and 17-case drugs. If kept: rows = 36 shown signals' terms, columns = 13 drugs, cell = IC025 (not counts), blank when < 3 reports. **Effort:** 2 h. Could.

### 3.9 Time from event to FDA receipt — **Keep as a caveat badge, not a chart**
- **Median days (M, cases with full event date):** tirzepatide 34, buprenorphine 197, semaglutide 265, methadone 265, tramadol 266, morphine 374, fentanyl 662, oxycodone 744, hydrocodone 763, liraglutide 1,042, dulaglutide 1,196.
- **Use:** "Old events" chip when median lag > 365 d: the reports describe the past, not this quarter. Event date only 37% filled. **Effort:** 1 h.

### 3.10 Class comparison, opioids vs GLP-1 — **Keep, small**
- **Numbers (M):** GLP-1 61,261 cases, 29.9% serious, 0.8% death, 10.6% hospital; opioid 8,930 cases, 77.9% serious, 26.8% death, 25.4% hospital.
- **PV caveat:** different patients, indications and reporting cultures; this is a profile, never a "safer class" claim. **Effort:** 1 h.

### 3.11 Indication mix per drug — **Add (should)**
- **Numbers (M):** semaglutide T2DM 5,885 vs weight control + obesity 6,670; tirzepatide weight control 16,267 vs T2DM 2,263; unknown indication 43% overall.
- **Use:** drives the "Illness treated" check (e.g. liraglutide "Diabetic metabolic decompensation" is the disease). **Effort:** 2 h.

### 3.12 Per-signal analytics card (answers the user's four asks)
| Ask | Field shown | Source |
|---|---|---|
| Last reported | `Last report · 30 Jun` + "newest file · Q2 2026" | `TL.signals.last` |
| How often | `{n} reports · ~{p} people · {w} of 26 weeks` | weekly array, person key |
| Trajectory | Q1→Q2 slope + monthly bars; no forecast line | `asOfQuarter` |
| Expected vs unusual | `≥ {x}× vs other drugs` + label status + serious % vs drug's own serious % | IC025, OUTC |

---

## 4. Required PV caveats in tool wording (≤ 6 words, no our/we/you)

| Where | Label (on screen) | "?" popover (1–2 lines) |
|---|---|---|
| Every count | `Reports, not patients` | FAERS counts reports sent to FDA. No count of people taking the drug, so no rate |
| Every ≥N× | `Vs other drugs, not risk` | Disproportion vs all FAERS reports. Not proof the drug caused it |
| Spike / rising | `Received, not happened` | Date FDA got the report. Batches and news raise counts (stimulated reporting) |
| Lawyer / consumer share high | `Litigation or media reports` | Stimulated reporting: lawsuits and news raise reports without more harm |
| Reports vs people | `Possible duplicates` | Same age, sex, country, event date. Estimate only |
| Batch chip | `Batch · 1 company` | One company sent most reports that week |
| Death share | `Death reported, cause unknown` | Outcome on the report. Not assessed as drug-caused |
| Minutes footer (Report) | `FAERS: signal, not causation` | Standard line for committee minutes |

---

## 5. Fast as-of design

**Rule (E, fixes a leak):** "as of D" shows only data **published by D**, not data whose quarter ended by D. Today `sigAsOf` and `recvTo` use quarter end, so on 15 Jul 2026 the tool shows Q2 counts and IC025 that did not exist until ~30 Jul. Publish dates from zip timestamps (E): Q1 ≈ 28 Apr 2026, Q2 ≈ 30 Jul 2026. Store the true load date from `ontology_source_status` in Foundry.

| Piece | Design | Cost |
|---|---|---|
| One state | `asOf` in the URL hash (`#drug/semaglutide?asof=2026-07-15`), read by every tab; one chip "As of 15 Jul · Q1 file" in the header | 0 extra data |
| Known file | `fileAt(D)` = last FAERS file with publish date ≤ D | 2 dates |
| Counts | Per drug and per signal, weekly arrays already exist; add stacked arrays for outcome (4) and reporter (4); prefix sums once at load → O(1) per query | 13 drugs × 27 weeks × 9 ≈ 3,200 numbers (M arithmetic) |
| Signal strength | Snapshot per file (`asOfQuarter`) for **all 1,069 ranked signals**, not only today's 36, so signals that faded still appear on past dates (no survivor bias) | ~1,069 × 2 × 3 values; ~60 KB JSON (E) |
| Recalls | Unchanged (exact by report and end date) | — |
| Labels | "Label status: current version" note on past dates (not versioned yet) | — |

---

## 6. Prioritised list

| # | Item | Priority | Hours (E) |
|---|---|---|---|
| 1 | Merge sender names; recompute top share and batch rule (3.4) | Must | 3 |
| 2 | As-of keyed to file publish date, shared across tabs (5) | Must | 3 |
| 3 | Reports · people (est.) + "same reports as" links (3.5) | Must | 3 |
| 4 | Serious share on side-effect detail and Drug page (3.2) | Must | 3 |
| 5 | PV caveat labels and popovers (4) | Must | 2 |
| 6 | 13-drug small multiples on Drug page header (3.1) | Should | 3 |
| 7 | Reporter mix incl. lawyer and "Not stated" (3.3) | Should | 2 |
| 8 | Q1→Q2 slope with batch marker, ranked only (3.6) | Should | 2 |
| 9 | New terms per drug, clinical vs product (3.7) | Should | 2 |
| 10 | Indication mix (3.11) | Should | 2 |
| 11 | Event-lag "Old events" chip (3.9) | Could | 1 |
| 12 | Class profile (3.10) | Could | 1 |
| 13 | IC025 heatmap appendix on Report (3.8) | Could | 2 |
| | **Must 14 h · Should 11 h · Could 4 h** | | **29** |

## Next checks
- Confirm FAERS publish dates on the FDA page (zip timestamps are a proxy).
- Ask the pharmacist reviewer whether the tramadol trio and methadone trio are literature cases sent by many generic makers.
- Check why D023 did not fold the tramadol trio (likely blank fields in the person key).
- Assumptions: HCP = MD, PH, HP, OT; serious = any OUTC row; quarter-only IC025 uses each quarter's own background.
