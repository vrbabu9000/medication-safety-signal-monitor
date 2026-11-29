# FAERS weekly view and drug analytics — can Foundry build it? (v1, 28 Nov 2026)

**TL;DR** — Yes, mostly. The weekly view, batch weeks, merged senders, reporter mix, people estimate and "new in Q2" use only datasets that already exist in Foundry. Two parts — **how serious** (outcomes) and **indications** — read raw FAERS text that no Foundry dataset cleans yet. The numbers were checked against the clean files and match. **Live Foundry check done (28 Nov): 8 of 8 counts equal** — the prototype's numbers are exactly what Foundry's own datasets hold.

## 1. Error check done (28 Nov, local, read only)
| Check | Result |
|---|---|
| Weekly sums = report totals, all 13 drugs | ✅ 13/13 equal (e.g. tirzepatide 38,259) |
| Independent recount of 4 spike weeks from the clean files (not the exporter) | ✅ semaglutide 20 Apr 7,725 (Novo Nordisk 7,676) · liraglutide 16 Feb 480 · fentanyl 8 Jun 320 · tirzepatide 2 Mar 1,198 |
| Spike weeks with one company < 80% (hydrocodone 49%, buprenorphine 67–79%) | ✅ shown as spikes, not batches: rule followed |
| Known approximation | Q2-file cases with an FDA date before April are placed in the first April week (clamp in `week_of`); a case's later version moves it to Q2 |

## 2. What each part needs
| Part on screen | Inputs | In Foundry today? |
|---|---|---|
| Reports per week, spike and batch weeks | `clean_faers_cases_current` (fda_date), `clean_faers_drug_reaction`, `clean_faers_case_senders`, `clean_drug_ingredients` | ✅ all 4 datasets exist |
| Merged sender names (B5) | `clean_faers_case_senders` + merge rule | ✅ data; rule is new code |
| Reporter mix, people estimate, US share, event-to-FDA lag | `clean_faers_cases_current` (occp_cod, person_key, occr_country, event_dt) | ✅ |
| New in Q2 | `clean_faers_drug_reaction` (quarter) | ✅ |
| How serious (death / hospital / other) | raw OUTC rows | ❌ in `raw_faers_quarter_files` zip only |
| Indications | raw DRUG + INDI rows (drug_seq join) | ❌ in the zip only |

## 3. Build — ✅ live in Foundry (28 Nov)
**Foundry check after the build (read only, SQL console, 0.7 s): 9/9 equal.**

| Check | Foundry | Expected |
|---|---|---|
| `clean_faers_case_outcomes` rows | 432,384 | 432,384 |
| `clean_faers_drug_indications` rows | 84,758 | 84,758 |
| `ontology_faers_drug_weekly` rows | 351 | 351 (13 × 27) |
| `ontology_faers_drug_profile` rows | 26 | 26 (13 × 2) |
| Σ weekly reports | 74,580 | 74,580 |
| Σ profile reports (all) | 74,580 | 74,580 |
| Spike weeks · batch weeks | 8 · 4 | 8 · 4 |
| Semaglutide, week of 20 Apr | 7,725 | 7,725 |

Committed and built by you in `pipelines_clean` (one "sync with remote" first: the VS Code workspace had committed to master).

### Local proof (before the build)
| Step | File (mirror) | Outputs | Local run | Status |
|---|---|---|---|---|
| F-A2 | [clean_faers_outcomes.py](../../foundry/pipelines/clean/clean_faers_outcomes.py) | `clean_faers_case_outcomes` (432,384 rows), `clean_faers_drug_indications` (84,758 rows) | 4 s | ✅ local · ⏸️ Foundry |
| F-A1 | [ontology_faers_analytics.py](../../foundry/pipelines/ontology/ontology_faers_analytics.py) | `ontology_faers_drug_weekly` (351 = 13 drugs × 27 weeks), `ontology_faers_drug_profile` (26 = 13 × q1/all) | 5 s | ✅ local · ⏸️ Foundry |
| F-A3 | [check_faers_foundry.py](../../tools/timeline/check_faers_foundry.py) | — | <1 s | ✅ **286/286 equal** vs the prototype |

