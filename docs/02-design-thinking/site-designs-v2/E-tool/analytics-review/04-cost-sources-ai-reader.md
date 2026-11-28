# Analytics review 04: Cost tab, Sources tab, AI label reader examples

| | |
|---|---|
| **Date** | 2026-11-27 |
| **Reviewer** | 🤖 AI/LLM Engineer lens (analytics) |
| **Stage** | Test → Ideate (proposal only; no prototype file changed) |
| **Scope** | Cost tab · Sources tab · AI label reader before/after examples for Help |
| **Prototype** | [index.html](../index.html), [loads.js](../loads.js), [ai_reader.js](../ai_reader.js), [help-guide.js](../help-guide.js) |
| **New data file** | [ai_examples.js](ai_examples.js) (`window.AI_EXAMPLES`, 4 examples) |
| **Key** | **M** = measured from repo files today · **E** = estimate · **A** = assumption |

## TL;DR
- **Cost has good parts and no time axis.** Tiles, loads table, pipeline map and the AI card are solid. There is no chart of cost over time, no raw/clean/ontology/AI split, and "Runs that skipped writing" mixes failures with real skips.
- **Sources is a hand-typed table.** Its 4 "last loaded" dates match the ledger (M), but they are typed into `index.html`, not computed. Drug products (openFDA Drugs@FDA + NDC) are pulled but not listed. There is no timeline.
- **The AI reader changes no verdict in the saved data (M).** All 37 saved AI terms (prompt p2) also appear word for word in the section. Plain word search finds them too. The Help line "looks for the same meaning in other words" **overclaims**. The verdict flips that do happen come from the **synonym table**, not the AI.
- **Saved model output exists, but only partly.** Real AI terms and grounding status for 4 short oxycodone sections, prompts p1 and p2, are in `eval/gold-set/runs/`. The model's quote strings and all semaglutide terms are only in Foundry. In `ai_examples.js`, every field says whether it is real or reconstructed.

**One recommendation:** build one **cost-over-time chart** (daily bars by stage, cumulative line, plan line, as-of marker). Also fix the AI wording in Help and add the before/after card from `ai_examples.js`. Total ≈ 6 h (E).

---

## 1. Quick read: Cost tab as it is
| Part | What it shows | Works | Gap |
|---|---|---|---|
| Cost summary tiles | Last load · costliest load · costliest change-aware | Clear, linked to map | No trend, no total over time |
| AI label reader card | Model, compute, tokens, cache saving, 9-run drawer | Honest: says what is measured vs estimated | Run list is a table only, no picture of fresh vs cached |
| Loads table | 75 loads, sort by cost/newest, filter new/by hand | Good drill-down to the pipeline map | 75 rows with no grouping by day |
| Savings card | Skipped runs, change-aware share, monthly model, $ rate input | Rate input is right (D064) | "Runs that skipped writing **13 · ≈ 445**" = 8 failed (316 cs) + 5 no-change (129 cs) (M). A failure is not a skip |
| Pipelines table | Cost per pipeline, type tag | Good | No stage subtotal |

