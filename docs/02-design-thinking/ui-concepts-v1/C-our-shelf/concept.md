# Concept C — "Our shelf": a drug-centred view of the morning

| | |
|---|---|
| **Date** | 2026-11-19 |
| **Lens** | Drug-centred, spatial (one of 4 parallel concepts in `ui-concepts-v1/`) |
| **Design-thinking stage** | Ideate → Prototype (self-tested only, not tested with a real pharmacist) |
| **Reference (kept, not replaced)** | Today's Morning Run: [screen-layout-v2](../../screen-layout-v2-morning-run.md) (D056), built as [A027](../../../05-approaches/A027-morning-run-react-v1.md) |
| **Prototype** | [prototype.html](prototype.html) (static, open in a browser) |

## TL;DR
- The home screen is **our shelf**: every drug we hold is one shelf label. Each label has the same three rows in the same order: **Recall · Signal · Changed**.
- Her three questions are answered by **reading**, not clicking. "What changed?" is one key (`Y`): changed drugs stay lit, the rest dim.
- The guided run is kept. It now works **drug by drug** in a side panel. Finishing a drug stamps its label "Clear today". The shelf itself is the progress bar.

## Her jobs + checkable rule
| # | Job (Dana, 07:30) | Where the shelf answers it |
|---|---|---|
| J1 | Which drugs have reactions reported that the label does not mention? | Answer strip box 2 + the **Signal** row on each label |
| J2 | Which drugs have an active recall on a product we hold? | Answer strip box 1 + the **Recall** row; red "Critical: Class I" tag on top |
| J3 | What changed since yesterday? | Answer strip box 3 + **Changed** row; `Y` shows only changed drugs with a plain sentence each |
| J4 | Prove a flag before P&T (Pharmacy & Therapeutics committee) | Label → card → source link: **2 clicks** |
| J5 | A prescriber calls: "Is our semaglutide on a recall?" | `/`, type "sem", Enter |

**Checkable rule (pass/fail, not a feeling):**
> Every drug we hold is on the screen, either as a label with three rows in the fixed order Recall · Signal · Changed (each a word + a number), or as a "quiet" chip meaning all three are empty. Every number opens a list where each row has a source link. An open Class I recall is never dimmed, folded or batched.