What F-A3 found and fixed on the way:
- Indications first differed in 5 drugs by 1–3 reports: the prototype matched drug names by substring, Foundry exactly (D020). The prototype exporter now reads `clean_faers_drug_indications`, so both use D020.
- **Ties were random.** When two companies tie for top sender (or two indications tie), Python's set order picked one, so a name could change between runs (e.g. morphine "Interstitial lung disease": HIKMA or BAXTER, both 9%). Both now break ties A–Z; two runs with different hash seeds give identical output.
- Seriousness still comes from the raw OUTC text in the prototype and from `clean_faers_case_outcomes` in Foundry: equal on all 13 drugs.

### Original plan
1. **F-A1** new transform `ontology_faers_drug_weekly` (+ per-signal profile): port `tools/timeline/faers_analytics_export.py` logic, inputs = the 4 clean datasets. ≈ 2 h.
2. **F-A2** extend `clean_faers.py` with two outputs `clean_faers_case_outcomes` and `clean_faers_drug_indications` (parse OUTC, DRUG, INDI from the same zips it already reads). ≈ 2 h. Cost: one more pass over 2 zips on each FAERS load (≈ +50–100 compute-s, estimate).
3. **F-A3** equality check: Foundry output vs `faers.js` per drug and week (must be equal; same rule as A015 EXCEPT ALL = 0).

## 4. Live Foundry check — ✅ done 28 Nov (read only, dataset SQL console, 3.1 s, nothing saved)

| Check | Foundry | Prototype (local) | |
|---|---|---|---|
| `clean_faers_cases_current` rows | 792,346 | 792,346 | ✅ |
| `clean_faers_drug_reaction` rows | 373,522 | 373,522 | ✅ |
| `clean_faers_case_senders` rows | 792,346 | 792,346 | ✅ |
| `clean_drug_ingredients` rows | 13 | 13 | ✅ |
| Cases kept (not suppressed, < 30 drug rows) | 784,328 | 784,328 | ✅ |
| Semaglutide, week of 20 Apr | 7,725 | 7,725 | ✅ |
| … of which Novo Nordisk | 7,676 | 7,676 | ✅ |
| Tirzepatide, week of 2 Mar | 1,198 | 1,198 | ✅ |

So the weekly view can be built in Foundry from these datasets with the same result. What it does not prove: the outcome and indication parts (not in any Foundry dataset yet, F-A2).

### Plan used
Compare Foundry's own datasets with the local copies the prototype used:
- row counts of the 4 clean datasets;
- semaglutide, week of 20 Apr 2026: distinct cases in `clean_faers_drug_reaction` ⨝ `clean_faers_cases_current` (expect 7,725);
- top sender that week (expect NOVO NORDISK 7,676).
Tool: dataset preview / SQL in Foundry, read only. Nothing is built or saved.

## 5. Wired into the real app (28 Nov) — `/drugs` in Morning Run
- **Read path:** the public Datasets API `readTable` (CSV, named columns) on `ontology_faers_drug_weekly` (`ri.foundry.main.dataset.11ec8fdd-…`) and `ontology_faers_drug_profile` (`…12ffec3f-…`). Scope `api:use-datasets-read` was already granted for the ledger; **no Ontology or Developer Console change needed**.
- **Code:** [faers/rules.ts](../../apps/morning-run/src/faers/rules.ts) (CSV parser, drug model, serious share, insight line, Q1 weeks) + 4 tests · [faers/data.ts](../../apps/morning-run/src/faers/data.ts) (reader) · [Drugs.tsx](../../apps/morning-run/src/components/Drugs.tsx) (page) · route `/drugs`.
- **Live check (read only, your sign-in):** 351 + 26 rows read in 1.1–2.4 s; 74,580 reports (Q1 file 30,910); semaglutide 20,892 / ≈ 17,646 people / 47% serious / Novo Nordisk 90%, Q1 4,335 / 3,940 / 97% / 74.7% — all equal to the prototype. Detail: reason for use (type 2 diabetes 5,885 …), spike weeks 20 Apr 7,725 and 27 Apr 2,195 (batch).
- **Bug found + fixed:** the Q1 view showed Q2 batch weeks in the insight line; insight and spike list now use only the weeks in the chosen files (test added).
- **Later:** an Ontology object type would let Workshop and Actions use these rows; not needed for this screen.

