# QA round 5: design E inside the Foundry-connected app (/app)

Date: 28 Nov 2026 (real clock). Tester: critical QA agent. Tab: Claude-in-Chrome tab 2033772713 only.
Target: http://localhost:8080/app (React parent + same-origin iframe /design-e/index.html). Reference: http://localhost:8765/index.html (snapshot).
Mode: read/test only. Decisions were run in PRACTICE mode (validate only). No code edited, no git.

Screenshots: [qa-round5/](qa-round5/) (11 files, named by number below).

Environment note: the Chrome window could not be resized (viewport stayed 2122×1189 css px, DPR 1.8). Layout at 1440×900 and 1280×800 was tested by pinning the design E iframe to those sizes (design E fills its iframe, so this is a fair proxy for the design E part; the React parent shell was not tested at those sizes).

---

## Defects

Severity: Blocker = stops the demo or gives a wrong answer with no hint; Major = wrong / contradictory number or broken feature a user will hit; Minor = confusing or degraded, workaround exists; Cosmetic = polish.

| ID | Screen | Severity | Steps to reproduce | Expected | Actual | Evidence |
|---|---|---|---|---|---|---|
| Q5-01 | Cost (past view) | **Major** | /app → Cost → press ‹ once (25 Nov) or set view date 6 Nov | Cost summary tiles recompute for that day | JS error `ReferenceError: tgx is not defined` in the iframe. The Cost summary row stops rendering and keeps the *today* values (e.g. "At this pace ≈ $0.151/month") while the top card shows the past value ($0.158). Cost per day chart still shows bars after the view date. Cause: `costTiles()` in `mssm-inline-1.js` line 171 calls `tgx()`, which only exists inside the `analytics.js` IIFE (exported as `AN.tgx`). Same bug on the :8765 snapshot. | 04-cost-past-tgx-error.jpg; console capture `E:Uncaught ReferenceError: tgx is not defined` at 2026-11-06 and 2026-11-25 |
| Q5-02 | Cost (past view before 4 Nov) | **Major** | Set view date 1 Mar 2026 → Cost | All cost blocks say "no loads yet" | Cost summary and Cost per day correctly say "No loads by 1 Mar 2026", but the top card still says "Pipeline cost since 4 Nov ≈ $0.116 so far · ≈ $1.16 a month at this pace" (future data, and a 10× wrong monthly rate), AI label reader shows 9 runs / $0.049, Savings shows "3 · 0 · ≈ 101" failed/no-change runs, Pipelines-all-loads table is filled. One screen contradicts itself. | 05-cost-1mar-future-data.jpg |
| Q5-03 | All screens (date) | **Major** | Open /app on 28 Nov 2026 | "Today" = the real date, or the newest data date clearly labelled as such | `TODAY` is hard-coded `'2026-11-26'` in `mssm-inline-1.js` line 5. VIEW DATE shows "Thu 26 Nov 2026" with › disabled, "16 d" data age, "Due today" etc. all use 26 Nov while the chip says "Live · 21:27" (real time, 28 Nov). Practice decisions are stamped `day: "2026-11-26"`. "All project compute … Read 28 Nov · 10–27 Nov" and "Timeline Snapshot · 27 Nov" show data *after* "today". Help admits "today is fixed at 26 Nov" — acceptable for the snapshot, not for a screen labelled Live. | 01-overview-today.jpg (VIEW DATE 26 Nov); 05 (Read 28 Nov) |
| Q5-04 | App shell / URL sharing | **Major** | Open `http://localhost:8080/app?asof=2026-07-15#recalls` | Recalls at 15 Jul 2026 | Opens Overview at today. The parent URL is never read or written: stepping the date only changes the iframe URL (`/design-e/index.html?asof=…`); parent stays `/app`. Screen hashes (#recalls, #help/…) are also not reflected in the parent. A user cannot share or bookmark a date or screen from /app. | JS check: iframe `asof=2026-11-25`, parent search empty |
| Q5-05 | Report (past view) | **Major** | Set view date 15 Jul 2026 → Report | Title "Monthly report · Jul 2026" | Title stays "Monthly report · Nov 2026" while the numbers below are 15 Jul numbers (100 open, 21 on formulary, Q1 2026 file). Also no past-view tag on this screen. Same on :8765. | 06-report-jul-title-nov.jpg |
| Q5-06 | /app load | **Major** | Load /app (3 runs) | First useful content in ≤ 2–3 s, or a skeleton + "loading Foundry data (~8 s)" | Overview body is **blank for 8.0–8.7 s** (3 runs: 8.0 s, 8.5 s, 8.7 s to "Live" chip). Only the rail + "Loading · Foundry" chip show. Network: **107 API calls per load** (51 `datasets/…/jobs` + 51 `datasets/…/transactions` in waves of ~4, plus `orchestration/jobs/getBatch` 2.4 s). First API call starts at 1.3 s, last ends at 9.2 s. Recalls + signals (2 `loadObjects`, < 0.5 s) wait for the ledger, so nothing renders until the slowest call. | 07-app-loading-blank.jpg; performance entries |
| Q5-07 | Help → tour | **Major** | Recalls → click Trends (view is remembered in `E.rview`) → Help → ▶ Start the live tour → Next ×5 | Steps 4–8 move to the D-0788 record, decision buttons, signals list, NAION figures, Read with care | Card stays on "Step 3 of 13 · The recalls queue" with the hole on the Trends header for 6 clicks while the screen hash changes underneath (recalls/D-0788, signals, NAION…), then jumps to "Step 9". The tour does not force Queue view. Reproduced twice. | 10-tour-stuck-step3-on-trends.jpg |
| Q5-08 | Source chip | **Major** | Open Changes, Cost, Sources; open any past date | Chip says what the screen really reads | Changes shows "Live · Foundry" but every Changes number (since yesterday, last 30 days, changes per month, feed) comes from "Past dates · Snapshot · app_design_e_payload not built yet" (the chip's own pop-over says so). In past view every chip still says "Live …" although past numbers come from the snapshot. Help shows "Live 2 of 6" for a static help page. Chip has no `title`; meaning of "2 of 3" is only visible after a click. | 03-changes-source-popover.jpg |
| Q5-09 | Sources → Pull now | **Major** (trust) | Sources → ↻ Pull now (Drug labels) → Run practice pull | Every line says practice / nothing sent | Badge says "Practice · not sent" and footer "0 sent to Foundry", but the first progress row reads **"Queued · Build sent"**. Contradicts itself on the one action that could cost money. | 09-pull-now-practice-build-sent.jpg |
| Q5-10 | Cost | Minor | Cost at today | Totals easy to reconcile | "Pipeline cost since 4 Nov ≈ $0.116" sits above "All project compute · Total ≈ $0.069 · Pipelines ≈ $0.024". A reader sees "all" < "pipelines only". The windows differ (4–26 Nov estimate vs 10–27 Nov exact) but only a small grey chip says so. Cost per day header says "Compute-s by stage" while showing $. | 02-cost-today.jpg |
| Q5-11 | Cost rate box | Minor | Type 1e9, then 60, in "$ per compute-hour" | Out-of-range warning; only a confirmed contract rate gets "✓ Contract rate" | 1e9 accepted → "≈ $2,317,500,000 since 4 Nov". Any value ≠ 0.05 is labelled "✓ Contract rate" (seen on :8765 where a stored 60 shows "✓ Contract rate", "$139"). Negative / text input silently snaps back to 0.05 with no message. | JS log; :8765 Cost |
| Q5-12 | Practice decisions | Minor (copy) | Recalls → Fentanyl → Affects stock; Side effects → NAION → Watch | Clear that nothing was saved in Foundry, but the local mark was | Tag "Practice · not saved" next to "✓ Valid · open case" + toast "Reviewed · Affects stock" + list shows "Affects stock" + Decided 1→2/25 + Overview "Reviewed today 2". "open case" reads as if a case was opened; "not saved" conflicts with the local save that survives reload. Overview keeps the "Example" chip after real (practice) decisions. Sources → Decision history does not list them. | 08-practice-decision-result.png |
| Q5-13 | Overview / Report | Minor | Set view date 15 Jul 2026 | Same "Decided x / y" on both | Overview "Decided 0 / 61" (today's 25 + 36) vs Report "Decided 0 / 21" (that day's 21). Denominator does not follow the date on Overview. | text capture |
| Q5-14 | Overview formulary | Minor | Overview → Morphine row; ? on Formulary | "Top side effect" = strongest, as the ? says | ? says "its strongest side effect not on the label". Morphine shows "Lack of oxygen ≥10×" while Side effects lists "A bone cancer ≥29×" (Read with care) for morphine; Semaglutide shows NAION ≥24× over vomiting ≥25×. The rule (skip read-with-care, FDA action first) is not stated. | text capture |
| Q5-15 | Changes feed | Minor | Changes → Feed | "All" includes every item | "All · 2" while the "Data pulls · 14" filter shows 14 rows. Rows read "1 pipelines" and mix compute-s and $ in one line. Clicking a feed row jumps to Cost (screen change not signposted). | screenshot during test |
| Q5-16 | Modals / drawers (a11y) | Minor | Drugs → + Add drug → Tab ×12; Cost → open a load → Escape | Focus stays in the modal; focus returns to the trigger | Tab leaves the modal to the rail ("Report" link behind the scrim). After Escape on the load drawer, focus goes to `<body>`. Source chip pop-over is `role=dialog` but toggles open/close on repeated clicks with no Escape focus return. Escape does close modal, drawer, date picker, ? pop-overs and tour (pass). | JS `activeElement` checks |
| Q5-17 | Layout 1280×800 | Minor | Pin design E to 1280×800 → Overview | Readable grid, one-line top bar | Top bar wraps ("Schedule: / Manual", "VIEW / DATE", "Thu 26 Nov / 2026"). Formulary "Top side effect" column ~70 px wide → 6-line rows ("Noisy, high-pitched breathing…"); header truncated "Top side effect, n". At 1440×900 the grid fits but needs an inner scroll to reach Exenatide; header truncated "…not on label · rep". No horizontal page scroll at either size (pass). | 11-overview-1280x800.jpg |
| Q5-18 | Date coach | Minor | First visit /app | Coach does not hide controls | "Change the date" coach sits over Recalls' Class II / Class III / Mark all read and the Cost "Placeholder rate" tag until "Got it" is pressed. It comes back on every new browser profile. | 01, 02 |
| Q5-19 | Tour copy | Cosmetic | Run tour | Step text matches screen | Step 2 says "Recalls shows 2" (badge was 1 or 0); step 10 says "≈ 8,343 compute-s" while the unit is $; step 11 hard-codes "≈ 401". | tour.js text vs screen |
| Q5-20 | Misc copy | Cosmetic | various | — | "13of 121" (no space), "≈ 155compute-s", "At this pace ≈ 10,882 / month" (no unit) in compute-s mode; "Label versions … ≥ · newest version only" (stray ≥); Timeline "26 Nov 26" (2-digit year); "Cache saving −80% per cached run · 0 tokens"; "Days open" counts from FDA report date, not recall start (638 vs 664 d). | text capture |

### Ranked top defects
1. Q5-01 Cost past view crashes (`tgx`) and shows stale numbers.
2. Q5-06 8+ s blank Overview, 107 API calls per load.
3. Q5-03 "Today" frozen at 26 Nov under a Live chip.
4. Q5-04 /app ignores ?asof and #screen; links can't be shared.
5. Q5-02 Cost at early dates mixes future data and a 10× wrong monthly rate.
6. Q5-08 Source chip says Live where the screen is snapshot.
7. Q5-09 Practice pull says "Build sent".
8. Q5-05 Report title stuck on Nov 2026.
9. Q5-07 Tour stalls on step 3 when Recalls is on Trends.

---

## What passed

| Area | Result |
|---|---|
| All 10 screens render at today, 6 Nov, 15 Jul, 1 Mar 2026 | Pass, except Cost (Q5-01, Q5-02) and Report title (Q5-05). The only console error seen in 40 screen × date visits was `tgx` |
| Parent page errors | None captured |
| Class I count | 2 on Overview, Recalls (Class I · 2), Report, Recalls Trends: consistent |
| Recalls on formulary | 25 everywhere; sum of class badges in the grid = 25; Opioid/GLP-1 16 / 9 = 25; Report 2 + 19 + 4 = 25 |
| Not on label | 36 on Overview, Side effects (0 / 36), Report, Signals Trends; Exenatide "None found" matches "12 of 13 drugs" |
| FAERS totals | Drugs table Q1 30,910 + Q2 43,670 = 74,580 = Timeline "FAERS reports received" = Signals Trends "Reports" |
| NAION detail | Monthly bars 36+77+85+58+40+98 = 394 reports; "+66 %" last month vs before checks out |
| Possible duplicates / spikes | 17 on Report and Signals Trends; 8 spike weeks on Timeline and Signals Trends |
| Unread badges | Overview badge = sum of the others; opening items counts down (3 → 2 → 1 → 0); "Mark 1 read" clears Changes; state survives reload |
| Date control | ‹ › step, picker input, jump buttons, clamp to 1 Jan 2019 and to today, ↺ Today resets and disables ›; Escape closes the picker |
| Help | 113 distinct `#help/…` links from all screens all open a real entry; 58 help images, none broken; 6 Overview ? pop-overs open and close with Escape |
| Tour | 13 steps run end to end when Recalls/Side effects are on Queue view; Escape closes it |
| Add drug modal | Opens with focus in search; "apix" → apixaban (offline list); cost model maths right (1,300 compute-s ≈ $0.018); "Prototype · not saved"; Escape closes |
| Pull now | Estimate maths right (692 compute-s ≈ $0.0096 at $0.05); 11 downstream pipelines listed = "Runs after · 11"; "0 sent to Foundry" |
| Load drawer | 88 s × 1.53 = 135 compute-s = $0.0019; matches the Changes feed row |
| Cost unit / rate | Compute-s ↔ $ switch works and persists; $0.10 doubles every $ figure; Cost per day bars sum to the $0.116 total |
| Live vs snapshot | /app and :8765 give the same counts (25 / 126 / 36 / 8,343 compute-s; all-project total equal after rate scaling). Note: :8765 had a stored rate of $60 from an earlier session, so its $ figures look 1,200× higher |
| Practice decisions | Both returned "✓ Valid"; /case-check before and after: **2 cases, 0 real** (unchanged) |
| Layout | No horizontal page scroll at 1440 or 1280 on any screen (only inner tables scroll) |

Not tested: offline / slow network simulation (skipped as not safe to fake in the signed-in tab); real window resize (window would not resize); screen reader.

---

## Clean-up done

localStorage on localhost:8080 at start: `E.read = ["D-0788-2026","morphine-ewing-s-sarcoma"]`, `E.decided = {}`.
Keys created or changed by this test and then restored/removed:
- `E.decided` (D-0245-2025 Affects stock, semaglutide NAION Watch) → restored to `{}`
- `E.read` (+ D-0245-2025, semaglutide-optic-ischaemic-neuropathy, chg-2026-11-10-tramadol) → restored to the 2 original ids
- `E.asofCoach`, `E.rview`, `E.sview`, `E.unit`, `E.rateHr` → removed
- localhost:8765 keys were read only and left as found.
