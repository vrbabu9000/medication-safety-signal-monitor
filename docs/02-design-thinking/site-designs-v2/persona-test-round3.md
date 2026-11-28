# Persona test, round 3: Design A (Shift board) vs Design C (Formulary matrix)

**Who:** 💊 Pharmacy Safety Officer persona ("Dana", PharmD, medication safety officer, 600-bed system). Simulated think-aloud, not a real user.
**Date:** 2026-11-26 · **Stage:** Test (design thinking)
**What was looked at:** [A index.html](A-shift-board/index.html), [C index.html](C-formulary-matrix/index.html), all 7 screens each, at 1440×900 and 1440×1800. Data = the live snapshot of 26 Nov ([live-data-2026-11-26.json](live-data-2026-11-26.json)).
**Method note:** I could not click in a live browser. I rendered each screen and read the HTML to see where links go. Click counts are estimates.

---

## TL;DR

- **Both designs answer "recalls" and "what changed" in under 2 minutes.** Neither lets me prove "not on the label" in 2 clicks. The label link goes to a DailyMed *search page*, and the FDA links open raw JSON.
- **A is the one I would trust on a P&T morning.** It has the per-label proof table, "minutes" lines with sources, and the freshness warning on every screen.
- **C is the one I would open first.** The 13-drug grid is the fastest way to see "is my drug clean?".
- **Pick: A as the base, with C's drug grid on the home page.**
- **Biggest trust risk (both):** the side-effect list leads with cancers on opioids ("Ewing's sarcoma, morphine, ≥ 29×"). A P&T member will laugh at that. It is almost certainly the illness being treated, not the drug.

---

## Design A: Shift board

### 1. 15-second test (home.png only)

**Out loud:** "Two Class I recalls due today: morphine Simplist syringe and fentanyl Alvogen patch. Then semaglutide NAION by 26 Dec, and 19 Class II by 3 Dec. Nothing new since 10 Nov, but the data is 16 days old. So I am fairly sure about the to-do, not sure the list is complete."

**How sure:** about 70%. The orange line "Data last loaded 10 Nov · loads are started by hand" is what drops my confidence. Good that it is there.

| Order | What I looked at |
|---|---|
| 1st | "2 recalls need action today." (big headline, red edge) |
| 2nd | The numbered "To do" list on the right (4 items with due chips) |
| 3rd | The three column counts: 25 / 36 / 0 |

Noise in the first view: the long Class II recall list under the headline repeats the To-do. "126 nationwide" is not my problem. "Case states are examples" is small but needed.

### 2. Tasks

