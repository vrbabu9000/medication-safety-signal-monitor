# How a hospital medication safety officer works (research v1)

| | |
|---|---|
| **Task** | T4.1 in [demo2-plan-v1.md](../10-delivery/demo2-plan-v1.md) · answers boss point 5 in [demo 1 feedback](../03-meetings/2026-11-09-demo1-boss-feedback.md) |
| **Design-thinking stage** | Empathize (feeds T4.2 journey map and T4.3 scored feature list) |
| **Lens** | 🔎 Researcher (read-only web scan, 2026-11-09; no logins, no downloads beyond pages the fetch tool cached) |
| **Status** | Draft v1. Not checked by a real pharmacist |

**How to read this file.** Each fact has a source tag like **[S3]**. The list of sources is at the end.
Anything marked **(guess)** is our own inference, not a published fact. "Not found" means we looked and found nothing.

---

## TL;DR

- The **MSO (medication safety officer)** is usually a pharmacist. The role is about leading safety work across the hospital: error reports, committees, education and system fixes [S1][S2][S3]. Watching outside alerts is only one part of it.
- **Recalls are a queue of tasks with a clear end**: receive notice, check if we have it, pull and quarantine, notify, return, document, close [S6]. A guidance document suggests tracking "time from notice to closure" each month [S6].
- **Safety signals (FDA Drug Safety Communications, label changes, ISMP alerts)** go to a pharmacist or committee, who decides: no action, tell staff, change a guideline or order set, or take it to **P&T** (Pharmacy and Therapeutics committee, which runs the formulary) [S11][S12][S13].
- **Main pain points:** too many notices from too many channels, duplicates, alerts about drugs the hospital does not even buy, manual matching, and paper records [S6][S16][S17][S18].
- **Design answer:** a **worklist with a status per item** (New → Reviewed → Closed or Dismissed / Monitor / Escalate), progress counts, a clear "critical" rule, and an audit record for every click. This matches how recall work is already organised and how surveyors expect it to be documented.
- **Time saved (guess):** about **15–25 minutes per morning** on the "find and sort" part. The physical work (pulling stock) is not changed by our tool.

---

## 1. The role in one table

| What | Fact | Source |
|---|---|---|
| Who | Usually a pharmacist. ASHP (American Society of Health-System Pharmacists) has a formal statement on the role, focused on leadership, safety expertise, change management, research and education | [S2] |
| How common | ISMP (Institute for Safe Medication Practices) self-assessment: 48% of 807 US hospitals had an MSO (2017–18), up from 12% in 2000. A 2024 ISMP survey: about 58% of 427 respondents | [S1][S4] |
| Main duties | Oversee error reports and analysis; chair or attend the medication safety committee; attend P&T; analyse technology data (smart pumps, barcode scanning, dispensing cabinets); educate staff | [S1][S5] |
| Typical day (examples given by ISMP) | Unit rounds, literature searches, writing a newsletter, teaching orientation | [S1] |
| Time split | Old trade article: up to half of time on following up reported errors. **Weak, 2001, not a survey** | [S3] |
| Job posting duties (2024) | Policies, event reporting, P&T safety reviews and **KPIs (key performance indicators)**, smart-pump data, teaching | [S5] |
| Consistency | Duties vary a lot between hospitals | [S3] |
| Reading list | ISMP's *Medication Safety Alert! Acute Care* newsletter, every two weeks, aimed partly at MSOs | [S10] |
| Published "minutes per task" survey | **Not found.** A 2020 AJHP paediatric survey measured time on tasks, but we could not read the numbers | [S19] |

🔎 Researcher view: the MSO is a **leader with many inputs**, not a full-time alert reader. Outside-signal review must fit into a short slot. That is why a fast, pre-sorted queue matters.

---

## 2. A day in the life (built from sources; times are a guess)

