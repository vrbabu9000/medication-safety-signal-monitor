# Ontology walk-through v1: every choice, with the why and the cost (M4 · T2.1 + T2.2)

| | |
|---|---|
| **Date** | 2026-11-18 |
| **Milestone** | M4 Ontology ([tracker](../../DEMO2-TRACKER.md)) · answers feedback point 2 (ontology in depth + refactor for cost) |
| **Design-thinking stage** | Define → Test |
| **Sources** | [foundry/ontology/README](../../foundry/ontology/README.md) (as built) · [A010](../05-approaches/A010-first-ontology-path.md) · D040, D042, D045 · Resource Management, last 30 days, read 2026-11-18 |
| **Refactors** | [A026](../05-approaches/A026-ontology-write-on-change.md) |

📊 **Diagram:** [47-ontology-cost-v1.png](../diagrams/png/47-ontology-cost-v1.png) · [PDF](../diagrams/pdf/47-ontology-cost-v1.pdf)

## The shape in one paragraph
The Ontology is the **officer's vocabulary**: Drug, Product, Label, Recall, Signal and her own Triage Decision. Each object type is backed by **one curated dataset with one row per object**, and its key is checked before Foundry sees it. Many-to-many relationships live in **join datasets**, so no object hides a list inside an array. Statistics that explain a signal (AE Stat) and the evidence the AI read (Labeled Reaction) are objects too, so every flag can be traced by clicking. People write only one thing: a **Triage Decision**, through an **Action**. They never edit the data.

