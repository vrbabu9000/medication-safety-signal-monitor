# Site designs v2: UI spec (type, words, layout), from the user's view

Date 2026-11-26 · Stage: Test → Ideate (round 2) · Applies to **A Shift board** and **C Formulary matrix** (B is parked).
Replaces nothing; v1 stays in `../site-designs-v1/` for comparison.

## Why v2
Your review of v1: the layouts are fine, but the **fonts are not dashboard/UI standard**, the **words are not simple**, and the design was **not researched enough from the user's side**. This spec fixes all three. Every rule below names its reason: user research ([S#] = [workflow research v1](../officer-workflow-research-v1.md) sources), a public UI standard, or our requirement (E#).

## 1. What was wrong in v1 (audit of the two home screens)

| # | Problem in v1 | Example on screen | Why it hurts her | Fix in v2 |
|---|---|---|---|---|
| 1 | Display fonts, not UI fonts | A: Atkinson Hyperlegible at weight 800; C: Red Hat Display | Reads like a poster; heavy weight shouts; not what clinical/enterprise tools use | One standard UI family per design, weights 400/500/600 only (§3) |
| 2 | Raw score numbers | "Score 4.9", "top score 3.6", "4.9" | She cannot tell if 4.9 is high. A number without meaning breaks the trust rule | "At least 29× more than expected" (§4.2) |
| 3 | System words | "IC025", "1 sender", "rep", "Assessing", "FAERS 2026Q2", "RxNorm 2 Nov" | Our engine's vocabulary, not hers | Word list (§4) |
| 4 | Cut-off text | "Morphine 2 mg/mL prefilled s…", "Optic ischaemic neuropathy (NAI…" | Drug names and doses must never be cut: a cut dose is a safety risk (ISMP error-prone abbreviations principle) | Wrap to 2 lines; short product names (§5) |
| 5 | Mixed urgency words | "Due today", "Look", "This week", "Today" | 3 vocabularies for one idea | One due vocabulary: **Due today / Due by 3 Dec / Due by 26 Dec** (§4.3) |
| 6 | Confusing counts | "25 of 126" next to "1 of 25 reviewed" | Two "of"s, two meanings | "25 recalls on our products" + "126 nationwide" as a small note; progress = "1 of 25 checked" |
| 7 | Prototype gaps shown to her | "15 more in the recall list", "—" = "none named in this prototype" | Looks like missing data; C's "—" reads as "no recall" | Use the **full live lists** (all 25 recalls, all 36 signals, pulled read-only from Foundry); empty cell = "None" only when truly none |
| 8 | Colour on part of the headline | C: "Two Class I recalls" in red inside a white sentence | Decoration, and red text is harder to read | Headline in ink; urgency shown by a red marker + word beside it |
| 9 | Freshness as codes | "FAERS 2026Q2 ✓ Recalls 28 Oct ✓ Labels 3 Nov ✓ RxNorm 2 Nov" | She asks "is this up to date?", not "which feed" | One line: "All 4 sources checked today · no failed pulls" (not "up to date": the FDA recall list itself was last updated 28 Oct) (details on Sources screen) |
| 10 | Rare medical terms with no help | "Atelectasis", "Hyperammonaemia", "Trigemino-cardiac reflex" | A pharmacist knows most, a committee reader may not | Short plain gloss under the term, grey, one line (§4.4) |

## 2. What we know about her (research → design rules)

| What the research says | Design rule |
|---|---|
| Recall notices reach her first by email/wholesaler/recall service; our weekly feed is the **cross-check and record** [S6][S16][S17] | Home says what is **still open**, not "new alarm". Each recall row shows its case state |
| A recall is a case with steps: assess → remove → notify → replace → return → close; monthly recall reports go to committee [S6][S5] | Recall rows show the step she is on; report screen shows time to close |
| Hospitals react to FDA communications and label changes; FAERS changes **quarterly** [S7][S9][S11]; D059 | Signals are framed as "for your quarterly review", never "due today", unless FDA has acted (NAION: FDA warning 9 Nov) |
| 1–2 people watch recalls; manual matching is slow [pharmexec trade interview; S18] | Show the product match evidence next to each recall so she does not re-search |
| Surveyors ask "show me your recall process and records" [S20][S21] | Every decision row shows who, when, why; Sources screen has the audit list |
| Trust rule (brief): every flag traces to its source | Every number links to its source: FDA recall record, label passage, FDA report counts |
| Your test (26 Nov): 15 seconds → big picture + summary + lists on one screen | Home order: verdict (1 line) → to-do (≤ 4) → the lists themselves. No scrolling at 1440×900 |
| Medication safety dashboard studies use think-aloud tests with real users; questionnaires miss problems (UCLA PIM dashboard; SMASH, Salford) | Next round: 💊 persona think-aloud on both designs, then a real pharmacist if we can (Q-G) |

## 3. Type (UI standard)

Public rules used: NHS England dashboard guide (sentence case, plain words, explain acronyms in a tooltip, numbers right-aligned, thousands separators, minimum size), NHS service manual (left-align text, regular + bold only, bold sparingly), common dashboard practice (tabular figures, hierarchy by weight not many sizes).

| Token | Size / line | Weight | Use |
|---|---|---|---|
| verdict | 28 / 34 px | 600 | The one sentence at the top |
| title | 20 / 28 | 600 | Screen title |
| section | 16 / 24 | 600 | Panel / lane / table title |
| body | 15 / 22 | 400 | Sentences, list rows |
| table | 14 / 20 | 400 (key cell 500) | Table rows |
| label | 13 / 18 | 500 | Column headers, field labels (sentence case, never all caps) |
| meta | 12 / 16 | 400 | Source line, dates, glosses. Smallest size allowed |

