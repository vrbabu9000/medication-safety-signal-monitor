# Analytics review 02 · Recalls and Changes tabs

_Proposal only. Nothing in the prototype was changed. 🔧 Data Engineer view. Design-thinking stage: **Ideate → Prototype**._
_Written 2026-11-27. Prototype "today" = 2026-11-26._

**TL;DR**
- Both tabs are lists, not analytics. Recalls has no chart of its own. Changes is typed by hand (4 fixed lines).
- **The as-of date is wrong for past dates.** It only knows the 25 recalls open today, so it never shows recalls that were open then and closed since.
- Real data supports a baseline: **2019–2026, the 13 drugs get a median of 2 recall numbers a month (p90 ≈ 12), but only 1 recall event a month (p90 3).** Spikes are almost always one compounder recalling many products at once.
- Recommendation: ship all 900 recall intervals + precomputed month counts, then add one "expected range" chart per tab.

**Measured vs estimated.** Every number in sections 2–3 was **measured** by [scripts/recall_baseline.py](scripts/recall_baseline.py) on the full openFDA enforcement file (18,010 records, `meta.last_updated` 2026-10-14) and on `foundry/tools/local_run/out/` (build of 2026-11-05). Hours in section 5 are **estimates**. Anything else marked _guess_.

---

## 1. Quick read of the tabs as they are

| Tab | What renders (index.html) | Data used | Analytics today | As-of date |
|---|---|---|---|---|
| Recalls | `renderRecalls()`: queue bar (unread / reviewed / decided), Class I/II/III filter, list grouped by class, detail with FDA record, formulary match, decision buttons, checklist | `window.RECALLS` (25 rows) | None on the tab. The only recall chart is `renderTrend()` on Overview: 12 bars by report month, Dec 2025–Nov 2026 | Not read by this tab |
| Changes | `renderChanges()`: "Since last data pull" (3 fixed counts), "Cases to re-open" (3 fixed zeros), timeline of 4 hard-coded lines | Strings in code. `ontology_change_events` is **not** used | None | Not read by this tab |
| Timeline (A040) | `openOn(D)`: recalls with `report <= D` and no end or `end > D` | `TL.recalls.items` = the same 25 rows, `end` always null | Open count on a date | **Survivor bias**: past dates miss every recall closed since |

What the 25 are: the Ongoing recalls whose text holds an NDC that matches a formulary product (`ontology_link_recall_product`). The pipeline holds **900** recalls that name one of the 13 ingredients (126 Ongoing). So the tab is a narrow, correct work queue, but too thin for trends.

Wording bug found on Overview: `NATIONWIDE = 126` shows as "of 126 active · US". 126 is the Ongoing count **for the 13 ingredients**, not the US. The whole file has **2,764** Ongoing drug recalls (14 Oct). Proposed DQ47 below.

## 2. Data inventory

### 2a. Recalls (`ontology_recall_recalls` = `clean_recalls_current`, 900 rows; raw file 18,010 rows)
| Field | Present | Format / values | Notes |
|---|---|---|---|
| `report_date` | 900/900 | ISO date (raw: YYYYMMDD) | Date FDA published it in the weekly Enforcement Report. Best "known from" date |
| `recall_initiation_date` | 900/900 | ISO date | Firm started the recall. Always ≤ report_date (0 violations) |
| `center_classification_date` | 900/900 | ISO date | FDA set Class I/II/III. Median 8 d before report_date |
| `termination_date` | 767/900 | ISO date or null | Null for all Ongoing **and all 7 Completed** |
| `status` | 900 | Terminated 767 · Ongoing 126 · Completed 7 | Only the **current** status is kept |
| `classification` | 900 | Class I / II / III | Current class only; no history |
| `recalling_firm`, `reason_for_recall`, `product_description`, `code_info`, `product_quantity`, `distribution_pattern`, `voluntary_mandated` | yes | free text | Reason needs a category rule (3e) |
| `event_id` | yes | string | **One event = many recall numbers.** Key for honest counts |
| `search_ingredient` | yes | one of 13 | How the row was found (API search) |
| `n_matched_products` | yes | 0 or 1 | 85 of 900 match a formulary NDC |
| `source_last_updated`, `retrieved_at` | yes | dates | Freshness |

Prototype `window.RECALLS` keeps only `id, cls, drug, firm, short, why, product, reason, report, start, qty, status, matched`. It drops `termination_date`, `center_classification_date` and `event_id`, which the analytics below need.

