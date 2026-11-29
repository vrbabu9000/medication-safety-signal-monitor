# QA round 6: re-test of fix round 5 (28 Nov 2026)

Tester: independent QA re-tester. Input: [fix-round5-log.md](fix-round5-log.md) (claims), checked against [qa-round5-app.md](qa-round5-app.md), [pv-sme-review-round5.md](pv-sme-review-round5.md) and [code review](../../../10-delivery/code-review-2026-11-28.md).
Where: `http://localhost:8080/app` in Chrome tab 2033772713 (frame is cross-origin: screenshots only). Also used `http://localhost:8080/design-e/index.html` opened directly (snapshot mode, scriptable) and the synced files in `apps/morning-run/public/design-e/`.
Mode: read and test only. Practice decisions only (validate-only). No code edits, no git.

**localStorage on :8080.** Before: `E.read=["D-0788-2026","morphine-ewing-s-sarcoma"]`, `E.decided={}`, no other `E.*` keys. During the test these keys were written: `E.decided` (2 practice decisions), `E.read` (+2), `E.rateHr` ("1"), `E.rview` ("queue"), `E.asofCoach` ("true"). After: put back exactly as before (checked twice, the second time after reopening /app).

---

## 1. Re-test of claimed fixes

### QA findings

| ID | Claimed | Verified? | Evidence |
|---|---|---|---|
| Q5-01 Cost past date crash | Fixed | **Yes** | `/app?asof=2026-11-06#cost` renders every block. Top card "≈ $0.092 so far" = Cost summary "Since 4 Nov ≈ $0.092". Pace $0.923/month the same in both. On the direct page, 13 screens × 3 past dates (6 Nov, 15 Jul, 1 Mar): 0 `error` events. |
| Q5-02 Cost before 4 Nov | Fixed | **Yes** | `/app?asof=2026-03-01#cost`: "No loads yet", "No loads by 1 Mar 2026", "No AI reader runs by 1 Mar", Loads 0, Savings "Runs by then 0", Pipelines "No loads yet". The "All project compute" block shows an empty bar labelled "Today only · Read 28 Nov · 10–27 Nov". That is honest, but it is an empty block. |
| Q5-03 Real today and "Since yesterday" | Fixed | **Yes** | VIEW DATE "Sat 28 Nov 2026" (local date; the server clock was 29 Nov 03:15 GMT, which is 22:15 local). Changes "Since yesterday · 27 Nov → 28 Nov", "Nothing reported on 28 Nov". Practice decisions stamped `"day":"2026-11-28"`. The standalone copy keeps `TODAY=2026-11-26`. |
| Q5-04 Deep links both ways | Fixed | **Yes** | `?asof=2026-03-01#cost`, `?asof=2026-07-15#report` and `?asof=2026-11-20#recalls` each opened the right screen and date. Clicking Fentanyl changed the parent to `/app?asof=2026-11-20#recalls/D-0245-2025`. "Today" removed `?asof`. Typing `location.hash='#timeline'` in the parent opened Timeline. Browser Back returned to Recalls. Note: the frame uses `replaceState` (history length did not change), so Back only covers hashes typed in the parent. |
| Q5-05 Report title | Fixed | **Yes** | At 15 Jul: "Monthly report · Jul 2026". At 1 Mar: "Mar 2026". At today: "Nov 2026". Class I + II + III = 1 + 17 + 3 = 21, which matches "On formulary 21". |
| Q5-06 First content time | Partly | **Partly (better)** | Cold reload of `/app`, measured: blank at 0.49 s and 0.69 s, full Overview at ≤ 0.87 s (`performance.now`). Ontology reads 390 → 829 ms. The ledger still makes **112** API calls (log: about 107), the last one ending at 8.6 s, all in the background. The chip reads "Live 1 of 3 files" until the loads arrive. |
| Q5-07 Tour | Fixed | **Yes** | Set Recalls to Trends, then Help → Start the live tour → Next × 3. Step 3 forced the Queue view. Step 4 opened D-0788-2026 with its FDA record highlighted. Escape closed the tour. |
| Q5-08 / R3 Chip honesty | Fixed | **Mostly yes** | Past Cost while loading: "Snapshot · loading live". Past Report: "Snapshot · 27 Nov". Past Recalls: "Snapshot · 28 Nov". Changes today: "Live 2 of 3 files", and its pop-over lists "Past dates · Snapshot · 28 Nov · app_design_e_payload not built yet". Help: "Help · no data". Drugs: "Live 1 of 4". See N-06: snapshot dates are the file's modified date, not the data date (asof.js says 28 Nov, other files 27 Nov). Once loads arrive, the past Cost chip turns to "Live · Foundry" (acceptable, because loads are dated live data). |
| Q5-09 Pull now wording | Fixed | **Yes** | Sources → Drug labels → Run practice pull. Rows read "Queued · Practice · not sent", "✓ Practice run done · 0 sent to Foundry". There is no "Build sent". |
| Q5-10 Cost labels | Fixed | **Yes (one leftover)** | "Pipelines only · since 4 Nov" with "4 Nov – 28 Nov". "All sources · 10–27 Nov only · exact". The Cost per day header follows the unit ("$ by stage" / "Compute-s by stage"). Pipelines exact 1,703 cs fits the per-day bars from 10 Nov (1.4k + 331). Leftover: the legend still says "Line = running total · compute-s" in $ mode (N-08). |
| Q5-11 Rate validation | Fixed | **Partly** | Typing 1e9 shows "▲ Type a rate from $0.001 to $1,000" and "Typed rate · not confirmed". **But** the keystroke "1" was already applied and saved (`E.rateHr="1"`). All $ figures then used $1/h ("≈ $2.32 so far") while the box showed 1e9 with the warning (N-02). |
| Q5-12 / R21 Practice wording | Fixed | **Yes** | Toast "Practice · Affects stock · kept in this browser". Tags "Practice · not saved in Foundry" and "✓ Valid · would open case" (recall and NAION Watch). Overview tag "Practice". `/case-check` before and after: "2 cases, 0 real", S1 groups all 0. No real case was created. |
| Q5-13 Decided follows date | Fixed | **Yes** | Report at 15 Jul "Decided 0 / 21". At 1 Mar "0 / 13". Overview today "Decided 3 / 61" = Report recalls 2 + NAION 1. |
| Q5-14 Top side effect rule | Fixed | **Yes** | Grid ? and Help "Formulary grid" state "FDA action first … then the strongest row with no read-with-care mark … No clear item · N to read with care". |
| Q5-15 Feed | Fixed | **Yes** | Filters "Data changes · 2 / Recalls + FDA · 1 / Labels · 1 / Data pulls · 14". |
| Q5-16 Focus trap and return | Fixed | **Yes** | Pull now modal: Tab × 9 stayed inside (wrapped to the ?). Escape closed it and focus came back to the "Pull now" button. Load drawer: Escape closed it and the row stayed highlighted. Add drug: Escape closed it. |
| Q5-17 Layout 1280 | Partly | **Not re-tested at 1280** | At 1424 px CSS width, the Overview "Next step" cell clips: "▲ Review · past due 16 No" (N-07). |
| Q5-18 Coach | Fixed | **Yes** | Shown on Overview only. Gone after about 8 s, and `E.asofCoach` is written. While it shows, it still covers the "Data pulled" tile and is cut off at the right edge. |
| Q5-19 Tour text from data | Fixed | **Yes** | Step 2: "Recalls shows 0: Class I recalls nobody has opened yet" when the badge was gone; step 1: "Today: 2". |
| Q5-20 Spacing and copy | Fixed | **Yes** | "≈ 155 compute-s", "13 of 121", "At least · newest version only". Small leftover: "No loads by 1 Mar 2026 / · first load 4 Nov 2026" starts with a stray "·". |

