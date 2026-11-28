# A038 — Add a drug to the formulary from the app (feasibility)

| | |
|---|---|
| **Date** | 2026-11-27 |
| **Design-thinking stage** | Ideate → Define |
| **Area** | Pipeline + Ontology + App |
| **Status** | Parked: feasible, mock in design E; build only on your go (≈ 6–8 h) |

## Question (you, 27 Nov)
"Give the user the ability to add a new drug. How will the pipelines get the info for that new drug? Is this feasible?"

## Answer: yes
The drug list is the only thing that fixes the pilot to 13 drugs. Today it is hard-coded in 5 places:
| File | What is hard-coded |
|---|---|
| `foundry/pipelines/raw/raw_dailymed_spl.py` | `INGREDIENTS` (13 names) |
| `foundry/pipelines/raw/raw_openfda_enforcement.py` | `INGREDIENTS` |
| `foundry/pipelines/raw/raw_openfda_products.py` | `INGREDIENTS` |
| `foundry/pipelines/raw/raw_rxnorm.py` | `INGREDIENTS` |
| `foundry/pipelines/clean/clean_drug_identity.py` | RxCUI, name, class, in_slice tuples |

FAERS (the FDA side-effect reports) is a bulk quarterly file that already holds every drug. For a new drug, only the filter changes.

## Design
1. **One list.** A `formulary` dataset (or an edits-only Formulary object, like MSSM Case in D060 v2) holds: name, RxCUI (the drug's id at the National Library of Medicine), class, added_by, added_at.
2. **Add drug Action** in the app:
   - name → RxNorm lookup (confirm the drug, get its RxCUI and spellings)
   - pick a class
   - show the cost estimate
   - write the row
   - Validate-only first, as with every Action (practice mode).
3. **Pipelines read the list.** The 4 raw transforms and `clean_drug_identity` take `formulary` as an Input instead of the constant.
4. **Pull only the new drug.** Raw pulls are per ingredient today, so a new row adds one more query per source. With the write-on-change rule (D055/D057 R1), the 13 unchanged drugs do not rewrite downstream.
5. **Signals.** `ontology_signals` re-scores. IC025 uses all of FAERS as the comparator, so the other drugs' numbers do not move.

## Cost (estimate, to be measured)
| Step | ≈ compute-s | Basis |
|---|---|---|
| Labels pull + clean + AI reader for the new drug's labels | 600–1,200 | AI reader is the costliest pipeline (≈ 4,096 over 9 runs, A037 ledger) |
| Recalls, products, names pulls | 300–500 | First loads 165–476 per source (A022) |
| FAERS re-filter + signals | 400–500 | Reports clean ≈ 508 over 3 runs; signals ≈ 127 per run |
| **First load** | **≈ 1,300–2,000** | |

## Limits
- A rare drug has few reports, so few or no side effects reach the ≥ 3-report floor.
- The AI label-reader cost grows with the number of labels the drug has.
- The class is a display group only. It does not change the maths.
- Removing a drug must close its open cases, not delete them (audit).

## Mock
Design E: Drugs → **+ Add drug** (`#drug/add`), marked "Prototype · not saved".

## v2 (2026-11-27): search, formulary list, cost first
Your ask: "show the cost estimate right at the start; keep a list of the drugs we have; a search bar that autocompletes from RxNorm."
| Before | Now |
|---|---|
| Free-text name box; cost at the bottom | **Cost estimate first** (Model): first load ≈ 1,300–2,000 compute-s, each later load ≈ +143 (raw-pull cost per drug, from the ledger), formulary 13 → 14; shown in $ when a contract rate is set |
| — | **Search as you type** (2+ letters, 250 ms pause): formulary matches first ("✓ On formulary"), then RxNorm prescribable names (`/REST/Prescribe/approximateTerm.json`); arrow keys + Enter |
| — | On pick: RxNorm ingredient + RxCUI (`/REST/rxcui/{id}/related.json?tty=IN`); a drug already on the list cannot be added again |
| — | **Formulary list** shown in the dialog (13 chips) |
| — | Offline fallback list when RxNorm cannot be reached (marked "Not confirmed"); NLM attribution on the dialog |
Checked live: "apix" → apixaban, RxCUI 1364430; "morph" → morphine ✓ On formulary. RxNav allows browser calls (CORS `*`), 20 requests/s per IP, no licence for the prescribable subset ([research](../12-research/R-pricing-naion-rxnorm-2026-11-27.md)). Status: still parked for the real build (F1 in [future scope](../09-roadmap/design-e-future-scope.md)).