## Object types: why each exists
| Object type | Key (why this key) | Objects | Why it exists | On the officer's screen? |
|---|---|---|---|---|
| Drug | `ingredient_rxcui`: RxNorm ingredient, the one stable drug identity across FAERS, labels and recalls | 13 | The formulary: everything hangs off it | ✅ filter on every page |
| Product | `product_key` = application number (or labeler key) | 658 | Recalls hit **products**, not ingredients; the label belongs to a product | ✅ via recall and label links |
| Label | `label_key` = `setid|v<version>`: version in the key so a label update is a **new** object, and old evidence still points at the version it used | 1,322 | "Is it in the label?" needs the exact version that was searched | ✅ "reference labels searched" |
| Recall | `recall_number` (FDA's own ID) | 900 (126 active) | Question 2 | ✅ page 2 |
| Labeled Reaction | `labeled_reaction_key` | 745 | What the AI read, **quoted word for word**, so "not in label" can be checked by a human | ✅ "what the AI read" |
| AE Stat | `stat_key` = drug · reaction · window · rule | 14,921 | The 2×2 table (a, b, c, d), PRR and χ² for **every** drug–reaction pair, not only signals | ❌ not on any page |
| Signal | `signal_key` = rxcui · reaction · **rule** (rule in the key, so a new rule makes new signals and old decisions keep pointing at what was decided, D052) | 1,952 (1,070 ranked) | Question 1 | ✅ page 1 |
| Change Event | `event_id` = hash of what changed | 2,915 | Question 3; source-dated and build-diff events (D045) | ✅ page 3 |
| Source Status | `source` | 4 | "As of" per source (trust rule) | ✅ page 0 |
| Triage Decision | `decision_id` = system UUID; edits **on** | 2 test rows | The audit trail: who decided what, when, why | ✅ page 1 |

## Link types: why each exists
| Link | Kind | Why |
|---|---|---|
| Drug ↔ Product | many-to-many (join dataset) | Combination products have more than one ingredient |
| Product ↔ Label | many-to-many (join) | One label lists several approval IDs |
| Product → Reference Label | many-to-one (foreign key) | The **one** label we compare against per product (LD1); no silent fallback to a generic label |
| Recall ↔ Product | many-to-many (join) | NDC matches (high/medium confidence only) |
| Recall ↔ Drug | many-to-many (join) | The ingredient named in the recall text: catches recalls with no readable NDC |
| Labeled Reaction → Label | many-to-one | Evidence belongs to one label version |
| Signal → Drug · AE Stat → Drug · Signal → AE Stat | many-to-one | Click from a signal to its drug and its full 2×2 table |
| Triage Decision → Signal | many-to-one, foreign key `subject_key` | Decisions show next to the signal |

## The one Action
**Create MSSM Triage Decision.** It only creates (no edit, no delete), so history is append-only. The system sets id, reviewer and time. Foundry checks `decision` against reviewing / dismissed / escalated / monitoring, which T5.0 confirmed server-side. `subject_type` is free text, so the same Action can record recall decisions (T5.0: VALID).

## Choices we would defend (and what we turned down)
| Choice | Turned down | Why |
|---|---|---|
| One curated dataset per object type | Objects with arrays of linked IDs | Arrays hide many-to-many relationships and break link counts (A010 gate: links don't multiply) |
| Version in the Label key | One Label per setid | Evidence must point at the version actually searched |
| Rule in the Signal key | Editable status on Signal | A rebuild would wipe a status; a new rule must not silently re-point old decisions (D040, D052) |
| Decisions as objects, by Action only | Editable property on Signal | Survives rebuilds (tested), full audit trail |
| `MSSM` prefix | — | The Ontology is shared with Palantir's example types |
| Change Event and Source Status not linked | Links to every entity | Filtered by drug name on screen; links would add index and sync cost for no new click |

## Cost: what the Ontology costs to run (T2.2, Resource Management, last 30 days)
Project total **23.02K compute-s**. Of that:

| Source | Compute-s | Share |
|---|---|---|
| Transforms (all pipelines) | 9,140 | 40% |
| **Ontology queries** (aggregation 2,230 + base 1,440 + search-around 1,280) | **4,950** | **21%** |
| **Ontology indexing** (copying datasets into objects) | **3,910** | **17%** |
| LLMs, Contour, data health, other | ~5,000 | 22% |

**So the Ontology costs about as much to run as all the pipelines together (8.86K vs 9.14K).**

### Indexing per object type (30 days)
| Line in Resource Management | Compute-s | Objects | Note |
|---|---|---|---|
| Signal | 504 | 1,952 | |
| AE Stat | 492 | 14,921 | not on any screen |
| Triage Decision | 405 | 2 | its seed dataset is empty and has no inputs; cause not yet explained (edits indexing?) |
| Source Status | 360 | 4 | |
| Labeled Reaction | 357 | 745 | |
| Change Event | 252 | 2,915 | |
| Drug | 228 + 189 | 13 | two lines (assumption: the second is a many-to-many link dataset) |
| Product | 201 + 198 | 658 | two lines (same assumption) |
| Recall | 195 + 192 + 168 | 900 | three lines (same assumption) |
| Label | 165 | 1,322 | |
| **Total (14 lines)** | **3,906** | | |

**Indexing cost does not follow size:** 4 Source Status rows cost about as much as 1,952 Signals. It follows **how often a dataset gets a new version**. Indexing happened only on build days (4, 5, 6, 9 and 10 Nov), and on each build day almost every line re-indexed. On 10 Nov only the labels had changed, yet about 850 compute-s went to indexing. This is the same lesson as M2 (fixed cost dominates), now at the Ontology layer.

### Queries per resource (30 days)
| Resource | Compute-s |
|---|---|
| **MSSM Safety Officer** (Workshop module) | **3,950** (80% of query compute) |
| Triage Decision | 244 |
| Label · Signal · Drug · Product · Recall · AE Stat · Labeled Reaction · Change Event · Source Status | 120 · 90 · 80 · 77 · 73 · 46 · 45 · 31 · 30 |

**Caveat:** query use peaks on our build and test days (7–10 Nov), so the 3,950 is mostly *our* sessions building and checking the screen, not real officer mornings. The React app will measure each load itself (T5.0 spike: 6 calls ≈ 1.7 s) and calibrate against this line.

## What we would change (→ [A026](../05-approaches/A026-ontology-write-on-change.md))
1. **Write on change at the Ontology layer**: a backing dataset whose content didn't change gets no new version, so nothing re-indexes. Biggest saving.
2. **Drop the AE Stat object type** (keep the dataset): about 540 compute-s / 30 days, and nothing on screen uses it. The "why this number" panel needs c and d on Signal.
3. **Fix the Triage Decision link for recalls**: today `subject_key` links only to Signal, so a recall decision would link to nothing (found in T5.0). This is correctness, not cost.

## At scale (for the teach-back)
- Indexing grows with **builds × object types**, not rows. A daily rebuild of 10 types costs the same at 13 drugs or 1,300, so write-on-change matters more as sources update more often.
- AE Stat is the one type that grows with rows (drugs × reactions). At 1,300 drugs it would be millions of objects. Drop it, or keep it as a dataset only.
- Queries grow with **users × page loads**. One screen already costs more than any single pipeline, so the app must count its own queries (D056 Cost panel).