### PV SME must-fix items (seen on screen)

| ID | Claimed | Verified? | Evidence |
|---|---|---|---|
| R5-01 "No clear item" | Fixed | **Yes** | Overview: Oxycodone, Methadone, Tramadol, Liraglutide and Dulaglutide show "No clear item · 3 to read with care", with no ≥ N×. Semaglutide shows NAION with ⓘ and "FDA 9 Nov", with no ≥ N×. |
| R5-02 One-company rule | Fixed | **Yes** | NAION card "✓ 96% · usual 90% · 68% before merge" is not flagged. Hydrocodone PTSD "✓ 55% · usual ≤ 32%" is not flagged (drug top share ≥ 30% → 80% rule). Highlights and Report: "One company far above usual 2 / 36". **But** the Help walkthrough still says NAION is flagged for one company (N-01). |
| R5-03 "Top 3 per drug" | Fixed | **Yes** | Tile "36 · Top 3 per drug · 12 of 13 drugs". The same words are in Help → Key numbers. |
| R5-04 Synonyms | Not fixed | – | Still "Lack of oxygen ≥ 10×" (morphine) and "Heart and breathing distress ≥ 10×" (buprenorphine). Waiting on a decision. |
| R5-05 Help numbers from data | Partly | **Partly** | Tokens render (96% / 90%). The same paragraph still says "The 68% share is a 'read with care' flag" (N-01). The Help "Formulary grid" worked example still says "next step ▲ Review · 26 Dec", against the 7-day rule written two rows above it (N-04). |
| R5-06 FDA tag and scope | Partly | **Yes for (b) and (c)** | "▲ FDA requires label change · 9 Nov", "Current label (3 Nov) is older · FDA notice ↗", "FDA action covers all GLP-1 drugs; only semaglutide passes the screening rule here." Label check still "Not found" ((a) is pending). |
| R5-07 People counts | Fixed | **Yes** | NAION (74% dated) "≈ 388 People, estimate". Hydrocodone PTSD "– People · too few dated". The Drugs table has a "Health prof." column and no people estimate. Report minutes: "394 reports, ≈ 388 people". |
| R5-08 Microcephaly reason | Fixed | **Yes (code) / label on screen** | Card "▲ Possible · Pregnancy exposure · Reviewer mark". `ILL_WHY` text = "Exposure in pregnancy: baby's condition; mother's illness and other drugs may explain it". "illness behind the use" is present. |
| R5-10 Serious over-held | Fixed | **Yes (code)** | faers-ui.js: "FAERS holds more serious reports than real life, because companies must send serious ones fast". |
| R5-12 Old events | Fixed | **Yes** | NAION "▲ 638 d · Event to FDA · median · 74% dated". Microcephaly "625 d · 15% dated" not flagged (< 50% dated, as specified). |
| R5-13 Card N of 6 | Fixed | **Yes** | "1 of 6 checks" (NAION), "0 of 6" (PTSD). Lawyer and reason-for-use cards are present. |
| R5-15 / R5-22 | Fixed | **Yes (code)** | "Not proof the reaction is new"; Drugs foot "Report volume follows use and company reporting programmes, not danger." |
| R5-16 Due dates | Fixed | **Yes** | Before decision: grid "▲ Review · past due 16 Nov", queue "FDA action · 1 · Past due 16 Nov". After Watch: grid "Check recalls · 5 Dec", Report "Past due · FDA action 0". See N-05. |
| R5-18 Minutes line | Fixed | **Yes** | "FAERS: screening hit (disproportionate reporting), not proof of cause". |
| R5-19 Exenatide | Fixed | **Yes** | "Too few reports (17)". Drugs Q1 10 + Q2 7 = 17. |
| R5-23 MedDRA | Fixed | **Yes** | Sources table row under FAERS: MedDRA PT attribution and ICH trademark. |
| R5-27 Dropped claims | Fixed | **Yes** | "compounding" and "Class I takes longer" are not in any shipped file. |