| Time (guess) | Task | Source of input | Tool today | Source tag |
|---|---|---|---|---|
| 07:30 | Scan email for overnight alerts: FDA MedWatch, Drug Safety Communications, recall notices | FDA email lists; manufacturers; wholesaler; recall service | Email inbox | [S7][S8][S6] |
| 07:45 | Check new recall notices against what the hospital buys and stocks | Wholesaler purchase report; recall service (e.g. Inmar OneRecall, formerly RASMAS; Stericycle Expert Solutions) | Recall service portal, wholesaler report, spreadsheet | [S6][S16][S17] |
| 08:00 | Start pulls for matching lots; send notices to units | Recall notice with lot numbers | Email, fax, flyers; lockout in **ADC (automated dispensing cabinet, e.g. Pyxis, Omnicell)** | [S6] |
| 08:30 | Review overnight error and near-miss reports | Internal event reporting system | Event reporting software | [S1][S5] |
| Mid-morning | Unit rounds, staff education | Wards | — | [S1] |
| Afternoon | Smart-pump or barcode data review | Device and EHR data | Vendor reports | [S1][S5] |
| Weekly / bi-weekly | Read ISMP newsletter; FDA label changes (SrLC) | ISMP; FDA SrLC database | Newsletter; FDA website | [S10][S9] |
| Monthly | Medication safety committee; P&T safety items and KPIs; monthly recall report | All of the above | Slides, minutes, spreadsheet | [S1][S5][S6] |

**Not found:** any public routine that includes **FAERS** (the FDA Adverse Event Reporting System) review by a hospital MSO. Hospitals react to FDA's analysis (Drug Safety Communications) rather than mining FAERS themselves. Our tool would add a step she does not do today **(inference)**.

---

## 3. Recall workflow in a hospital pharmacy

FDA recall classes [S7a]: **Class I** = reasonable chance of serious harm or death. **Class II** = temporary or reversible harm, or serious harm is remote. **Class III** = harm not likely.
A firm can start a recall before FDA classifies it, so a recall may show as "not yet classified" first [S14]. FDA publishes the Enforcement Report weekly [S14].

| # | Step | What happens | "Done" means | Source |
|---|---|---|---|---|
| 0 | Be ready | Written policy, trained recall team, one wholesaler contact, **more than one** notice channel | Policy in place | [S6] |
| 1 | Receive | Notice comes by fax, letter, mail, manufacturer email, wholesaler, invoice note, FDA lists, recall service | Logged in one central place | [S6] |
| 2 | Assess | Do we own it? Check NDC (National Drug Code) and lot against purchases and stock; judge clinical impact | **Reviewed**: "affects us" or "does not affect us" | [S6] |
| 3 | Remove | Pull from all care areas; ADC electronic lockout; quarantine in a marked area | Every storage area checked and signed off | [S6] |
| 4 | Notify | Units, prescribers; find and notify affected patients if needed | Responses returned (one example: within 72 hours) | [S6] |
| 5 | Replace | Find an alternative drug to keep therapy going | Alternative named | [S6] |
| 6 | Return | Return or destroy as the notice says; watch new shipments for recalled lots | Stock gone | [S6] |
| 7 | Document and close | Record notice, lots, quantities, patients, outcome; monthly report | **Closed** | [S6] |

**Monthly recall report fields suggested** [S6]: recalls received · recalls needing action · time from notice to closure · patients affected · quantity returned · problems found.

**Timelines by class:** the hospital-side guidance gives one example (72 hours for unit responses) but **no official hospital timeline per class was found**. Federal rules set recall depth and the manufacturer's effectiveness checks (Level A = contact 100% of consignees, down to Level E = none), not hospital deadlines [S15]. Treating Class I as same-day is common sense, **not a cited rule (guess)**.

**Regulator expectations:**