| Task | Screens visited | Clicks (est.) | What worked | Confusing or untrustworthy |
|---|---|---|---|---|
| **a. Morphine D-0788-2026** | Home → Recalls (morphine preselected) | 1 | FDA product text and FDA reason in quotes next to my plain summary. Quantity (625,500). "Does it affect us?" with Affects us / Not us / Can't tell yet. Checklist Pulled / Units told / Replaced / Returned. | **No lot numbers.** The FDA record has a lot field; it is not shown. "Check lot number against our stock" — against what? NDC shows as "76045-00", which looks cut off. "Labelled morphine, holds Dilaudid" — say *hydromorphone*; a tech may not connect Dilaudid to a 5–10× potency risk. "Due today" on a recall the FDA reported 26 Aug: due since when? "FDA recall record" opens raw JSON. |
| **b. Semaglutide NAION** | Home → Side effects (NAION preselected) | 1 to see it; 2 to reach labels | Per-label table: "Word search: No optic-nerve term found / Read by AI: Found retinopathy, not NAION". FDA 9 Nov warning box. "Could the number be misleading?" (68% one company, 394 reports, PRR 112× agrees). This is close to what I need. | "Label 1 of 3" — which product, which version, which date? No set ID. Which words did the search look for? "Open Semaglutide labels" goes to a DailyMed search, not the exact 3 versions you read. So I **cannot prove absence** to P&T. "ranked 2 of 3 for this drug" means nothing to me. |
| **c. Prescriber: tramadol** | Drug lookup → type or tap Tramadol | 2 | One line: "▲ 2 recalls · Check product and lot. 3 side effects…" Table of both recalls with reasons. | Opens on Morphine, not empty. The answer to "is it OK?" is buried: two Class II (nitrosamine 500-count Amneal; baclofen tablet in Advagen 1000-count bottle). I need "Yes, safe to prescribe; pharmacy is checking 2 bottle sizes." Side effects "Electric shock sensation" (10 reports) is not something to tell a prescriber. |
| **d. Committee report** | Committee report | 1 + print | Two count blocks plus **"Lines for the minutes"** with an FDA source per line and "Open case". "Print or save as PDF". This is usable. | Mixes real and example numbers ("Time to close 2 days example", "Oxaydo Done example"). If I print this today, I print fake data. "Most reports from one company (50% or more) 12" — so what? Needs a sentence. |
| **e. Fresh? Cost?** | Header banner (any screen) → Sources and audit, scroll | 1 + scroll | Banner on every screen. Sources table: "16 days, expected daily", "21 days, expected weekly", "2 of 4 overdue". | "Nothing loaded since 18 Nov" (ledger) vs "Data last loaded 10 Nov" (banner). What loaded on 18 Nov? The cost block is long and for engineers: "compute-seconds", "calibrated estimate", "Old access test (first day)", "Ontology indexing". Two cost tables with different windows (4–26 Nov ≈ 14,100; 30 days to 9 Nov = 18,430). |

### 3. Words I did not understand or would misread (A)

| Exact text | Problem |
|---|---|
| "Requirements E5, E2, E4" / "Requirement E12" | Internal codes. Remove from my screen. |
| "≥ 24×" / "more than expected" | Expected by what? Compared with all other drugs in FAERS? Say it under the number. |
| "ranked 2 of 3 for this drug" | Ranked by what? Why only 3? |
| "Case states are examples" / "example" | OK for a prototype. Fatal if printed. |
| "Labelled morphine, holds Dilaudid 0.5 mg/0.5 mL" | Name the drug (hydromorphone), not a brand. |
| "Due by our rule" / "Due today under our rule (an assumption)" | Whose rule? Our P&T policy should own it. Fine, but say "our policy (draft)". |
| "Calibrated estimate", "compute-seconds", "Ontology indexing", "Old access test (first day)", "Analysis", "Checks" | Engineer words. Not mine. |
| "Second measure: 112× (low end 92×) by a second method (PRR)" | PRR unexplained. OK to keep for P&T, needs a one-line gloss. |
| "Units told" | Told what? "Units notified". |
| "8 failed" | Failed loads = missing data? Tell me if any of *my* numbers are affected. |
| "126 nationwide" | Fine, but not needed on home. |

---

## Design C: Formulary matrix

### 1. 15-second test (home.png only)

**Out loud:** "Two Class I recalls today: fentanyl patch and morphine syringe. It says *Pull* them. Morphine row has a Class I, a Class II pair and a Class III. Semaglutide has 5 Class II recalls and the NAION warning. Hydrocodone, hydromorphone, dulaglutide: no recalls. Data from 10 Nov, loaded by hand."

**How sure:** about 60%. The grid makes me feel I see everything. But "Pull fentanyl 25 mcg/h patches" tells me to act before I know if we hold those lots. And the side-effect column ("Ewing's sarcoma", "Microcephaly", "Gastric cancer") makes me doubt the whole tool in 15 seconds.

| Order | What I looked at |
|---|---|
| 1st | "2 recalls need action today." headline |
| 2nd | The 4 To-do tiles ("Pull fentanyl…", "Pull morphine…") |
| 3rd | The drug grid, scanning down the Recalls column |