### 2b. Changes and labels
| Dataset | Rows | Date / version fields | Notes |
|---|---|---|---|
| `ontology_change_events` | 2,898 | `event_date`, `detected_at` | Types: recall `reported` 900 · recall `terminated` 767 · label `version_effective` 1,231. All `found_by = source_date`; all `detected_at` = one build (2026-11-05). No `snapshot_diff` events yet (needs a 2nd build) |
| `ontology_change_snapshot` | 4,083 | none (fingerprints) | recall `status|classification` 900 · label `spl_version` 1,231 · signal 1,952. Basis for future class/status change events |
| `ontology_label_labels` / `clean_label_versions` | 1,321 | `effective_date` (ISO), `spl_version` (int), `published_date` (text "Jan 12, 2024") | **One row per setid = latest version only.** No version history. 2 rows lack effective_date |
| `clean_label_product_map` | — | `effective_time` (YYYYMMDD), `spl_version` | Same latest-only view |

## 3. Analytics catalogue

Scopes used below. **Scope A** = recalls that name one of the 13 ingredients (pipeline search; 893 in the file, 416 reported 2019-01 to 2026-09). **Scope B** = recalls matched to a formulary NDC (61 in the same window). Months = report_date month, 93 full months.

### 3a. Multi-year baseline (measured)
| Series (2019-01 → 2026-09) | Median / month | p75 | p90 | Max | Months with 0 |
|---|---|---|---|---|---|
| All 13 · recall numbers (A) | 2 | 5 | 11.8 | 52 | 20% |
| All 13 · recall **events** (A) | 1 | 2 | 3 | 6 | 20% |
| Opioids · numbers / events | 1 / 1 | 3 / 2 | 8 / 3 | 52 / 6 | 29% |
| GLP-1 · numbers / events | 0 / 0 | 1 / 1 | 2.8 / 1 | 13 / 2 | 73% |
| Class I · numbers | 0 | 0 | 0.8 | 11 | 89% |
| Class II · numbers | 1 | 4 | 8.8 | 52 | 30% |
| Class III · numbers | 0 | 0 | 1 | 6 | 81% |
| Formulary NDC match (B) | 0 | — | 2 | 6 | 59% (55 of 93) |

Last 24 months (2024-10 → 2026-09), the better "expected range" today: all 13 median 2, p90 8 (events: 1.5 / 2); opioids 1 / 2; GLP-1 0.5 / 7.7.

Per year, scope A (numbers · events · Class I): 2019 84·19·2 · 2020 47·16·0 · 2021 38·12·12 · 2022 44·17·4 · 2023 82·21·0 · 2024 35·12·3 · 2025 49·17·1 · 2026 (to Sep) 37·17·1.
**Mix shift:** GLP-1 went from 0 (2019–20) to 35 of 49 in 2025 and 22 of 37 in 2026 (mostly semaglutide 21+18, tirzepatide 14). Opioid recalls fell from 84 (2019) to 14 (2025). So one pooled baseline would hide this; show per class.

Per drug, 2019–2026/09 (recall numbers; months with any of 93): fentanyl 159 (37) · hydromorphone 70 (20) · morphine 68 (23) · semaglutide 54 (19) · tirzepatide 21 (8) · buprenorphine 18 (14) · oxycodone 10 (8) · hydrocodone 8 (7) · tramadol 7 (6) · liraglutide 4 · dulaglutide 3 · methadone 2 · exenatide 1.

Biggest months are single events: Dec 2019 52 (QuVa 27, 2 events) · Aug 2023 31 (Central Admixture 29) · Jan 2020 25 (Assurance Infusion, 1 event) · Oct 2023 23 (Central Admixture, 1 event). **Rule: the baseline band should count events; numbers go in the tooltip.**

### 3b. Time-to-classification and time-open (measured, report 2019+)
| Measure | Class I | Class II | Class III | All |
|---|---|---|---|---|
| Initiation → classification, median / p90 (d) | 80 / 308 (n 23) | 21 / 94 | 19 / 27 | 21 / 94 |
| Classification → report, median / p90 (d) | | | | 8 / 12 |
| Initiation → report, median / p90 (d) | | | | 29 / 106 |
| Initiation → termination, median / p90 (d) | 1,046 (n 18, mostly 1 event) | 545 / 1,104 | 322 / 1,283 | 545 / 1,104 |
| Ongoing now: age median / p90 (d) | | | | 453 / 1,253 · 29 of 116 > 2 years |

Open-at-month-end stock (scope A, Completed-without-date excluded): ~70–115 most of the time; 2025-07 low 52; 2026-09 **115** (GLP-1 70, Class I 6). Median 1.5 years open means "open" ≠ "new". The tab should split **new this month** from **still open**.