## Before → Now → Why (vs today's Morning Run)
| | Before (Morning Run, D056) | Now (Our shelf) | Why |
|---|---|---|---|
| Unit on screen | An **item** (a recall or a signal) | A **drug** we hold | Pharmacists think "our morphine", not "recall D-0788-2026". P&T discusses drugs |
| First screen | Scan list of 29 rows | Shelf of 13 labels + 3-answer strip | Shows the shape of the whole hospital in one view. Dana asked for "the shape of my morning" (v2.1 fix 2) |
| Since yesterday | One text line (empty live) | An overlay: `Y` dims everything that did not change | Q3 becomes visual and 1 key, not a re-read |
| Guided run | Item 1…29 in one queue | Same engine, **grouped by drug**, in a side panel; shelf stays visible | Interrupted often: "I finished morphine" is a real stopping point; "item 14 of 29" is not |
| Progress | Counter + dots rail | Labels turn **Clear today** + bar | Progress she can see on the drugs themselves |
| Unmatched recalls | Batch card at the end | "Off our shelf" box under the shelf (same rules: 52 batchable, 49 couldn't tell) | Kept as is; it is not about a drug we hold |
| Kept unchanged | Run builder rules, red never capped, budget 5, reason chips, 10 s undo, P&T packet, Under the hood | — | Keep the engine, change its job |

## The screens
| Screen | What she sees | Clicks |
|---|---|---|
| **1 · Shelf (home)** | Header: drug lookup, freshness, Under the hood. Answer strip: "24 on 10 drugs, 2 Class I" · "5 on 4 drugs, 36 waiting" · "5 drugs changed" + `Y` toggle. Shelf: one shelf per class (Opioids, GLP-1 agonists), labels sorted "needs me first". Drugs with nothing open fold into a "Quiet today" line (HYDROmorphone, HYDROcodone). Below: "Off our shelf: 101 recalls" | 0 |
| **2 · Since yesterday (overlay)** | Changed labels get a blue outline and a sentence ("New recall on a product we hold: D-0876-2026, Class II, Par Health, crystallization"). Others dim to 50%. Open Class I never dims | `Y` |
| **3 · Work it down (side panel)** | Order list: 11 drugs, why each is there, "n of m" open. Enter starts the top drug | 0 to see |
| **4 · Card (in the panel)** | One item at a time for that drug: why, evidence, source links, decide key + reason chip. After the last item: "fentaNYL is clear today. Next: morphine, 4 items (Enter)" | key + reason per item |

**Visual choices that are not decoration:**
- Drug names use **Tall Man lettering** (fentaNYL, HYDROmorphone, oxyCODONE, traMADol) from the ISMP look-alike list. It is what she sees on real shelves and in the EHR. *Assumption: verify the exact list with a pharmacist.*
- Each row type has a fixed **position + word + shape** (square = recall, circle = signal, diamond = changed) and colour. Colour-blind safe three times over.
- Type: Atkinson Hyperlegible (made for low-vision legibility) for names and numbers; Public Sans for text. Nothing under 14 px.
- One quiet motion only: a label's rows fade when it becomes "Clear today" (off under reduced motion).

## The one innovative idea and why it's practical
**The shelf is the index; the run is the engine.** The same run builder that powers Morning Run now orders **drugs**, not items. She can read the whole hospital in 10 seconds, then press Enter and be walked through it drug by drug. Each finished drug changes state on the map she is looking at.

Why it is practical, not a gimmick:
| Concern | Answer |
|---|---|
| Is it just a dashboard? | No. Every label is a doorway into the same decision flow, with the same audit trail |
| Does it need new data? | No. Drug objects (13), recalls with product match, signals and the change feed already exist. Grouping is by `ingredient_rxcui` |
| Does it fit interruptions? | Yes. Stopping points are drugs. The shelf shows exactly what is left after a phone call |
| Does it help P&T? | Packets are naturally per drug ("semaglutide: 5 recalls decided, NAION escalated") |

## How it scales to 500 drugs
| Rule | Pilot (13) | 500 drugs |
|---|---|---|
| Only drugs with something open or changed get a full label | 11 labels | Guess: 30–60 labels on a normal day (not measured) |
| Quiet drugs fold into one line per shelf | 2 chips | Shelf lip only: "Anti-infectives: 41 drugs, 0 open". No 440 chips |
| Shelves = drug classes | 2 (our `drug_class`) | ~20–30 classes. **Needs a class source** (e.g. USP category or the hospital's formulary class) — not in our data yet |
| Sort | Needs me first / A to Z | Same; shelves with open items rise to the top |
| Find | `/` lookup | Same; the only way to reach a quiet drug |
| Density | 4 labels per row at 1440 px, 3 at 1280 px | Add a "compact" mode: one line per drug (name + 3 row words). About 25 drugs per screen |
| Work panel | 11 drugs | Unchanged: budget and red rule cap the morning, not the shelf size |

## Self-test results (walked by Claude on the prototype; seconds are estimates, not timed with a user)
| Task | Clicks / keys | Seconds (estimate) | Result |
|---|---|---|---|
| Q2 Which drugs have a recall? | 0 | ~5 | Pass. Strip says 24 on 10 drugs; Critical tags on fentaNYL and morphine |
| Q1 Unlabelled reactions? | 0 | ~5–10 | Pass. Strip: 5 on 4 drugs; Signal rows on semaglutide (2), methadone, liraglutide, dulaglutide |
| Q3 What changed? | 1 (`Y`) | ~10–15 | Pass on sample data. **Live feed is empty** (no build since 10 Nov) |
| Prove one flag | 2 (label → source link) | ~10 | Pass for recalls and signals |
| Prescriber call (semaglutide) | `/` + 3 letters + Enter | ~5 | Pass |
| Whole morning, 29 items | 1 Enter + 29 × (decision + reason) + 10 "next drug" Enters ≈ **69 keys** | not timed | Morning Run: ≈ 59 keys. **Shelf costs ~10 more** (one per drug hand-off). Trade accepted: those are her stopping points |
| Checkable rule | — | — | **Partial.** 13/13 drugs shown ✓; fixed row order ✓; Class I never dimmed ✓. **Fails:** the "Changed" sentence names its source but has no link yet; the "121 ranked" number opens nothing in the prototype; off-shelf buttons are not wired |
| Accessibility | — | — | Colour + word + shape ✓; 14 px minimum ✓; keyboard (`/`, `Y`, Enter, A/N, D/M/E, 1–4, Esc) ✓; focus rings ✓. **Dimmed labels in `Y` mode are below AA contrast on purpose**; they must not carry anything she needs |
| Fits 1440×900 | — | — | Opioid shelf + strip fit; GLP-1 shelf needs one scroll. 1280×800: 3 per row, no horizontal scroll |

## Build cost in our React app (rough, Claude hours)
| Piece | Hours |
|---|---|
| Group run items by drug in [data.ts](../../../../apps/morning-run/src/run/data.ts) (load Drug objects; order drugs by the same rules) | 3 |
| Shelf + label component, quiet fold, class shelves | 4 |
| Answer strip | 1 |
| Since-yesterday overlay from the change feed (one sentence per drug, with source link) | 3 |
| Move the existing card into a side panel; "next drug" hand-off | 3 |
| Lookup box (`/`), keyboard map | 1 |
| Compact density mode for scale | 2 |
| Accessibility pass, typecheck, live check | 2 |
| **Total** | **≈ 19 h** |

## Risks / not verified
- **Not tested with a pharmacist.** Dana is a persona. "Pharmacists think in drugs" is our assumption from the research, not an interview.
- **Since yesterday is mocked.** The 5 events are real (DailyMed labels 14–30 Oct, FDA recalls 7 and 21 Oct) but shown as one overnight. Live, the feed is empty.
- **Per-drug recall split is from local data** (25 matched locally vs 24 live). We dropped D-0094-2024 (oxycodone, Class III) to match the live 24; which recall differs live is not checked. The "+n recalls not ours" per drug comes from `n_active_recalls` minus matched, so it sums to 102 locally vs 101 live.
- **Signal strength is PRR** (how many times more often reported than expected) and its low 95% bound. The D052 columns are not on the Signal object yet (A027 gap). Serious-outcome counts and FDA communication flags are not in the Ontology, so no signal shows as red today; NAION is amber. Label status "not found" is from our label check, not a pharmacist.
- **Tall Man list** is from memory of the ISMP list; verify before build.
- **Class shelves at 500 drugs need a drug-class source** we do not have.
- A drug-centred view could hide **cross-drug** patterns (e.g. one compounder recalling semaglutide and tirzepatide: New Life Pharma). The off-shelf box and Under the hood still list by recall; a firm filter is a possible add.
- Drug-by-drug order means a Class II recall on a "changed" drug can come before a strong signal on another drug. The red rule still wins; amber order is a choice to review.