- **A Shift board: IBM Plex Sans** (IBM's enterprise UI family, used in data-dense ops tools; clear 0/O and 1/l/I for recall codes and doses).
- **C Formulary matrix: Inter** (the most common screen UI family; tall x-height reads well on dark backgrounds).
- Both: `font-variant-numeric: tabular-nums` on all numbers; numbers right-aligned in tables; first column left-aligned; thousands separators (112,128); no monospace; no italics.

## 4. Words (one word list for both designs)

### 4.1 Names of things
| System / v1 word | On screen in v2 |
|---|---|
| Recall (openFDA enforcement) | **Recall**; class shown as "Class I" with gloss once: "could cause serious harm or death" (FDA definition [S7a]); Class II "could cause temporary harm"; Class III "unlikely to cause harm" |
| Signal / strong signal | **Side effect not on the label** (screen name); in rows: the reaction name |
| FAERS | "FDA side-effect reports" (tooltip: FAERS) |
| DailyMed | "drug labels" |
| RxNorm | hidden from her; Sources screen: "drug name list (RxNorm)" |
| Case | **Case** (her word for tracked work) |
| Triage decision | "Decision" |
| Trust & data / data health | **Sources and audit** |
| What changed | **Changes** |
| Morning check / Do now | **To do** |
| Reviewed | **Checked** ("1 of 25 checked") |

### 4.2 Numbers that need meaning
| Number | Show as | Rule |
|---|---|---|
| IC025 (cautious score, log2) | "**≥ 29×** more than expected" | 2^IC025, rounded down to a whole number. 4.9→29, 4.8→27, 4.7→25, 4.6→24, 4.2→18, 4.1→17, 3.6→12. Tooltip: "Cautious estimate (IC025): even the low end says this reaction is reported at least 24 times more often with this drug than expected" |
| Report count | "394 reports" | Thousands separator; never abbreviated |
| Top-sender share ≥ 50% | "▲ 68% from one company (Novo Nordisk)" | Name the company when we have it (NAION only); otherwise "from one company" |
| Few reports flag | "▲ Few reports, number may change" | Only where the data says so (fentanyl trigemino-cardiac reflex) |
| PRR (NAION only) | "112× (low end 92×)" on the signal page | Detail page only |

### 4.3 States, decisions, due dates
| System | On screen |
|---|---|
| no case | Not started |
| assessing | Checking |
| in_progress | Steps under way (shows "2 of 4 steps") |
| watching | Watching |
| waiting_committee | Waiting for committee |
| closed | Done |
| Decision buttons, recall | "Affects us" · "Not us" · "Can't tell yet" |
| Decision buttons, signal | "No action needed" · "Watch" · "Take to committee" |
| Checklist | Pulled · Units told · Replaced · Returned |
| Due (our rule, an assumption) | "Due today" (Class I) · "Due by 3 Dec" (Class II, 7 days) · "Due by 26 Dec" (Class III and signals, 30 days). Small "our rule" link to the rule |

### 4.4 Plain glosses for rare terms (one line, grey, meta size)
NAION → "sudden damage to the eye's nerve, vision loss" · Ewing's sarcoma → "a bone cancer" · Cyclic vomiting syndrome → "repeated bouts of severe vomiting" · Early satiety → "feeling full very early" · Atelectasis → "part of a lung collapses" · Hyperammonaemia → "high ammonia in the blood" · Malnutrition → "not enough nutrition" · Diabetic metabolic decompensation → "diabetes going badly out of control" · Trigemino-cardiac reflex → "sudden slow heart rate set off by a facial nerve". For other reactions in the full list, add a gloss only if the term is not everyday clinical English; never guess a meaning you are unsure of (leave it out).

### 4.5 Sentences
- Verdict: plain fact + action, ≤ 15 words. "2 recalls need action today." Sub-line names them.
- Buttons say what happens: "Mark as affects us", not "Submit".
- Empty states give direction: "Nothing new from the FDA in 14 days. Next recall update expected Wed 2 Dec."
- No "hit", no "look", no exclamation marks, no internal codes on the home except recall numbers (she quotes them to the buyer).

## 5. Layout rules (both)
- Home at 1440×900, no page scroll. Lists may scroll inside their panel.
- Never truncate a drug name, dose or reaction. Short product names: "Morphine 2 mg/mL syringe (Simplist)", "Fentanyl 25 mcg/h patch".
- Colour: red = act today, amber = check soon, green = done/nothing to do, one blue = clickable. Always with a word and a shape (● ▲ ✓). Class III and signals for quarterly review get no status colour.
- Max 4 items in "To do". Each item: action verb + product + due.
- One freshness line, not four codes.
- "?" help: small, on hover/focus, plain words.
- Examples (case states, history) marked "example" once per panel, not on every row.
- Sources screen also carries **Cost of data loads** (E15, out of her way): compute-seconds per source change and the 30-day total, from [A022](../../05-approaches/A022-compute-cost-observability.md), dated.

## 6. How we will test v2
1. Screenshot both homes at 1440×900 and 1280×800: no scroll, no cut-off text.
2. 💊 Safety-officer persona, think-aloud, 15 seconds per home: "What do you need to do, and by when?" Pass = names both Class I products and "today" without help.
3. Word check: no word from the left column of §4.1 appears on any screen except in tooltips.
4. Contrast ≥ 4.5:1 on all text (C is dark: check muted text).
