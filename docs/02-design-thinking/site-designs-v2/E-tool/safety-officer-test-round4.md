# Persona test, round 4: Design E (the tool)

**Who:** Pharmacy Safety Officer persona ("Dana", PharmD). Simulated, not a real user. **Date:** 2026-11-28 · **Stage:** Test
**Looked at:** 12 screenshots in [help-shots/](help-shots/) (view date 26 Nov). I could not click, so click counts and link targets are estimates. Compared with [round 3](../persona-test-round3.md).

**TL;DR** Recalls: answered in 30 s, better than round 3. Unlabeled side effects: fast to see, but the list still opens with "A bone cancer · Morphine ≥ 29×". A P&T member will dismiss the whole tool on that. "What changed since yesterday": still not answered. The screen answers "since last data pull 10 Nov" instead. The date control is good. Pull now is not my job.

## 1. Morning run (view date 26 Nov)
| Question | Time | Where I looked | Verdict |
|---|---|---|---|
| Unlabeled side effects | ~90 s to see, proof not finished | Overview column "Top side effect, not on label" → Side effects → NAION → Label check ("Not found · Word search", "3 read · AI reader") → "Labels ↗" | NAION detail is strong: "Newest label 3 Nov · before the change", "Reports, not patients", "≈ 388 people", over-time bars that add up to 394. But the queue ranks bone cancer, early satiety and neck arteries above real candidates. |
| Active recalls | ~30 s | Overview "2 Class I recalls open" → Recalls (1 click) | Good. FDA product and reason text sit next to the plain summary. The decision buttons work (1/25 → 2/25). |
| Changed since yesterday | ~60 s, no clear answer | Changes → "Since last data pull 10 Nov" → Feed | Nothing tells me "nothing new since yesterday, because nothing was loaded". The feed is 14 of 16 rows of loads with compute-s and $. The badge "1" on Changes is not explained. |

## 2. Trust: can I trace a flag?
- **Recalls: yes, in 2 clicks** (Source ↗ on the FDA record). Still missing: **lot numbers**. NDC is still cut off ("76045-00"). No classification date. So "20 days to FDA class" cannot be checked: 4 Aug to 26 Aug is 22 days, and I don't know which dates were used.
- **Side effects: partly.** I can't see which label versions (set ID and date) were searched, or which words. Report line "Eye nerve damage (NAION) … FAERS Q1 + Q2 2026 files · 3 labels searched" has **no link**. I will not take that to P&T.
- **Numbers I doubt:**
  - Sources "Decision history" shows D-0094-2024 "Returned · closed" on 25 Nov. Overview says "Oldest open recall · Oxycodone · D-0094-2024". This is tagged Example, but on a printout it reads as a contradiction.
  - Changes: "Recalls reported 0" in the last 30 days, yet the feed filter says "Recalls · 1".
  - Recall tiles show "Open" as the big text with "Ended" as its label. Which is it? "92 days open" counts from the FDA report date (26 Aug), not the start (4 Aug). Say so.
  - Cost-per-day shows a run on 18 Nov. Every other screen says the newest data is from 10 Nov. Round 3 raised this too.
  - Key numbers say "Data to 10 Nov", but the side-effect numbers stop at 30 Jun (FAERS Q2). The Timeline hatching makes this clear. The Overview does not.

## 3. Date control
I would find it: it's blue, top right, and on every screen. **When I'd use it:** to rebuild "what did the tool show when I decided" for a P&T question or an incident review, and to step back a day for "what changed". **Problems:** Timeline has a **second** "As of" slider with its own buttons ("10 d ago", "1 wk ▸"). Two date controls means I won't know which one wins. Next to the view date, also show what the data covers ("data to 10 Nov · FAERS to 30 Jun"). In a past view, my decisions must also show as they stood on that date, or the audit story breaks.

## 4. Pull now
I would rarely use it. Fresh data is IT's job, and "Schedule: Manual" is the real cause of my Q3 failure. If I have it, I need these guards:
- Only a named role can press it.
- A confirm step that says which pipelines run, the estimated time and cost, and "no change to your decisions".
- Disabled in a past view.
- Blocked while a run is already going.
- Logged in Decision history with who and when.
- Afterwards, Changes shows exactly what the pull added.

FAERS shows "Within cycle", next to "Q3 2026 file … May be out · not loaded". If a new quarter may be out, the status should be amber.

## 5. Pharmacovigilance wording problems
- **Confounding by indication:** "A bone cancer" on morphine and "Hardened neck arteries" on liraglutide most likely come from the illness being treated, not the drug. Flag it ("likely the condition treated"), using the FAERS indication field, and drop these out of the top slot.
- **Literal "not on label":** "Feeling full very early" (early satiety, dulaglutide) and "Repeated bouts of severe vomiting" (semaglutide) are close to labeled GI effects (decreased appetite, vomiting). Show the MedDRA preferred term in the list. On the detail, show the nearest label term ("label says: vomiting").
- **Early satiety on dulaglutide** is 100% from one company, 62% sent by lawyers, and 100% serious. That is a litigation batch. "Read with care" is too soft for a row ranked #2. Rank batch-driven rows lower.
- "≥ 24× Vs other drugs, not risk": good, but name the method once (for example, the lower bound of the reporting ratio against all of FAERS).
- "Serious outcome 100%" should read "reported as serious". FAERS seriousness is the reporter's flag, not a finding.
- "Event to FDA 662 d" (Drugs table) and "Side effects above bar" (Timeline) are unexplained jargon. "Possible duplicates 17" of 36 needs a "so what".
- Recall text: write "hydromorphone (Dilaudid)", not "Dilaudid". "Due today" on a Class I recall reported 26 Aug: due under whose policy, and since when?

## 6. Top 5 fixes (ranked)
1. **Changes, top line.** Add "Since yesterday (25 → 26 Nov): no new data. Last new recall data 5 Nov, labels 10 Nov." Then list the items that changed since my last visit. Hide Loads from the feed by default and move them to Sources.
2. **Side effects + Overview ranking.** Mark indication-confounded and batch/lawyer-driven rows. Rank them below FDA action and health-professional-led rows. Show the MedDRA term plus the nearest label term on every row.
3. **Report, minutes lines.** Every line gets a clickable source. NAION links to the FAERS query and the exact label set IDs and version dates searched. Keep Example data off anything that prints.
4. **Recall detail.** Add lot numbers, the full NDC, the classification date, and "days open since FDA report 26 Aug". Fix the "Open / Ended" tile. Use generic name first: hydromorphone (Dilaudid).
5. **One date control.** Remove Timeline's separate slider, or tie it to the top bar. Show data coverage next to the view date. Turn FAERS status amber when a new quarter may be out. Move loads to a daily schedule (owner decision).

**What I'd check next:** click-test the "Labels ↗" and "Source ↗" targets. Do they open the exact label versions and the FDA recall page, or a search page or raw JSON?