Ledger facts (M, [loads.js](../loads.js) ← `tools/m2_cost/ledger_2026-11-26.json`):
| Measure | Value |
|---|---|
| Loads · pipeline runs · compute-s | 75 · 121 · 14,095 (each run's cs is **E**: job seconds × calibrated rate) |
| By day | 4 Nov 5,447 · 5 Nov 4,670 · 6 Nov 1,797 · 10 Nov 1,908 · 18 Nov 273 |
| By stage | Raw 4,107 · AI 4,096 · Ontology 3,097 · Clean 2,045 · Checks 750 |
| By pipeline type | Full rebuild 7,252 · Cached 4,096 · Skips if unchanged 2,657 · New data only 90 |
| By trigger | By hand 9,988 (71%) · DailyMed 1,444 · products 917 · FAERS 796 · recalls 439 · RxNorm 329 · other 182 |
| Rate basis | 100 runs calibrated · 21 runs default rate 2.05 |

Two data notes (M):
- The ledger covers **transform jobs only**. Resource Management showed 18,430 compute-s in 30 days to 9 Nov. That figure also counts the LLM (2,310), indexing and apps. The Cost tab should say "Pipeline builds only" next to the total.
- 10 Nov 00:56: the DailyMed "no change" run is logged `wrote=true` (162 cs), because the pull log commits a row each run ([ai_reader.js](../ai_reader.js) `typeEvidence`). So "wasted" undercounts by this run.

## 2. Quick read: Sources tab as it is
| Part | Works | Gap |
|---|---|---|
| Table: source, publisher, gives, cycle, newest inside, last loaded, status | Plain, linked to sites, overdue rule is clear | `SOURCES` is typed by hand; "Newest inside" is free text |
| Overdue chip | On 26 Nov: Drug labels 16 d (cycle 1 d) and Recalls 21 d (cycle 7 d) overdue → **2 of 4** (M) | No history: when was it last fine? |
| Decision history | Append-only idea is right | All rows are `Example` |
| Missing | — | Drug products source (4 pulls, 917 cs, M) not listed; "Four public sources" is wrong for the pipeline; no row counts |

---

## 3. Analytics catalogue: Cost
Every chart reads one global `ASOF` date (see [01-overview-and-as-of-date.md](01-overview-and-as-of-date.md)). Labels follow [UI-COPY-RULES](../UI-COPY-RULES.md): ≤ 6 words, number first, no our/we/you.

| # | Chart / tile | Screen label | Data | Exact or estimate | Effort |
|---|---|---|---|---|---|
| C1 | **Cost per day**, stacked by stage | `Compute-s by day` | `LOADS[].day`, `pipes[].stage` | cs per run E; sums exact over E | 2 h |
| C2 | Week toggle on C1 | `Day · Week` | same, grouped by ISO week | as C1 | 0.5 h |
| C3 | **Stage split** bar, 5 segments | `Raw · Clean · AI · Ontology · Checks` | `pipes[].stage` | as C1 | 0.5 h |
| C4 | **Cumulative spend + plan line** | `Since 4 Nov · ≈ 14,095` | running sum; plan = A022 model 24,500 / month ≈ 817 / day | plan is a **model (E)**, not a budget. No budget exists on Developer Tier (A) | 1 h |
| C5 | **Cost by load type** | `By trigger` · `By pipeline type` | `trigger`, `pipes[].type` | as C1 | 0.5 h |
| C6 | **Wasted runs**, three rows | `Failed 8 · ≈ 316` · `No change 5 · ≈ 129` · `Cached rewrite 5 · ≈ 1,012` | `ok`, `wrote`, AI `cached` | counts M, cs E | 1 h |
| C7 | **Cost per drug** | `Per drug · Model` | not in ledger. Split raw pulls by drug query count; split FAERS/clean/ontology by row share | **E only**, tag `Model` | 3 h |
| C8 | AI reader runs strip | `9 runs · 3 fresh · 5 cached · 1 failed` | `AI_READER.runs` | counts M, cs E, tokens M | 1.5 h |

**As-of behaviour (Cost)**
- Cost as of D = sum of runs with `start ≤ D`. This is exact over the ledger (load time). There are no load records before 4 Nov or after 18 Nov (M).
- Tiles "Last load" and "Costliest load" use loads ≤ D. Bars after D are greyed, not removed, so the shape stays stable.
- D before 4 Nov → `No loads yet`. D after 18 Nov → the last load stays, with sub `{n} d without a load`.
- The "Model" monthly line never moves with D. It is a plan, so tag it `Model`.

## 4. Analytics catalogue: Sources
| # | Chart / tile | Screen label | Data | Exact or estimate | Effort |
|---|---|---|---|---|---|
| S1 | **Freshness lanes**: one lane per source, a dot per pull, shaded = within cycle | `Pulls by source` | `LOADS` where `new` = true (14 pulls, 4–10 Nov, M) | exact | 2 h |
| S2 | **Publisher release ticks** on the same lanes | `FDA / NLM releases` | FAERS quarterly (Q2 2026 file in hand, data to 30 Jun); openFDA enforcement weekly (source updated 28 Oct, M); DailyMed daily (label `published_date` in `raw_dailymed_spl_index`); RxNorm monthly (release 2 Nov, M) | past ticks M from source status; future ticks E | 1.5 h |
| S3 | **Expected next update** column | `Next release · E` | FAERS Q3 2026 ≈ mid-Dec 2026 to Jan 2027 (E, about 2–3 months after quarter end) · recalls weekly → next Thu (E) · DailyMed next day · RxNorm first Monday → 7 Dec (A) | estimate, tag `E` | 0.5 h |
| S4 | **Gap since release**: days between a release and its pull | `Release → pull · d` | S1 + S2 | exact for past releases | 0.5 h |
| S5 | **Rows per load trend** | `Rows by load` | **not in the ledger** (no row counts, M). Use `monitoring_checks` `*.rows` per build (e.g. signals 1,952, recalls 900, labels 1,321) or dataset transaction stats | exact once captured | 4 h (new export) |
| S6 | Snapshot row counts now | `Rows now` | `ontology_source_status`: FAERS 792,346 · recalls 900 · labels 1,321 · RxNorm 21 (M) | exact | 0.5 h |

**As-of behaviour (Sources):** last pull ≤ D and overdue days as of D are exact from `LOADS`. "Newest inside" as of D is exact for FAERS (quarter files) and recalls (report dates). For labels it is exact only from the pull dates, because older label snapshots are not kept.

---

## 5. How the AI label reader works, step by step
Code: [ai_label_extraction.py](../../../../../foundry/pipelines/ai/ai_label_extraction.py) (reader) · [ontology_signals.py](../../../../../foundry/pipelines/ontology/ontology_signals.py) (verdict).

| Step | What happens, in plain words | Real example (OxyContin v44, Contraindications) |
|---|---|---|
| 1 · Input | One **safety section** of one label: Boxed Warning, Contraindications, Warnings (and Precautions), Adverse Reactions. Only 5 labels (2 oxycodone, 3 semaglutide) = 21 sections (M) | "…Known or suspected gastrointestinal obstruction, including paralytic ileus…" |
| 2 · Cache check | Key = setid + version + section code + text fingerprint (SHA-256) + parser + prompt + model. If the key was seen and the answer was ok, reuse it. **0 model calls** (M, 5 runs) | Unchanged text → reused |
| 3 · Prompt | "Use only the text given." List each reaction; **one per item**; split lists; name sub-conditions; drop mechanisms, blood levels and REMS; give an exact quote ≤ 300 chars | p2 rules |
| 4 · Output terms | JSON: reaction, quote, type (adverse reaction / warning risk / contraindication), population | p1: 4 grouped items, **missed paralytic ileus**. p2: 6 items, incl. paralytic ileus (M) |
| 5 · Grounding check | Code looks for the quote in the section text: exact → case-insensitive → not found. Nothing is deleted. Each row carries its grounding result | 6 / 6 exact. Whole pilot: 745 / 745 (M) |
| 6 · Match to FAERS term | For each FAERS term, in order: **(a)** an AI term equals it exactly (AI-read labels only) → (b) the term's words appear in a safety section (word search, D037) → (c) a reviewed **synonym table** phrase appears (syn_v3, 258 pairs, own wording, **no MedDRA hierarchy** because of the licence) | "Ileus paralytic": (a) no, (b) no (word order), (c) yes: high band "paralytic ileus" |
| 7 · Verdict | (a), (b) or high band (c) → **On label**. Medium band (c) → **Possibly on label**: shown, not ranked. None → **Not on label**. A signal = Evans rule met + not / possibly on label | On label → not a signal |

Local run counts by match method (M, `ontology_ae_stats.jsonl`, 14,921 drug × reaction rows): AI exact 8 · word search 1,427 · synonym high 163 · synonym medium 213 · none 13,075 · no reference label 35.

**What the AI adds today (M, said plainly):** step 6(a) runs first, so it "wins" 8 rows. But every one of those 8 would also pass step 6(b). The AI's value now is the **quote shown as evidence** and the per-item type, not extra coverage (agrees with A012). It would add coverage only for terms the label states in other words. Step 6(a) needs an **exact** term match, so it cannot match by meaning.

## 6. Before/after examples (data in [ai_examples.js](ai_examples.js))
| # | Drug · label · section | Before → after (real) | Screen effect (M, local run) | Verdict changed? |
|---|---|---|---|---|
| 1 | Oxycodone · OxyContin `bfdfe235…` v44 · Boxed Warning | p1: 12 items, grouped ("addiction, abuse, and misuse"), 2 mechanism items. p2: 11 atomic terms, mechanisms dropped, 1 extra ("adverse drug effects") | Overdose (278 reports), Respiratory depression, Coma, Death → On label via AI exact | **AI step only:** p1 matched 1 of 4 (Coma), p2 matched 4 of 4. **Screen: no change** (word search also hits) |
| 2 | Oxycodone · OxyContin v44 · Contraindications | p1 missed paralytic ileus; p2 found it | Ileus paralytic (6 reports, Evans met) → On label via **synonym high**; Hypersensitivity → On label via AI | **Yes, but by the synonym table.** Word search misses the word order; the AI term is not an exact match either |
| 3 | Oxycodone · oxycodone/APAP generic `cc966d57…` v19 · Boxed Warning (Hepatotoxicity) | p1 missed the heading "hepatotoxicity"; p2 adds it, plus extra "liver transplant" (an outcome) | Liver injury (Evans met) → On label (else a ranked signal). Acute hepatic failure → On label (synonym "acute liver failure"). Liver disorder → **Possibly on label** (medium) | Synonym rows yes; AI rows no |
| 4 | Semaglutide · Wegovy `ee06186f…` v19 · Warnings and Precautions | **Not saved in repo.** Summary only: no optic-nerve / NAION term found (eval v1) | Optic ischaemic neuropathy (394 reports, PRR 112.5) → **Not on label**, top signal. Impaired gastric emptying → On label (synonym "delays gastric emptying") | No: AI agrees with word search |

Real vs reconstructed in `ai_examples.js`: section excerpts, AI terms (p1, p2), grounding status and verdicts are **real**. `textSpan` per term is **reconstructed**: the real label words around the term, found by a script. The model's own quote is in Foundry `ontology_labeled_reactions.quote`; the local fixture says "(local fixture)". Example 4 has **no** term list.

**Help card proposal (≤ 6 words per line on the card; prose only in Help):** `Label text` (excerpt, terms highlighted) → `AI reader · p2` (term chips, ✓ exact) → `Dropped` (strike-through, reason on hover) → `On screen` (FAERS term · On label / Possibly / Not on label · matched by AI / Words / Synonym).

---

## 7. Risks
| Risk | Why it matters | Mitigation |
|---|---|---|
| Help overclaims the AI ("same meaning in other words", help-guide line ~391) | A reviewer checks it, finds 0 meaning-based matches, and trust drops | Reword: "reads the label and quotes each listed reaction" |
| Self-scored quality | Gold set written by Claude; long sections (about 708 of 745 terms) not scored | Keep "Not scored" visible; pharmacist review stays a named gap |
| Reconstructed quotes read as model output | Breaks the trust rule | Show `Text span` label + `Reconstructed` tag until the Foundry export lands |
| Cost charts look exact | Each run's cs is job-seconds × rate (E) | `≈` on every value; axis title "Compute-s · estimate" |
| Cached AI rebuild still rewrites outputs | 1,012 cs (E) and false "changes" downstream | Pipeline fix: skip writing when 100% from cache (roadmap, not UI) |

## 8. Prioritised list
| Pri | Item | Who | Hours (E) |
|---|---|---|---|
| Must | C1+C3+C4: cost-over-time chart (stage stack, cumulative, plan line, as-of marker) | Claude | 3 |
| Must | Fix the Help AI wording; add the before/after card fed by `ai_examples.js` | Claude | 2.5 |
| Must | C6: split wasted runs into Failed / No change / Cached rewrite | Claude | 1 |
| Must | Sources computed from `LOADS` + as-of; add Drug products row | Claude | 1.5 |
| Should | S1–S4: freshness lanes with release ticks and expected next | Claude | 4.5 |
| Should | Foundry SQL export: `ontology_labeled_reactions` (quote, quote_start, assertion_type) for all 5 labels → replace reconstructed spans, fill example 4 | you (0.5) + Claude (0.5) | 1 |
| Should | C5 + C8: by-trigger / by-type bars; AI run strip | Claude | 2 |
| Could | C7: cost per drug, tagged `Model` | Claude | 3 |
| Could | S5: rows per load (add row counts to `loads_export.py`) | Claude | 4 |
| Could | Match-method panel (AI 8 · Words 1,427 · Synonym 376 · None) | Claude | 1.5 |
| Park | Synonym/word-order lookup on AI terms (pipeline) | → [roadmap](../../../../09-roadmap/design-e-future-scope.md) | — |

Must total ≈ 8 h · Should ≈ 7.5 h · Could ≈ 8.5 h (E).

## 9. What I would check next
1. (you) Run one Foundry SQL query on `ontology_labeled_reactions` for the 5 setids. It confirms the real quotes and gives the semaglutide terms.
2. (Claude) Check whether any of the 745 AI terms is **not** found by word search in its section. If 0, the AI never adds coverage, and the deck should say so.
3. (Claude) Check the 162 cs DailyMed "no change" run: should the ledger mark it as no write?
