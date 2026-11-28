# FAERS weekly view and drug analytics — can Foundry build it? (v1, 28 Nov 2026)

**TL;DR** — Yes, mostly. The weekly view, batch weeks, merged senders, reporter mix, people estimate and "new in Q2" use only datasets that already exist in Foundry. Two parts — **how serious** (outcomes) and **indications** — read raw FAERS text that no Foundry dataset cleans yet. The numbers were checked against the clean files and match. The live Foundry check (same counts in Foundry itself) is the next step.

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

## 3. Build plan (not started; your go)
1. **F-A1** new transform `ontology_faers_drug_weekly` (+ per-signal profile): port `tools/timeline/faers_analytics_export.py` logic, inputs = the 4 clean datasets. ≈ 2 h.
2. **F-A2** extend `clean_faers.py` with two outputs `clean_faers_case_outcomes` and `clean_faers_drug_indications` (parse OUTC, DRUG, INDI from the same zips it already reads). ≈ 2 h. Cost: one more pass over 2 zips on each FAERS load (≈ +50–100 compute-s, estimate).
3. **F-A3** equality check: Foundry output vs `faers.js` per drug and week (must be equal; same rule as A015 EXCEPT ALL = 0).

## 4. Live Foundry check (next step, read only, needs your sign-in)
Compare Foundry's own datasets with the local copies the prototype used:
- row counts of the 4 clean datasets;
- semaglutide, week of 20 Apr 2026: distinct cases in `clean_faers_drug_reaction` ⨝ `clean_faers_cases_current` (expect 7,725);
- top sender that week (expect NOVO NORDISK 7,676).
Tool: dataset preview / SQL in Foundry, read only. Nothing is built or saved.
