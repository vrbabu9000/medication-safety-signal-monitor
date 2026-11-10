# A021 — Outlier handling: robust ranking + single-source clusters (M1 Trust)

| | |
|---|---|
| **Date** | 2026-11-09 |
| **Design-thinking stage** | Test (Demo 1) → Define → Prototype |
| **Area** | Pipelines / Ontology / App |
| **Status** | **Kept — built in Foundry 2026-11-09** (D052 accepted) |
| **Replaces** | none (extends A012 ranking; D006 Evans stays the signal rule) |

📊 **Diagram:** [41-outlier-handling-v1.png](../diagrams/png/41-outlier-handling-v1.png) · [PDF](../diagrams/pdf/41-outlier-handling-v1.pdf)
Code: [outlier_prototype.py](../../tools/m1_outliers/outlier_prototype.py) · output `tools/m1_outliers/out/outlier_prototype.json` (local)

## What changed
| Before | Now (prototype) | Why |
|---|---|---|
| Ranked within each drug by **χ²** (chi-square). PRR is shown raw. No outlier rule | Rank by **IC025**, a "shrunk" score that does not trust small counts. Every signal carries **outlier flags**. Single-source clusters are shown but **not ranked** | Demo 1: sorting by PRR put **PRR ≈ 89,943** on top. The reviewer read it as a wrong number (feedback point 3) |
| A signal where no other drug has the reaction (c = 0) has **no PRR** (blank) but still passes Evans | Shown as "only this drug reports it", and ranked by IC025, which works when c = 0 | 11 signals have a blank PRR; 8 of them were ranked |

## The outlier, traced end to end (T3.1)
**Fentanyl · Anaesthetic complication neurological** — fentanyl's #1 ranked signal, and the top of the whole list when sorted by PRR.

| Piece | Value | What it means |
|---|---|---|
| a (fentanyl + this reaction) | 244 | Reports naming fentanyl and this reaction |
| b (fentanyl + other reactions) | 1,878 | Fentanyl reports without it (2,122 − 244) |
| c (other drugs + this reaction) | **1** | Only **one** report in all of FAERS names this reaction without fentanyl |
| d (other drugs + other reactions) | ≈ 782,000 | Everything else |
| PRR = (a / (a+b)) ÷ (c / (c+d)) | **89,943** | The tiny c makes the bottom of the fraction almost zero, so PRR explodes |
| 95% CI of PRR | 12,624 – 640,803 | Even the lower bound is huge, so the CI alone does **not** fix this |
| χ² (Yates) | 89,234 | Also huge, so it was rank #1 under the old rule too |

**Who sent the 244 reports** (raw FAERS DEMO/DRUG files, 2026 Q2):

| Field | All 244 reports |
|---|---|
| Sender (`mfr_sndr`) | **MYLAN**, case numbers `EU-MYLANLABS-…` |
| Country | EU |
| Arrival dates | 5 batches: 20, 21, 22 Apr and 3, 8, 9 Jun 2026 |
| Patient | Age group **child** (243 of 244). No age, no event date, no reporter type |
| Drugs | The same 3 every time: **fentanyl + sevoflurane + rocuronium** (an anaesthesia set) |
| Reactions | Exactly 1 per report: this term |
| Versions | 122 initial + 122 follow-up, under different case IDs |

**Reading (🩺 PV SME view):** this is one sender's bulk submission, probably a study or a regulator line listing of children under general anaesthesia. It is **not** a new fentanyl risk for a hospital formulary. Our duplicate fold (D023) cannot catch it, because the person key needs age and event date and both are blank. Fentanyl is also only one of three suspect drugs; sevoflurane and rocuronium are not on our formulary, so they never compete for the reaction.

## Three kinds of outlier, three defences (T3.2)
| Kind | What it looks like | Count (1,952 signals) | Defence | Shown to the officer as |
|---|---|---|---|---|
| **1 · Tiny comparison group (small c)** | Few or no other drugs report the reaction, so PRR is huge or blank | c ≤ 2: **19** (16 ranked); c = 0: 11 | Rank by **IC025**, not PRR. IC is the WHO Uppsala "information component"; IC025 is its lower 95% bound, which pulls small counts toward zero | Badge **"PRR unstable: only c other-drug reports"**. Blank PRR shown as "only this drug" |
| **2 · Too few reports (small a)** | 3–4 reports pass Evans (N ≥ 3) | a ≤ 4: **580** (395 ranked) | Same IC025 shrinkage: a 3-report signal can no longer outrank a 40-report one | Shown as a "low evidence" tag |
| **3 · Single-source cluster** | One sender files most of the reports for one drug + reaction | **14** (4 ranked) | Not ranked (like mass reports, D023 v2). Rule: top sender ≥ 80% of the reports, ≥ 10 reports, and that sender is ≥ 3× more concentrated here than in the drug's other reports | Caution **"single_source_cluster: 100% from MYLAN"**, with the sender visible |

Why the "3× more concentrated" test: many drugs come mostly from one maker (semaglutide → Novo Nordisk 68% of its reports). Without it, every semaglutide signal would look like a cluster. NAION's lift is 0.98, so it is not flagged.

Known kinds still **not** handled: indication terms (DQ06) and stimulated reporting after news (DQ04). They are judged by the reviewer, as today.

