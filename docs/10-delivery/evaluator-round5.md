# Evaluator round 5: Demo 2 red team (28 Nov 2026)

🧐 **Evaluator / Red Team view.** Read-only review. Nothing was built, run in Foundry or committed. Sources: [COMPASS.md](../../COMPASS.md) (v80–v93 rows), [DEMO2-TRACKER.md](../../DEMO2-TRACKER.md), [brief summary](../00-brief/brief-summary.md), [demo2-plan-v1](demo2-plan-v1.md), [approaches INDEX](../05-approaches/INDEX.md) (A035, A042–A046), [DECISIONS](../06-decisions/DECISIONS.md) (D069–D073), [faers-analytics-in-foundry-v1](../04-architecture/faers-analytics-in-foundry-v1.md), [foundry/README](../../foundry/README.md), [apps/morning-run/README](../../apps/morning-run/README.md), [E-tool](../02-design-thinking/site-designs-v2/E-tool/) (persona tests, evaluator round 1, data files), [ai-eval-v1](../../eval/ai-eval-v1.md), [optimization log](../08-optimization-log/optimization-log.md).

**TL;DR**: The pipelines and the measuring habit are strong. The demo surface is not yet trustworthy. Three things a reviewer can break in 5 minutes: (1) the new UI does not write back to the Ontology (decisions are "practice" or stay in the browser), (2) the data is stale (last load 10 Nov, FAERS stops 30 Jun, no schedules), so "what changed since yesterday" has no real answer, and (3) the AI is graded by Claude against a Claude-written key, and by our own measure it changes **0** verdicts. Overall **3.2 / 5**. That is the same as the hand-in, even though the build grew a lot. Most new work went into the screen and the cost story, not into the three rubric rows that are weakest.

> Rubric reminder: "A partial build with clear reasoning is a better result than a complete one you cannot explain." The two milestone teach-backs (M1, M2) are still parked and M6 (demo) has not started. **The biggest risk is not the code. It is whether the presenter can explain it live.**

---

## 1. Rubric table