### 3c. Changes baseline (measured)
| Event type | Last 12 months (Nov 25 → Oct 26) | 2019–2026/09 median / p90 per month |
|---|---|---|
| Recall reported (A) | 57 · monthly 8,1,4,1,6,2,8,1,0,12,3,11 | 2 / 11 |
| Recall terminated (A) | 4 | 1 / 12 |
| Label version effective (latest only) | 446 · monthly 11,54,41,37,37,57,52,62,44,24,11,16 | 5 / 26 (biased low for older years) |

### 3d. Label change rate per drug (estimated from measured shares)
Only the latest version is stored, so "versions per year" can't be counted. Proxy: share of a drug's labels whose latest version took effect in the 12 months to 5 Nov, turned into a yearly rate with λ = −ln(1 − share) (assumes updates arrive at random; _estimate_).

| Drug | Labels (setids) | Updated ≤ 12 m | Share | ≈ Updates / label / yr |
|---|---|---|---|---|
| buprenorphine | 125 | 87 | 70% | 1.19 |
| hydromorphone | 39 | 22 | 56% | 0.83 |
| liraglutide | 23 | 12 | 52% | 0.74 |
| methadone | 55 | 28 | 51% | 0.71 |
| morphine | 100 | 47 | 47% | 0.63 |
| semaglutide | 9 | 4 | 44% | 0.59 |
| oxycodone | 259 | 90 | 35% | 0.43 |
| fentanyl | 32 | 11 | 34% | 0.42 |
| hydrocodone / tramadol | 347 / 227 | 82 / 54 | 24% | 0.27 |
| dulaglutide | 7 | 1 | 14% | 0.15 |
| tirzepatide | 8 | 8 | 100% | n/a (all in 2026; cause not checked) |
| exenatide | 0 | 0 | — | **no labels linked** (DQ51) |
| **All** | 1,231 | 446 | 36% | **≈ 0.45** → ≈ 37 label changes / month expected |

True counts need DailyMed `/spls/{setid}/history.json` (1 call per setid, ~1,231 calls).

### 3e. Catalogue
Effort = prototype hours (estimate). "As-of" = what the item shows with date D chosen.

| # | Tab | Question it answers | Fields | Chart | At as-of D | Effort |
|---|---|---|---|---|---|---|
| R1 | Recalls | "Is this month normal?" | report_date, event_id, drug class | 24-month bars (events) + shaded median–p90 band (2019+) + "this month" label: `3 · Recall events · Nov` / `Typical 1–3` | Bars stop at D; band uses months < D only | 3 h |
| R2 | Recalls | "How many open, and since when?" | report_date, termination_date, cls | Step line: open stock at month end, Class I strip under it | Value at D; list = open on D | 2 h |
| R3 | Recalls | "Which drugs are hit?" | drug, report_date | Drug × month heatmap (13 × 24), cells = events | Columns ≤ D; highlight D's month | 3 h |
| R4 | Recalls | "Why are drugs recalled?" | reason_for_recall → category | Horizontal bars, 2019+, split opioid / GLP-1 | Count reports ≤ D | 2 h |
| R5 | Recalls | "Is this one slow to close?" | initiation, termination, cls | Row badge `▲ Open 3.4 y · > p90`; detail: dot on time-open distribution | Age computed at D | 2 h |
| R6 | Recalls | "When will FDA classify?" | initiation, center_classification_date | Detail tile `Classified 21 d · typical 21` | Class hidden if classification > D | 1 h |
| R7 | Recalls | "Who is recalling?" | recalling_firm, event_id | Top 10 firms bar (events and numbers) | ≤ D | 1 h |
| R8 | Recalls | "New vs still open" | report_date, termination_date | Two KPI tiles: `2 · New this month` / `23 · Still open` | Relative to D | 1 h |
| C1 | Changes | "How much changed this month?" | event_date, entity_type, change | Stacked monthly bars (recall reported / terminated / label) + band | Bars ≤ D; "since" = (D−1, D] | 3 h |
| C2 | Changes | "What changed since yesterday?" | event_date, detected_at, found_by | Generated list from `ontology_change_events`, grouped by type, linked to source | Events with date ≤ D, newest first | 3 h |
| C3 | Changes | "Which drug's label moves most?" | label events, setid count | Bar: updates / label / yr per drug (3d) | Rate over 12 m before D | 1.5 h |
| C4 | Changes | "Does a past decision need a second look?" | snapshot diff (class, status, spl_version) vs triage date | 3 counters, real not fixed zeros | Diffs ≤ D vs decision date | 3 h (needs 2nd build) |
| C5 | Changes | "Is change volume unusual?" | label events per week | Sparkline + p90 line; ▲ when week > p90 | Weeks ≤ D | 1 h |

Proposed on-screen labels follow [UI-COPY-RULES](../UI-COPY-RULES.md): `Typical 1–3 / month`, `New this month`, `Still open`, `Open > p90`, `Label changes · Nov`. Long text goes in "?".