Noise: the right-hand "Everything that needs you" list repeats the grid and the To-do. Dark theme is hard to read with amber-on-navy at small size.

### 2. Tasks

| Task | Screens visited | Clicks (est.) | What worked | Confusing or untrustworthy |
|---|---|---|---|---|
| **a. Morphine D-0788-2026** | Home → Recalls (via tile or row) | 1 (Recalls opens on **fentanyl** if I use the tab, so 2) | One table with Recall number and FDA report date per row: I can see age at a glance. Detail: firm, FDA report date, recall start, amount, FDA text, "Does it touch us?", Affects us / Not us / Can't tell yet, Steps, History. | Same missing **lot numbers** and cut-off NDC. "Matches 1 product **we hold**" — the tool does not know what we hold; it knows our formulary. That is an overclaim. "Pull morphine 2 mg/mL syringes" on home is an order the tool cannot justify. "Amount recalled" link opens JSON. |
| **b. Semaglutide NAION** | Home → Side effects (NAION preselected) | 1 | "Why is this number big?" in plain words ("Compared with all other drugs… at least 24 times more often"). Company named (Novo Nordisk; Eli Lilly for dulaglutide). FDA box explains AI found retinopathy, a different condition. Source line under Decision. | Proof is **one sentence**: "Searched 3 labels: not found." No per-label table, no version, no search terms. "Open the labels" = DailyMed search. "FDA safety notices" = the general DSC index, not the 9 Nov notice. Weaker proof than A. |
| **c. Prescriber: tramadol** | Drug lookup → tap tramadol | 2 | Best one-line answer of the two: "Tramadol: 2 active recalls on products we hold. 3 side effects not on the label, for quarterly review." Clean two-column layout. | Same overclaim "we hold". Firm shown as "Rubicon" while A shows "Advagen" for the same recall (D-0487-2024). The FDA text says distributed by Advagen, made by Rubicon. Pick the name on the bottle. Faster still: tramadol is one row on the home grid, so 0 clicks if I just need "any recall?". |
| **d. Committee report** | Committee report | 1 + PDF | Clean counts. "None yet" is honest. Each line links to its list. | **No "lines for the minutes"**. No per-item source in the report itself. I would have to build the narrative by hand. "Proposed for this meeting 1 (example)" — still example data. |
| **e. Fresh? Cost?** | Home (freshness line) → Sources and audit | 1 + scroll | Changes screen has a per-source table with "New for our drugs: 0" and "Re-open a case? No". Good. Cost has "Per month before the fix ≈ 43,000 / after ≈ 24,500". | Freshness line only on home, not on every screen. Cost is three tables of engineer numbers. Same "since 18 Nov" vs "10 Nov" puzzle. Decision history uses a made-up person, "J. Patel"; an audit trail must not show invented names, even as an example. |

### 3. Words I did not understand or would misread (C)

| Exact text | Problem |
|---|---|
| "E5 recall as a case · E2 source · E4 action", "E11 monthly report", "E14 data health" | Internal codes on every screen title. |
| "Pull fentanyl 25 mcg/h patches" / "Pull morphine 2 mg/mL syringes" | An order, not a check. Should be "Check stock". |
| "Recalls on products we hold" / "Matches 1 product we hold" | The tool knows the formulary, not stock. |
| "≥ 24× more than expected (cautious)" | "cautious" is odd. Say "at least". |
| "Simple ratio: 112× (low end 92×)" | Unexplained. |
| "#2 of 3 for semaglutide" | Rank of what? |
| "Worth knowing" | Vague column name. "Caution" or "Read with care". |
| "Trigemino-cardiac reflex ≥ 11× +2 more" | Clinically odd lead signal for fentanyl; "+2 more" hides the rest. |
| "Case states: example" / "J. Patel" | Fake data and a fake person. |
| "Click a cell to filter the list." | Which list? |
| "Old access test, first day (1 load)", "Rebuilds started by hand", "compute-seconds", "Ontology indexing" | Engineer words. |
| "Due dates: our rule" | Same as A. |