## How we tested it (T3.3)
Locally, on the pipeline outputs (`foundry/tools/local_run/out/`, syn_v3, 1,952 signals, 1,072 ranked). Senders come from the raw DEMO files for 2026 Q1 + Q2. Same signals, same Evans rule; only the order and the "ranked" flag change.

## Result
| Check | Before (χ²) | After (IC025 + cluster rule) |
|---|---|---|
| Ranked signals | 1,072 | 1,068 (4 clusters leave the ranking) |
| Top-10 slots per drug held by signals with ≤ 4 reports (12 drugs) | **20** | **2** |
| Top-10 slots held by small-c signals | 11 | 5 (all have a ≥ 11; flagged) |
| Fentanyl #1 | Anaesthetic complication neurological (cluster, c = 1) | Trigemino-cardiac reflex (12 reports, c = 0; flagged) |
| Hydrocodone #1 | Subchorionic haemorrhage (**3** reports) | Gastric cancer (13) |
| Hydromorphone #1 | Dyspnoea paroxysmal nocturnal (**3** reports) | Pneumonia (74) |
| Tramadol #1 | Immobilisation prolonged (6, c = 0) | Polyarthritis (10) |
| **NAION (semaglutide)** | Ranked, #1 | **Ranked, #2** (IC025 4.61; behind cyclic vomiting syndrome, 145 reports) |
| 7 other drugs | — | Same #1 (5) or a stronger-evidence #1 (2) |

Clusters found besides fentanyl: Oxycodone · Inability to afford medication (100% Collegium, likely a patient-support programme), Oxycodone · Exposure to toxic agent (90% Galpharm), Oxycodone · Tooth loss (80% Purdue). The others were already unranked (non-clinical buckets).

## Verdict
**Keep (prototype); build it in Foundry after you OK D052.** One line: statistics fix small-count noise (IC025), but only a **data-source check** fixes a cluster like Mylan's. We need both, and the officer sees which one fired.

## What changes in Foundry (T3.5, after D052)
| Where | Change |
|---|---|
| `clean_faers.py` | Keep `mfr_sndr` on each case (one more column) |
| `ontology_signals.py` | Add `ic`, `ic025`, `top_sender`, `top_sender_share`, `sender_lift`, `outlier_flags`. Caution `single_source_cluster` → not ranked. Rank by IC025, ties broken by χ² then signal key (also closes DQ43). Rule version `prr_evans_v3` |
| Workshop / new UI | Default sort = rank. Badges for the flags. A "why this number" panel showing a, b, c, d, the formula and the top sender |
| numbers.json | Refresh (ranked 1,073 in Foundry → about 1,069; to be measured) |

## Built in Foundry (2026-11-09)
| Item | Result |
|---|---|
| New dataset | `Data/clean/clean_faers_case_senders` (792,346 rows locally; caseid, primaryid, mfr_sndr), from [clean_faers_senders.py](../../foundry/pipelines/clean/clean_faers_senders.py) |
| Changed transform | [ontology_signals.py](../../foundry/pipelines/ontology/ontology_signals.py): new columns `ic`, `ic025`, `rank_method`, `outlier_flags`, `top_sender`, `top_sender_share`, `sender_lift`; caution `single_source_cluster`; rank by IC025 → χ² → key |
| Kept stable on purpose | `rule` stays `prr_evans_v2`, so `signal_key`, triage decisions and the change feed keys do not change (only ranking changed) |
| Foundry SQL (signals) | 1,952 signals · ranked **1,070** (was 1,073) · cautions: 231 mass reports, **12 single-source clusters**, 97 possible synonym · flags: 19 small c, 580 few reports |
| Fentanyl · Anaesthetic complication neurological | not ranked · caution single_source_cluster · MYLAN 100% |
| NAION | semaglutide ranked **#2** (IC025 4.609) · dulaglutide #15 · tirzepatide #39 |
| Local vs Foundry | local (syn_v3) ranked 1,069, Foundry (syn_v2) 1,070: the one Allodynia synonym (A014). Prototype found 14 clusters, the built rule 12: it counts only the primary population (mass reports out), so Oxycodone · Tooth loss and Buprenorphine · Tooth infection drop below 80% |
| Not rebuilt yet | `ontology_change_events` and monitoring: their next build will log about 15 signal changes (12 caution, 3 ranked → not ranked), all caused by this rule change |

## Teach-back (2 minutes)
1. "PRR divides how often a reaction shows up with our drug by how often it shows up with everything else. When almost nobody else reports it, you divide by nearly zero. That's the 89,943."
2. "So we don't rank by PRR. We rank by IC025, a cautious lower bound that needs real volume before it rises."
3. "Statistics can't see *who* sent the reports. The 89,943 came 100% from one manufacturer, in 5 batches, all children, all the same anaesthesia drugs. That's a cluster rule, and it removes the row from the ranked list but keeps it visible."
4. "How do I know the metrics are right? Each row keeps its a, b, c, d and its top sender, so anyone can recompute it. NAION, the known positive, stays near the top."

## Persona check
- 🩺 PV SME: IC025 is the WHO/UMC standard shrinkage measure and sits close to FDA's EBGM in behaviour. The cluster rule is a heuristic; the 80% / 10 / 3× thresholds are our choice and need a pharmacist's eye.
- 💊 Safety Officer: "I don't want a list I have to second-guess. Show me why a row is flagged, in words."
- 🧐 Evaluator: answers the boss's question with evidence. Weak spot: thresholds untested on other quarters; re-check when FAERS has 4+ quarters (M2 replay).