| Body | What it asks | Source |
|---|---|---|
| CMS (Medicare's Conditions of Participation) | Unusable drugs must not be available for patient use; adverse drug reactions reported at once | [S20] |
| Joint Commission | Standard MM.05.01.17: the hospital follows a process to retrieve recalled or discontinued medicines. Detailed elements of performance **not found** (behind paywall) | [S21] |

**Burden figures (vendor sources, treat with care):** about 267 recalled NDCs in 2023 across 300 partner hospitals, more than one per weekday; most respondents spent up to 5 hours per recall (2020 survey) [S18]. A vendor says recall review took "15+ minutes" before its tool [S17].

---

## 4. Safety-signal workflow (FDA communications, label changes, ISMP)

| # | Step | What happens | Source |
|---|---|---|---|
| 1 | Arrive | FDA Drug Safety Communications (by email list; about 3–10 a year) and MedWatch safety alerts | [S7][S8] |
| 2 | Arrive (slower) | Label changes in FDA's **SrLC** (Safety-related Labeling Changes) database, from 2016; brand drugs only | [S9] |
| 3 | Arrive | ISMP newsletter every two weeks; ISMP Targeted Best Practices | [S10][S4] |
| 4 | Assess | Often one pharmacist or committee decides if action is needed. Dutch study: 80% of hospital pharmacies had a procedure, only 28% hospital-wide | [S12] |
| 5 | Act | Email summary to staff (in one case one day after FDA); update a guideline; add an order-set or pathway (in one case 5 months later) | [S11] |
| 6 | Escalate | P&T is the central body; it may delegate to the medication safety committee | [S13] |
| 7 | Follow up | Check whether practice changed. In one study, use fell but monitoring did not improve | [S11] |

**Triage outcomes we propose** (mapped to the steps above; the labels are **our design, not a published standard**):

| Outcome | Meaning | Real-world action it maps to |
|---|---|---|
| Dismiss | Not relevant (known effect, noise, low count) | "No action needed" [S12] |
| Monitor | Watch next quarter's data | Revisit at next committee |
| Escalate | Bring to safety committee or P&T | P&T review, guideline or alert change [S13][S11] |

A frustration from practice: **early work gets overturned when new facts arrive** [S13]. So the tool must show when the evidence behind a flag changed.

**Live example (seen on FDA's page today, 2026-11-09):** FDA posted a Drug Safety Communication on labelling changes for GLP-1 drugs and a rare, serious eye condition [S7]. Our pilot already ranks NAION (an optic-nerve condition) for semaglutide. **Checked 2026-11-09 (trade press; FDA page not opened):** it is NAION, class-wide, Warnings and Precautions section ([Pharmacy Times](https://www.pharmacytimes.com/view/fda-requires-class-wide-glp-1-ra-labeling-changes-for-potential-naion-risk), [Ophthalmology Times](https://www.ophthalmologytimes.com/view/fda-requires-naion-warning-across-the-glp-1-receptor-agonist-class)).

---

## 5. Pain points

| Pain point | Evidence | Source |
|---|---|---|
| Notices come from many channels, in many formats | Fax, letter, mail, email, invoice notes; calls for one standard notice | [S6] |
| Duplicates | Recall-service users get duplicate notices | [S16] |
| Alerts for drugs not bought | Vendor sells "only show what you purchased" as a feature; claims 64% of recalls are not in the pharmacy (unsourced) | [S17] |
| Lots not tracked | Many hospitals cannot tell if a recalled lot was stocked or dispensed | [S6] |
| Paper records, no audit trail | Vendor case study: before = manual paper records | [S17] |
| Alert fatigue | Clinical pharmacists in one Swiss hospital got about 17 alerts a day; too many irrelevant alerts cause desensitisation | [S22] |
| Not enough time or staff | Top barrier in ISMP best-practice surveys | [S4] |
| Unclear ownership of safety info | Assessment often left to individuals | [S12] |
| Facts change after action | Early work overturned by later facts | [S13] |

---

## 6. Design implications

Clicks and minutes are **estimates (guess)**, compared with doing the same lookup by hand (email + FDA site + spreadsheet).

| # | Implication (from) | UI feature | Morning question | Clicks / minutes saved (guess) |
|---|---|---|---|---|
| 1 | Recall work is a task list with an end state [S6] | **Worklist per tab** with status: New → Reviewed → Closed. Default sort = critical first | Q2 | Opens straight to "what needs me"; saves ~5 min of inbox sorting |
| 2 | Hospitals report "notice to closure" monthly [S6]; MSOs report KPIs to P&T [S5] | **Progress counters**: "2 of 126 active recalls reviewed", "100 of 1,040 not-in-label rows reviewed"; median days to close | Q2, Q1 | Monthly report in 1 click instead of ~30 min spreadsheet work (monthly, not daily) |
| 3 | Class I = serious harm [S7a]; alerts for drugs not bought are noise [S17] | **Critical rule**: Class I **and** on our formulary = red. Class II = amber. Class III = grey. "In stock" needs inventory data we do not have, so add an officer tick-box "we stock this lot" | Q2 | Removes manual formulary match; ~3–5 min |
| 4 | Duplicates and many channels [S6][S16] | One row per recall number, with all sources linked | Q2 | ~2 min de-duplicating |
| 5 | Signals end in dismiss / act / escalate [S12][S13] | **Triage buttons**: Dismiss · Monitor · Escalate, with a required short reason | Q1 | 1 click + reason per row |
| 6 | Audits ask for a documented process [S20][S21]; paper today [S17] | **Audit log**: who, when, what status, why, which data version. Exportable | All | Saves "prove it happened" time at survey (guess: hours per year) |
| 7 | Facts change after action [S13] | **"Changed since your review"** badge when a reviewed item's data moves (new quarter, reclassified recall, label change) | Q3 | Avoids re-checking all reviewed items; ~5 min |
| 8 | Alert fatigue [S22] | Small-count and outlier badge; hide low-evidence rows behind a filter by default (links to the M1 trust work) | Q1 | Fewer false starts |
| 9 | Trust rule: every flag traces to source (brief) | **Source panel**: label passage, FAERS counts, openFDA recall record, FDA DSC link | Q1, Q2 | 0 extra tabs; ~1–2 min per item checked |
| 10 | MSO is busy and not a data expert [S1][S3] | "?" help on each block, in plain words | All | Faster onboarding (not measured) |
| 11 | FDA DSC is the trusted outside voice [S7][S11] | Show "FDA has a Drug Safety Communication on this" next to a signal | Q1 | ~2 min per signal checked |

**Colour convention (proposal, not from a source):** red = critical / Class I on formulary; amber = needs review / Class II or strong signal; grey = low priority / Class III or small count; green = closed or reviewed. Always pair colour with a word or icon, so colour-blind users are not left out.

**Click budget (proposal):** open → see critical item → read source → triage = **3 clicks**.

### Minutes saved per morning (estimate, clearly a guess)

| Step | Manual today (guess) | With our tool (guess) | Reasoning |
|---|---|---|---|
| Check FDA emails and pages | 5–10 min | 1–2 min | Tool shows only items for our 13 drugs |
| Match new recalls to formulary | 10–15 min | 2–3 min | Pre-matched, de-duplicated, colour by class |
| Remember what is new since yesterday | 5 min | 1 min | "What changed" list and "changed since review" badge |
| FAERS signals | Not done today | 5–10 min new work | We **add** a task; saving here is "earlier warning", not minutes |
| **Total for existing tasks** | **20–30 min** | **4–6 min** | **About 15–25 min saved**; physical pulls and notifications unchanged |

Weak points of this estimate: no published minutes-per-task data was found; recall volume differs a lot by hospital [S18]; we have no inventory or lot data.

---

## 7. Open questions

1. Does the hospital already pay for a recall service (OneRecall, Stericycle)? If yes, our recall tab should **complement** it (formulary and signal context), not copy it. **(you / boss)**
2. Is "in stock" worth faking with a tick-box, or should we say plainly "formulary only"? **(Claude, T4.3)**
3. Exact Joint Commission elements of performance for MM.05.01.17. Paywalled; not found.
4. Confirm the 2026-11-09 FDA GLP-1 eye communication is about NAION.
5. Real minutes-per-task: needs one interview with a practising MSO (still a documented gap).

---

## Sources

| Tag | What it is | URL |
|---|---|---|
| S1 | ISMP (via ECRI), "Every healthcare organization needs a medication safety officer" (cites 2018 white paper, 2017–18 survey) | https://home.ecri.org/blogs/ismp-alerts-and-articles-library/a-recurring-call-to-action-every-healthcare-organization-needs-a-medication-safety-officer |
| S2 | ASHP Statement on the Role of the Medication Safety Leader, AJHP 2020;77(4):308-312 (PSNet summary) | https://psnet.ahrq.gov/issue/ashp-statement-role-medication-safety-leader |
| S3 | Drug Topics, 2001, "ASHP pushes for a medication safety officer in every hospital" | https://drugtopics.com/view/medication-safety-officer-new-breed-pharmacist |
| S4 | ISMP survey on new Targeted Best Practices (2024; 427 respondents) | https://home.ecri.org/blogs/ismp-alerts-and-articles-library/survey-shows-room-for-improvement-with-three-new-best-practices-for-hospitals |
| S5 | University of Missouri job description 6744 (rev. 10/2024) | https://www.umsystem.edu/hr/job-descriptions/6744h |
| S6 | California Board of Pharmacy, "Addressing Drug and Device Recalls in Hospitals", Jan 2010 (guidance, not law) | https://pharmacy.ca.gov/publications/drug_device_recalls.pdf |
| S7 | FDA Drug Safety Communications list | https://www.fda.gov/drugs/drug-safety-and-availability/drug-safety-communications |
| S7a | FDA, Recalls background and definitions (Class I/II/III) | https://www.fda.gov/safety/industry-guidance-recalls/recalls-background-and-definitions |
| S8 | FDA MedWatch | https://www.fda.gov/safety/medwatch-fda-safety-information-and-adverse-event-reporting-program |
| S9 | FDA SrLC database overview | https://fda.gov/drugs/drug-safety-and-availability/drug-safety-related-labeling-changes-srlc-database-overview-updates-safety-information-fda-approved |
| S10 | PSNet entry, ISMP Medication Safety Alert! Acute Care | https://psnet.ahrq.gov/issue/ismp-medication-safety-alertr-acute-care-edition |
| S11 | Dunker et al., Hospital Pharmacy 2016, azithromycin FDA warning response | https://pmc.ncbi.nlm.nih.gov/articles/PMC5135431 |
| S12 | De Vries et al., Drug Safety 2022;45:369-378, new drug safety info in Dutch hospitals (abstract via aggregator) | https://ideas.repec.org/a/spr/drugsa/v45y2022i4d10.1007_s40264-022-01149-4.html |
| S13 | AJHP P&T and formulary roundtable (citalopram alerts) — seen in search excerpt only, full text not read | https://wwwtest.sop.pharmacy.wisc.edu/wp-content/uploads/sites/3/PT-and-formulary-AJHP-prepress.pdf |
| S14 | FDA Enforcement Reports page | https://www.fda.gov/safety/recalls-market-withdrawals-safety-alerts/enforcement-reports |
| S15 | 21 CFR 7.42, recall strategy (Cornell LII) | https://www.law.cornell.edu/cfr/text/21/7.42 |
| S16 | Inmar press release, RASMAS renamed OneRecall (vendor) | https://inmar.com/blog/press/inmar-intelligence-rebrands-rasmas-onerecalltm-and-introduces-new-features-making-it |
| S17 | Inmar OneRecall hospitals page and Premier Health case study (vendor) | https://www.inmar.com/solutions/healthcare/onerecall-recall-management/onerecall-hospitals · https://www.casestudies.com/company/inmar-intelligence/case-study/premier-health-cuts-recall-review-time-from-15-minutes-to-faster-product-removal-with-inmar-intelligence |
| S18 | Bluesight (KitCheck) blog, "Does your medication recall process need to be recalled?" (vendor; seen in search excerpt, page timed out) | https://bluesight.com/news/does-your-medication-recall-process-need-to-be-recalled/ |
| S19 | AJHP 2020, medication safety resources in paediatric hospitals (abstract only) | https://ouci.dntb.gov.ua/works/4K0KZ0gl |
| S20 | 42 CFR 482.25, CMS pharmaceutical services (Cornell LII) | https://www.law.cornell.edu/cfr/text/42/482.25 |
| S21 | PSHP 2022 Joint Commission survey topics deck (lists MM.05.01.17) | https://cdn.ymaws.com/www.pshp.org/resource/resmgr/2022_annual_assembly/presentations/joint_commission_survey_topi.pdf |
| S22 | Swiss Medical Weekly, CDSS alerts for clinical pharmacists (search excerpt) | https://smw.ch/index.php/smw/article/download/3357/5711/17734 |

**Source quality note:** S6, S7, S7a, S9, S14, S15, S20 are official (state board, FDA, federal rules). S1, S2, S4, S10 are professional bodies. S16–S18 are vendors selling recall tools, so their numbers may be inflated. S3 is old. S13, S18, S19, S22 were read only as search excerpts.