## 4. Fast as-of design

**Rule (point in time, no hindsight).** On date D a recall counts as known if `report_date ≤ D`, open if also `termination_date` is null or `> D`, and its class shows only if `center_classification_date ≤ D`. Use report_date, not initiation date: the officer could not know before FDA published it (median gap 29 d).

**Precomputed outputs** (proposed Foundry transforms, incremental on new recall/label rows):
| Dataset | Grain | Size (est.) | Feeds |
|---|---|---|---|
| `recall_open_intervals` | 1 row / recall_number: known_from, classified_on, closed_on, cls, event_id, drugs[], scope A/B, reason_cat | 900 rows | R2, R5, R6, list at D |
| `recall_month_counts` | month × drug × class × scope: reported (numbers, events), terminated, open_at_end | ~13×3×2×95 ≈ 7.4k rows | R1, R3, R8 |
| `recall_baseline` | class × scope × window (2019+, 24 m): median, p75, p90 | ~30 rows | R1 band |
| `change_month_counts` | month × drug × type | ~13×3×95 ≈ 3.7k rows | C1, C3, C5 |
| daily open series (prototype JSON) | 1 value / day 2019-01-01 → 2026-11-26 | 2,887 values, **12 KB** (measured) | Timeline scrubber |

**Measured query cost (Python, 900 intervals, 2,887 days):** naive scan of every day 63 ms; sorted start/end arrays with binary search 0.8 ms; one date 21 µs. At pilot size the browser can compute as-of live. The precompute matters in the Foundry app, where each date change would otherwise be an Ontology aggregation round trip (_not measured_). When built, log before/after in `docs/08-optimization-log/`.

**Gaps that limit as-of truth:** class and status history are not stored (only current). From the 2nd daily build, `ontology_change_snapshot` diffs give history going forward only. The 7 Completed recalls have no end date (treat as closed at `source_last_updated`, flagged).

## 5. Prioritised list

| # | Rating | Item | Hours (est.) |
|---|---|---|---|
| 1 | Must | Fix as-of survivor bias: export all 900 intervals (with termination_date, classification date, event_id) to `TL.recalls`; keep the 25 as the work queue | 2 |
| 2 | Must | Fix "of 126 active · US" → `of 126 active · 13 drugs` (or real US count 2,764) | 0.5 |
| 3 | Must | Changes tab built from `ontology_change_events`, filtered by as-of D (C2) | 3 |
| 4 | Must | R1 monthly recall events + median–p90 band, per class | 3 |
| 5 | Must | C1 monthly change bars + band | 3 |
| 6 | Should | R8 new vs still open tiles · R2 open-stock line | 3 |
| 7 | Should | R3 drug × month heatmap (quick "which drugs") | 3 |
| 8 | Should | R5/R6 time-open and time-to-class badges | 3 |
| 9 | Should | R4 reason categories (regex v1; "Other" = 37 of 416 shown) | 2 |
| 10 | Should | Precompute datasets in Foundry (section 4) + timing in optimization log | 5 |
| 11 | Could | C4 real "Cases to re-open" counters (after 2nd build) | 3 |
| 12 | Could | DailyMed history pull for true label versions / yr (C3 exact) | 4 |
| 13 | Could | R7 top firms · C5 weekly sparkline | 2 |

Must total ≈ 11.5 h · Should ≈ 16 h · Could ≈ 9 h.

## 6. Proposed data issues (for the register; not added yet)
| ID | Issue | Why it matters |
|---|---|---|
| DQ47 | "of 126 active · US" is the 13-ingredient count, not US (2,764) | Misleads the manager reader |
| DQ48 | Timeline as-of uses only today's open recalls | Past dates undercount: on 30 Jun 2025 it shows 7; true open was 10 (scope B) or 51 (scope A) |
| DQ49 | Completed status has no termination_date (7 of 7) | Open interval end unknown |
| DQ50 | Labels keep latest version only | Label change rate is an estimate |
| DQ51 | Exenatide has 0 linked labels | Drug has no label check |
| DQ52 | One event = many recall numbers (up to 29 in a month) | Raw counts spike; baseline must use events |
| DQ53 | `published_date` is text ("Jan 12, 2024"); `spl_version` max 3,540 (methadone repackager) | Parsing and outlier risk |
| DQ54 | Reason text has no category; regex v1 leaves 9% "Other" | Category chart is approximate |

## 7. What to check next
1. Confirm the 126 / 2,764 wording with the Overview owner before the demo.
2. Re-run the script on the 5 Nov API pull to see the 10 pipeline-only recalls (Oct 2026) land in the band.
3. Ask the 💊 safety officer persona whether "events" or "recall numbers" is her unit.