### Security

| ID | Claimed | Verified? | Evidence |
|---|---|---|---|
| R1 Sandbox | Fixed | **Yes** | `sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-modals"`, with no `allow-same-origin`. `iframe.contentDocument` = null from the parent. |
| R1 CSP | Fixed | **Yes** | `/design-e/index.html` meta: `default-src 'self'; script-src 'self'; connect-src 'none'; … frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'`. There is no `'unsafe-inline'` for scripts. It is a meta tag only (no HTTP header). |
| R1 Messages / storage | Fixed | **Yes** | Decisions reached the parent `E.decided` with a validate-only check. Read marks persisted across reloads. |
| R2 Escaping | Fixed ("grep finds 0 raw uses") | **Partly** | Text fields (firm, product, reason, names) are escaped. **Raw interpolations remain in attributes** (N-03): `href="#recalls/${nx}"` (mssm-inline-1.js:440, analytics.js:108), `href="#signals/${nx}"` / `${k}` (mssm-inline-1.js:465, faers-ui.js:167/192/254), `href="#drug/${r.d}"` (faers-ui.js:212, timeline-ui.js:147). Recall ids and signal keys are shape-checked at the bridge (`RECALL_ID`, `SIGNAL_KEY`), so the live risk is low. `r.d` drug keys from FAERS / timeline files are not shape-checked. CSP blocks inline script, so this is defence-in-depth, not an open hole. I found no exploitable data-driven injection. |
| R2 Inline handlers | Fixed | **Yes (code)** | No `onclick=` in the synced files. |

### Other code review items (spot checks)

| ID | Verified? | Evidence |
|---|---|---|
| R10 Class 0 | not seen on screen | – |
| R16 Rate | Yes | Drawer foot "estimate = job seconds × 1.53 (one rate, D070)". 262 s → 401 cs. |
| Console errors | Yes | `/app` all 12 screens via the hash: only Chrome-extension noise. Direct page: 13 screens × 4 dates: 0 errors. (Console capture of the sandboxed frame in `/app` is not certain.) |