Rubric wording is from the [brief summary](../00-brief/brief-summary.md#how-it-is-judged).

| Area | Rubric ("good" means) | Score | Evidence | Gap a reviewer will find |
|---|---|---|---|---|
| **Architecture** | "Clear raw→ontology. Drug identity resolved once, in the right place. Another engineer could extend it without asking." | **3** (was 4 at hand-in) | raw → clean → curated → Ontology with RIDs in [foundry/README](../../foundry/README.md); identity in `clean_drug_*` (step 4); FAERS analytics as normal transforms ([faers-analytics-in-foundry-v1](../04-architecture/faers-analytics-in-foundry-v1.md)) | The new app layer adds a **second path that skips the Ontology**. (a) `app_design_e_payload` is a dataset of **JSON blobs, one row per browser global** ([app_design_e_payload.py](../../foundry/pipelines/ontology/app_design_e_payload.py)). That is a UI cache living in the gold layer. (b) `/drugs` reads datasets through the Datasets API, not objects. (c) Design E runs as a static prototype **inside an iframe** in the React app ([A046](../05-approaches/A046-design-e-in-the-real-app.md)). (d) The rules exist twice: in Python (Foundry) and in JS/TS (`faers.js`, the TS port of `loads_export.py`), kept in line only by equality checks. Another engineer would have to ask which copy is the truth. The formulary list is still copied in several places (rubric v2; [A038](../05-approaches/A038-add-a-drug.md) parked) *(not re-counted today)* |
| **Optimization** | "Deliberate incremental vs full rebuild, partitioning, LLM not re-run needlessly. Measured." | **4** | O1/O1b cache (0 model calls on rebuild), O3 DailyMed reuse, O4 write-on-change (−48%), O5 crossover, O7 no-change rebuild → jobs Aborted; partitioning "no" with a reason (D048) in the [optimization log](../08-optimization-log/optimization-log.md). The ledger accuracy test failed (+28%) and the failure was logged (D070). That is the right behaviour | Most timings are **one run**. The D070 rate (1.53) is fitted **in-sample** (21/27) and the out-of-sample check T1.8 is still pending. So "≈ 8,343 compute-s since 4 Nov" is a calibrated estimate, not a measurement. The O7 next-day indexing check is still pending. "Mostly start-up cost" is still not measured (D048). Evaluator round 1 found the AI reader was **rebuilt by hand 8 of 9 times**, which defeats the cache we sell in O1 |
| **Data judgment** | "Found the data problems, fixed the ones that matter, honest about the rest." | **4** | 59+ DQ items; PRR outlier traced and fixed by IC025 ranking (D052); sender names merged, possible duplicates and batch weeks shown (D069 v2); random tie order found and fixed (F-A3); "reports, not proof" on screen; 286/286 and 9/9 equality checks | **Freshness is the data problem we did not fix.** Last load 10 Nov. FAERS Q3 probably published ≈ 30 Oct and not loaded (DQ56, "Suspected"). syn_v3 is in the repo but Foundry is still on syn_v2. No pharmacist has checked the synonym bands. Scope is 13 drugs across **two** classes. The brief says "one drug class or 50–200 drugs". It is decided (D031 v5), but expect the question |
| **Application** | "Answers the 3 questions fast; every flag traces to source." | **3** | Recalls answered in ≈ 30 s with Source ↗ in 2 clicks; NAION trace strong; as-of date on every tab; "Since yesterday" added (fix round 2); `/app` runs design E on live Ontology + ledger data ([A046](../05-approaches/A046-design-e-in-the-real-app.md)) | (1) **Write-back:** the brief asks for "a triage button that writes back to the ontology". In design E, decisions are validate-only ("practice") or kept in the browser (A046 "Known limits"). Only the old Workshop module really writes back. (2) **"Label passage shown next to what the AI extracted":** the design E data (`data.js`) has no quote field. I could not find a side-by-side passage view *(not clicked through live; please verify)*. (3) Q1 took ≈ 90 s and Q3 was "not answered" in persona round 4. Fix round 2 says this is fixed, but **nobody re-tested it**. (4) Every time and click count is from a **simulated** persona looking at screenshots ("I could not click"). No human has used a stopwatch on it (T5.5). (5) It runs on localhost only, with a ~6 s empty shell before anything shows |
| **AI reliability** | "Can say how often extraction is wrong and how you know. (Stretch: notice if it gets worse.)" | **2** (was 3 at hand-in) | Grounding 745/745 exact quotes (real and measured); F1 0.97 on 35 items ([ai-eval-v1](../../eval/ai-eval-v1.md)); drift *replay* table (A017) | **"How you know" = Claude graded Claude.** The 35-item key was written by Claude and scored on a Claude model. The long sections (≈ 411 of 448 items) are unscored. Drift after a model or prompt change is designed but has never been run. The screen shows no AI error rate (evaluator round 1). Worst of all, A042 measured that the **AI flips 0 verdicts today; the synonym table does**. A reviewer will ask why the LLM is there at all. Nothing in this area has moved since the hand-in, while the bar went up |
| **Communication** | "Plain trade-offs, incl. 'what I'd do with another month'." | **3** | Approach file for every try (A000–A046, drops kept); decision change table; honest "Known limits" lines; another-month roadmap | The trail is too big and partly stale. [DEMO2-TRACKER](../../DEMO2-TRACKER.md) header says "Updated 2026-11-18 · Compass v59". Its M2 row still says "≈ 14,100 compute-s". The INDEX row for A035 says "≈ 14.1K" while the cell next to it says 8,343. Tracker "Parked" says "nothing committed since v45", but commits exist. COMPASS still says "Next milestone: M5 slice 2 (D052…)" from 19 Nov, "Top risk: OSDK may not be available" (settled in v55), "Demo 1 held (to confirm)" and "Active decisions D001–D048". Teach-backs M1 and M2 are parked. M6 is "Not started": no story, no drill, no rehearsal |
| **Overall** | | **3.2** | | Weakest row: **AI reliability** |

**Weakest point.** AI reliability. It is self-scored, it is small, and by our own measurement the AI changes no outcome.

**The demo Q&A question:** *"If I deleted the LLM step tonight, which flag on this screen would be different tomorrow?"* Today the honest answer is "none". Have a measured answer ready. Better: have a case where the AI catches a label mention that the word search misses, or say plainly what the AI is for (grounded quotes for the trust trail) and what it costs (≈ 1,182 compute-s, 14% of compute).

---

## 2. Top 10 risks for Demo 2

| # | Risk | What the reviewer asks / what breaks | Can we answer today? | Mitigation |
|---|---|---|---|---|
| 1 | **No real write-back in the new UI** | "Click triage. Now show me the object in Ontology Explorer." Design E only validates (practice) or stores the decision in the browser. A refresh in another browser loses it | No, not from `/app` | Wire one decision to a real Case Action apply, or switch to the Workshop triage button for this beat on purpose and say why |
| 2 | **Stale data / "since yesterday" is empty** | "It's December. Why does your data stop on 10 Nov, and FAERS on 30 Jun?" There are no schedules ("Schedule: Manual"). Q3 FAERS is probably out (DQ56) | Partly: honest, but it looks broken | Load Q3 (if published) plus a recall and DailyMed pull before the demo. Set **one** real schedule (recalls daily) so a "since yesterday" change exists |
| 3 | **AI is self-scored and flips 0 verdicts** | "Who wrote the answer key? How often is it wrong on Adverse Reactions sections? What does the AI add?" | Weak | You (not Claude) hand-label one long section (30–50 items) as an independent key. Score it and show the error rate on screen. Prepare the "what the AI is for" answer |
| 4 | **Snapshot vs live confusion** | The chip says "Live 2 of 3" or "Snapshot · 27 Nov". FAERS, timeline, as-of and recall codes are still **laptop snapshots** until `app_design_e_payload` is built (`rid: null` in [payload.ts](../../apps/morning-run/src/designE/payload.ts)). "Live = snapshot exactly" only proves one frozen state matches, not that it updates | Partly | Build the payload, set its RID and confirm the chip says all live. Then change one input (a pull) and show the screen move |
| 5 | **Sign-in / OAuth on localhost** | Token expiry, the CORS proxy and the redirect URL fail on stage. Being signed in as the owner hides permission problems | Untested on a clean machine | Rehearse from a fresh browser profile. Keep a recorded fallback and screenshots |
| 6 | **~6 s empty shell on load** | The first impression is a blank screen while the ledger loads. This was observed once, with no breakdown | No numbers | Show the snapshot at once, swap in live data when it arrives, measure load time over 5 runs |
| 7 | **5-user cap / reviewer access** | "Can I try it myself?" Developer Tier allows 5 users (1 used). Sign-ups were paused 23 Oct. Hosting is "offered" but not requested ([A046](../05-approaches/A046-design-e-in-the-real-app.md) Hosting) | No | Request the subdomain, deploy, and test with a second, Viewer-only account before promising access |
| 8 | **Cost numbers rest on two assumptions** | "Is $0.05 per compute-hour your Foundry price?" (No, it is a cloud floor, D071 proposed.) "Your ledger failed its own test. Why trust 8,343?" (In-sample fit only, T1.8 pending) | Yes, if said plainly | Run T1.8 on the next read and show pass/fail. Keep the ▲ Placeholder tag visible on every $ |
| 9 | **Two sources of truth for the rules** | "Change the batch rule. How many places do you edit?" Python in Foundry plus JS in design E plus a TS port of the ledger | Partly (equality checks exist) | Say it is pilot debt. Name the end state: Foundry computes, the UI only reads. Put it in the another-month list |
| 10 | **Presenter ownership** | Boss-style follow-ups on PRR vs IC025, the ledger rate, the incremental crossover. Teach-backs M1/M2 are parked, M6 is not started, 0 rehearsals | Unknown | Do the teach-backs, a hard-question drill and 2 timed rehearsals (M6 gate) |

Also watch for: the morphine "bone cancer" row (persona round 4) still showing at the top of a queue (D069 v2 should skip ⓘ rows on Overview, but verify the Side effects queue); "Pull now" is practice-only, so if clicked live it looks fake (D072 proposed, no write scope); a printout showing a recall "closed" in history and "oldest open" on Overview (persona round 4, tagged Example).

---

## 3. "Measured, not asserted" audit

Claims found in COMPASS, the tracker and the approach files that have **no before/after numbers**, rest on an estimate or model, or have only self-made evidence.

| # | Claim (where) | Problem | What would make it measured |
|---|---|---|---|
| 1 | North Star: "in under 2 minutes, knows…" (COMPASS) | Never timed by a human. Persona times are simulated estimates from screenshots | Human stopwatch, 3 questions, 2 runs (T5.5) |
| 2 | "0 clicks to her 3 answers, 1 click per decision" (A030 in the tracker) | Prototype count. Persona round 4 says "click counts are estimates" | Click log from a real session in `/app` |
| 3 | "Since yesterday" fixed (v91 fix round 2) | No re-test after the fix | Persona or human re-test of Q3 |
| 4 | Ledger "≈ 8,343 compute-s since 4 Nov" (v85, A035) | Calibrated estimate. In-sample fit 21/27. Out-of-sample T1.8 pending | Next Resource Management read within ±15% |
| 5 | "Monthly ≈ 43K → 24.5K" (tracker M2) | Model. It predates D070 and was not re-read after a week of runs | 30-day Resource Management read after the levers |
| 6 | $ on every number at $0.05/compute-hour (D071, A044) | Placeholder, not a Foundry price | Contract or published rate. Until then keep it tagged |
| 7 | "Foundry transform ≈ 95 compute-s per FAERS load" (A040) and "+50–100 compute-s" for F-A2 (faers-analytics plan) | Estimates. F-A1/F-A2 are now built, so the real figure can be read | Ledger or Resource Management rows for the two new transforms |
| 8 | Add a drug "≈ 1,300–2,000 compute-s first load" (A038) | Estimate, never run | Dry-run build for tapentadol |
| 9 | O7 R1 savings "≈ 390 compute-s of indexing per build day" (M4) | Next-day indexing check pending | Re-read the indexing lines the next day |
| 10 | Case/Triage "re-index ≈ 110 per edit day" (v84) | Derived from one window | Two edit days compared |
| 11 | "Foundry is 96–99% fixed cost, so full rebuild stays" (M2) | Start-up share "not measured" (D048 note) | Job timeline split: queue/start vs compute |
| 12 | AI F1 0.97 (ai-eval-v1, numbers.json) | 35 items, 2 labels, Claude-written key, long sections unscored | Independent human key on 1+ long section |
| 13 | "AI flips 0 verdicts" (A042) | It is measured, but no one has asked the follow-up (what the AI is for). It undercuts Part B | A comparison table: verdicts with vs without the AI, and why we keep it |
| 14 | Drift monitoring (A017) | Replay only. A model or prompt change was never run | One controlled prompt or model change, with before/after extraction diff |
| 15 | Persona scores (manager Cost 3/5, date 4/5) | Simulated personas, not users | Label them "simulated" every time they are quoted (mostly done) |
| 16 | "Live = snapshot exactly" (A046) | Proves equality at one frozen state, not liveness | Show a change after a pull |
| 17 | "~6 s empty shell" (A046) | One observation, no breakdown | 5 cold loads with network timing |
| 18 | "Hosting looks possible" (COMPASS v93, A046) | Forum evidence, not tried | Deploy once |
| 19 | AI reader "cache −80%" (A041, tracker) | Counted over 9 runs mostly by hand. The cache was bypassed 8 of 9 times (evaluator round 1) | One scheduled rebuild with unchanged text → 0 calls (as O1), in the ledger |
| 20 | Stale or contradicting figures: tracker M2 "≈ 14,100", INDEX A035 "≈ 14.1K" vs D070 8,343; tracker header "v59" | Not "asserted", but wrong numbers on a page read as asserted | Update in one pass |

What *is* well measured (keep showing it): O1/O1b, O3, O4, O7 job results; 286/286 and 9/9 Foundry equality; 745/745 grounding; redraw ms (A042); live `/drugs` read 1.1–2.4 s; the failed ledger test (S4) itself.

---

## 4. Ranked must-do list before Demo 2

Hours are rough guesses. (you) = the user; (Claude) = Claude.

| Rank | Task | Fixes risk / row | Hours |
|---|---|---|---|
| 1 | **Real write-back from `/app`:** one decision (recall "Affects stock") applies the real Case Action, then show it in Ontology Explorer; stop storing "decided" in the browser for that path | R1 · Application | Claude 3–4 · you 0.5 (approve and test) |
| 2 | **Fresh data + one schedule:** check FAERS Q3 on the FDA page and load it if out; run recall and DailyMed pulls; schedule recalls daily so "since yesterday" shows a real change | R2 · Data judgment, Application | you 1 · Claude 2 (+ build time) |
| 3 | **Build `app_design_e_payload`** in Foundry, set the RID, confirm the chip shows all live; then show one change moving the screen | R4 · Architecture honesty | you 0.5 · Claude 1 |
| 4 | **Independent AI check:** you hand-label one long section (e.g. semaglutide Adverse Reactions, 30–50 items) without seeing the model output; Claude scores it; show the error rate on screen; write the "what the AI is for / with vs without AI" answer | R3 · AI reliability (weakest row) | you 2 · Claude 2 |
| 5 | **T1.8 out-of-sample ledger check** after rank 2's loads; publish pass or fail on the Cost screen | R8 · Optimization | Claude 1 |
| 6 | **Label passage next to the AI extraction** in design E's signal detail (verify first; add if missing) | Application (brief Part C) | Claude 2–3 |
| 7 | **Load experience:** show the snapshot at once, swap to live data; measure 5 cold loads | R6 | Claude 1.5 |
| 8 | **Doc truth pass:** tracker header and M2 row, INDEX A035, COMPASS next milestone / top risk / phase / active-decision line | Communication | Claude 1 |
| 9 | **Hosting + second-account test** (request subdomain, deploy, Viewer login) or a decision to demo on localhost with a recorded fallback | R5, R7 | you 0.5 · Claude 2–3 |
| 10 | **M6:** teach-backs M1 + M2, 20-min story, hard-question drill (use section 2 as the list), 2 timed rehearsals with a human stopwatch on the 3 questions | R10 · Communication, Application | you 5 · Claude 4 |

**Total ≈ 9.5 h you · ≈ 20 h Claude.** If time is short, do ranks 1, 2, 4 and 10. They move the two weakest rows (AI reliability, Application) and the presenter risk. Everything else is polish.

**One recommendation:** stop adding screen features until ranks 1–4 are done. The rubric rewards *working and explainable* over *more tabs*. The screen is already ahead of what the data and the AI can back.

**What I'd check next:** click through `/app` live (signed in) to confirm three things: whether any decision reaches the Ontology, whether the label passage view exists, and what the chip says after a hard refresh. My scores for Application and Architecture depend on those, and I verified them from code and docs only.

### Assumptions flagged
- Not run live. Application findings come from code, A046 "Known limits" and persona screenshots, not a live click-through.
- "Label passage missing in design E" is inferred from `data.js` having no quote field. Unverified.
- The formulary copy count and the morphine bone-cancer top row were not re-checked after fix round 2.
- COMPASS was being updated during this review (a v93 row appeared). Scores reflect the v93 state.

---
📍 Phase 4 Demo · M5 design E in the real app (v93) · Next: payload build + round 5 fixes · Blockers: write-back from new UI, stale data, self-scored AI, hosting untried
🗺️ [Demo 2 tracker](../../DEMO2-TRACKER.md)