---

## Problems in both designs (the ones that block P&T)

| # | Problem | Why it matters to me |
|---|---|---|
| 1 | **Label proof is a DailyMed search link**, not the exact label version, section and search terms the tool used. | "Not on the label" is the whole product. I must show P&T *which* label, *which* date, *what* was searched. |
| 2 | **FDA source links open raw openFDA JSON.** | I cannot put JSON in front of a committee. Link to the FDA enforcement report page, and show the fields on screen. |
| 3 | **No lot numbers** (the FDA record's lot / code field), and the NDC looks truncated ("76045-00"). | I cannot check stock without lots. "Check lot numbers against the FDA text above" — the text has none. |
| 4 | **Cancers and indication effects lead the side-effect list** (Ewing's sarcoma, gastric cancer on opioids; microcephaly on fentanyl). | Likely the disease being treated or a pregnancy exposure, not a new drug effect. One of these on the first screen kills trust. |
| 5 | **"Due today" on old recalls** (fentanyl D-0245-2025, FDA report 26 Feb 2025). | It is due today only because the tool is new. Say "Not yet checked by us · FDA report Feb 2025". |
| 6 | **Example data mixed into real screens** (report, history, case states). | One print of the committee report with fake "Done" rows is an incident. |
| 7 | **"Nothing new at last load (10 Nov)"** may be wrong. Our own log says the 10 Nov label load added a new tramadol label. **Unverified;** worth a check. | If "Changes" misses a new label, question 3 is not answered. |
| 8 | **Cost section is for the engineer, not me.** | Fine to keep, but behind a "For IT" fold. |

---

## Comparison

| Measure | A Shift board | C Formulary matrix |
|---|---|---|
| **15-second clarity** | Clear: headline + numbered To-do with due chips. Calm, light, easy to read. | Clear headline, but "Pull…" is wrong, and the dark theme plus odd side-effect column muddy it. |
| **Task speed** (a–e, est. clicks) | 1 · 1–2 · 2 · 1 · 1 = **about 6–7** | 1–2 · 1 · 0–2 · 1 · 1 = **about 4–7** (grid answers "any recall?" with 0 clicks) |
| **Trust / proof** | **Better.** Per-label table, FDA text in quotes, "Could the number be misleading?", minutes with sources, freshness on every screen. Still no exact label link or lots. | Weaker. One-line label proof, "we hold" overclaims, invented auditor name, report has no sources. Better at naming the reporting company. |
| **Words** | Mostly plain. Leaks: E-codes, "ranked 2 of 3", "Units told", cost jargon. | Plain sentences in "Why is this number big?". Leaks: E-codes in every title, "Pull", "Worth knowing", "cautious", "#2 of 3". |
| **Daily feel** | A quiet worklist. I would use it every morning. Some scrolling in the long lists. | A dashboard that feels complete. Good for a glance, tiring to read in dark mode for 15 minutes. |
| **Committee report** | Ready to edit: minutes lines + sources. | Counts only. |
| **Drug lookup** | Full tables, starts on morphine. | Best one-line answer; tramadol row is also on home. |

---

## My pick

**💊 Pharmacy Safety Officer view:** **A**, with two parts taken from C.

Why A: it is the one where I can defend a flag. The label table, the quoted FDA text, the misleading-number check and the minutes-with-sources report are what get me through P&T. The light theme and numbered To-do suit a 15-minute morning.

**A mix is better.** Take from C:
1. **The 13-drug grid** (drug · recalls · top side effect · case) as a block on A's home, under the To-do. It answers "is my drug clean?" with 0 clicks.
2. **C's plain "Why is this number big?" paragraph** and the named reporting company (e.g. "Eli Lilly") in A's side-effect detail.
3. **C's recall table columns** (recall number + FDA report date per row) in A's recall list, so I can see age.
4. **C's one-line drug lookup answer** at the top of A's Drug lookup.

Do not take from C: "Pull…", "products we hold", the dark theme, the invented auditor name.

---

## Top 8 fixes, ranked

| Rank | Tag | Change | Exact element / text |
|---|---|---|---|
| 1 | [both] | **Make label proof click-through to the exact label.** Per label: product name, DailyMed set ID, version date, section searched, search terms used, and a link to *that* version. | A: "Label 1 of 3 / No optic-nerve term found" rows and "Open Semaglutide labels". C: "Searched 3 labels: not found … Open the labels". Replace `dailymed…/search.cfm?query=` links. |
| 2 | [both] | **Show lot numbers and full NDC from the FDA record** in the recall detail; fix the cut-off NDC. | A/C recall detail: "Product (FDA text)" / "FDA product text" ("NDC Number 76045-00"). Add a "Lots (FDA text)" row. Change "Check … lot number against our stock" to point at it. |
| 3 | [both] | **Flag likely indication or disease effects** (cancers, congenital effects, "disease progression") and sort them below the others, or hide them behind "show likely confounded". | "Ewing's sarcoma Morphine ≥ 29×", "Gastric cancer Hydrocodone", "Microcephaly Fentanyl"; C home column "Side effects not on label, look at first". |
| 4 | [both] | **Replace raw JSON source links** with the FDA enforcement report / FAERS public dashboard page, and keep the fields shown on screen. | A: "FDA recall record", "394" link. C: "D-0245-2025", "112,128 cartons", "126 … source", "FDA safety notices" (point to the 9 Nov NAION communication). |
| 5 | [C] | **Stop telling me to pull stock, and stop saying "we hold".** | "Pull fentanyl 25 mcg/h patches" → "Check our stock: fentanyl 25 mcg/h patch". "Recalls on products we hold" / "Matches 1 product we hold" → "on our formulary". |
| 6 | [both] | **Block example data from the printed report and audit trail.** Either hide example rows when printing or stamp "PROTOTYPE – NOT REAL" on every page. Remove invented names. | A report: "Time to close 2 days example", "Oxaydo … Done example". C: "J. Patel" in Decision history and recall History. |
| 7 | [both] | **Say why an old recall is "due today".** | A/C "● Due today" chip on D-0245-2025 → "Not yet checked by us · FDA report 26 Feb 2025". |
| 8 | [both] | **Remove requirement codes and engineer words from my screens; fold cost under "For IT".** | A: "Requirements E5, E2, E4" etc. C: "E5 recall as a case · E2 source · E4 action" etc. Both: "Cost of data loads" block → collapsed "For IT: cost of data loads". Explain "18 Nov" load vs "last loaded 10 Nov". |

Next in line (not top 8): rename "Units told" → "Units notified"; explain "ranked 2 of 3" / "#2 of 3" or remove it; Drug lookup in A should open empty with a one-line answer; put the freshness banner on every C screen; pick one firm name per recall (the name on the bottle).

---

## What I would check next

1. **(Claude)** Check whether the 10 Nov label load really had "nothing new" for our 13 drugs. COMPASS says it added a new tramadol label (1,321 → 1,322). If so, both Changes screens are wrong.
2. **(Claude)** Confirm the openFDA recall records carry a lot/code field for D-0788-2026 and D-0245-2025, and whether the NDC is truncated in our clean data or only in the display.
3. **(you)** Decide the "label proof" link target: exact SPL version URL per label. This is fix 1 and it is the one P&T will ask about.

## Assumptions

- I treated the 26 Nov snapshot numbers as correct. I did not re-query Foundry.
- Click counts are estimates from rendered screens and the HTML link targets, not timed clicks.
- "Due" rules (Class I same day, II 7 days, III 30 days) are the prototype's working rule, not hospital policy.
- The confounding comment on cancers is clinical judgement, not a computed result.