---

## 2. New defects

| ID | Severity | Screen | Repro | Expected | Actual |
|---|---|---|---|---|---|
| **N-01** | **Major** (trust; contradicts R5-02) | Help → 5-minute demo walkthrough, step "Open the NAION item" | /app → Help → read the step "Open the NAION item" | One story | "You see … 96% from one company (usual 90%, so no ⓘ for that)". The next line, "It means", says: "The 68% share is a 'read with care' flag: one company sent most reports." This is hand-typed text at help-guide.js:145. The demo path tells the boss the opposite of what the screen shows. |
| **N-02** | **Major** (cost number wrong, no hint) | Cost → $ per compute-hour | Triple-click the rate box, type `1e9`, Tab | Invalid value is rejected, and the rate stays $0.05 | The first keystroke "1" was accepted and saved (`E.rateHr="1"`). The box shows "1e9" and the warning, yet every $ figure uses $1/h (≈ $2.32 since 4 Nov, 20× too high). The value survives reload, because it is stored in the parent. "Use $0.05" fixes it. |
| **N-03** | Minor (security hygiene) | Code | grep the synced design-e files for `href="#…${` | Every data value in an attribute goes through `esc()`, as the fix log claims | 9 raw attribute interpolations (listed above). The risk is low (shape checks + CSP), but the "0 raw uses" claim is false. |
| **N-04** | Minor | Help → Formulary grid | Read "Worked example" | Matches the rule two rows above ("FDA action → due 7 days after the FDA date, e.g. ▲ Review · past due 16 Nov") | "next step ▲ Review · 26 Dec". Old 30-day text left in. |
| **N-05** | Minor | Side effects → NAION after a decision | Decide Watch on NAION | Due label clears, as on the grid and Report | The queue group header still says "FDA action · 1 · Past due 16 Nov", and the detail header still says "Past due 16 Nov". The grid shows "Check recalls · 5 Dec", and Report shows "Past due · FDA action 0". |
| **N-06** | Minor | Source chip | Past Recalls vs past Report | Snapshot date = date of the data | "Snapshot · 28 Nov" (Recalls, Changes) vs "Snapshot · 27 Nov" (Report, Timeline). asof.js gets its date from the file's modified time (sync_design_e.mjs `snapDate`), and the file was edited 28 Nov 21:23. So "28 Nov" is a copy date, not a data date. |
| **N-07** | Minor (layout) | Overview grid | /app at about 1424 CSS px, before any decision | Next-step text fits | "▲ Review · past due 16 No" is clipped at the right edge of the grid. |
| **N-08** | Cosmetic | Cost per day | Unit = $ | Legend matches unit | "Line = running total · compute-s, estimate" in $ mode. |
| **N-09** | **Major** (regression from sandbox) | Help topic pages (e.g. Key numbers, Formulary grid) | /app → Overview → ? on Key numbers → Learn more (or open `/app#help/grid`) | Cropped screenshot with callouts | **The screenshot is blank:** only the callout boxes and numbers show on an empty grey stage. `overview.png` was fetched (200/304). The same page opened directly at `/design-e/index.html#help/kpis` shows the image. The full-width walkthrough figure on `#help` did render in /app. The cause is not found. Suspect: the lazy-loaded `<img loading="lazy">` inside the cross-origin sandboxed frame. |
| N-10 | Cosmetic | Report at 1 Mar | `?asof=2026-03-01#report` | No FAERS line when there is no FAERS file | "FAERS: screening hit … not proof of cause" is listed while FAERS data = "No file yet". |
| N-11 | Cosmetic | Badges at past dates | Any `?asof` past date | Badges follow the view date, or are labelled as today | The rail badges (Overview 3, Recalls 1, …) are today's unread counts in every past view. |

## 3. Summary

- 20 QA items: 15 verified fixed, 4 partly (Q5-06 load still 112 calls in the background; Q5-08 snapshot date source; Q5-10 legend; Q5-11 rate keystroke bug), 1 not re-testable (Q5-17 at 1280).
- PV: every must-fix item the log claims is visible on screen. The Help walkthrough still contradicts R5-02 (N-01).
- Security: sandbox and CSP confirmed. Escaping is improved but not complete (N-03). No exploitable injection found.
- Practice decisions: correct wording. No real case created (`/case-check` 2 cases, 0 real, before and after).
- New Majors: N-01 (Help says NAION is flagged), N-02 (rate keystroke saves $1/h), N-09 (Help topic screenshots blank inside /app).
