# Fix round 5: log (28 Nov 2026)

Input: [code review](../../../10-delivery/code-review-2026-11-28.md) (R1–R21) · [QA round 5](qa-round5-app.md) (Q5-01…20) · [PV SME round 5](pv-sme-review-round5.md) (R5-01…29).
Scope: E-tool (design E) + apps/morning-run (bridge, frame, cost registry). Nothing changed in `foundry/` or `tools/timeline/`. No real Foundry Action was applied. Practice decisions were validated only.

**Checks run at the end**
- `npx vitest run`: 70 passed, 3 skipped. Before this round: 51 passed.
- `npx tsc --noEmit -p .`: clean.
- eslint on the touched app files: clean.
- `MSSM_STRICT_HANDLERS=1 npm run sync:design-e`: no inline handlers are left.
- Help screenshots re-taken with `node tools/help_shots/shoot.js`. Every shot found all its callouts.

**Browser checks**
- Standalone :8765: a script opened 14 screens at each of 4 dates (26 Nov, 6 Nov, 15 Jul, 1 Mar). It caught 0 errors.
- In /app (Chrome tab 2033772713) I opened Overview, Recalls, Cost, Report, Changes, Sources and Help, at today (real date 28 Nov) and at 20 Nov, 6 Nov and 15 Jul. Console errors in the tab: none.
- A test the parent ran: reading the frame's document throws `SecurityError`. So the frame is isolated.
- localStorage on :8080 was put back as it was before the test.

## Security

| ID | What changed | Verified how | Status |
|---|---|---|---|
| R1 | **Sandbox.** The iframe now has `sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-modals"`. There is no `allow-same-origin`. `allow-modals` is only there so Print / PDF works. | `sandbox` attribute checked in the page. | Fixed |
| R1 | **CSP.** The design-e copy has a CSP meta: `script-src 'self'`, `connect-src 'none'`, `frame-src 'none'`, `object-src 'none'`, `base-uri 'none'`, `form-action 'none'`. | Present in the synced copy. | Fixed |
| R1 | **Messages.** All data goes in and all decisions come out by `postMessage` (`hello`, `init`, `file`, `chip`, `nav`, `store`, `decide`, `decided`). The parent accepts only messages from the frame window with origin `null`, and checks every field. Only the parent calls Foundry, and only validate-only. | A practice decision in the app returned "✓ Valid · would open case", tagged "Practice · not saved in Foundry". | Fixed |
| R1 | **Storage.** The frame cannot use localStorage. `E.*` keys live in the parent: the frame keeps them in memory, seeded at `init`, and writes them back with `store` messages. The parent allows only keys matching `^E\.[A-Za-z0-9_.-]{1,40}$`. So read state, decisions, unit and rate survive a reload. Trade-off: the one-time "new since last load" toast (sessionStorage) does not show inside the app. RxNav search in Add drug uses the offline list in the app, because connect-src is `'none'`. Details in [A046](../../../05-approaches/A046-design-e-in-the-real-app.md). | Parent localStorage showed `E.decided` and `E.read` written from the frame. | Fixed |
| R1 | The `tokenStorage` option was not changed. The sandbox makes it moot for the frame. | – | Not needed |
| R2 | **Escaping.** `esc` now escapes `'` in index.html, help-guide.js and help-ai.js. `cap()` returns escaped HTML. Every `${r.id}`, `${s.key}`, `${l.id}`, `${top.id}`, `${b.drug}` and `${x.href}` in HTML is wrapped in `esc()`. | ~~grep finds 0 raw uses~~ **Corrected in round 6:** this grep only covered those 6 names. QA round 6 found 9 more raw attribute values. They are fixed in Round 6 (N-03). | Fixed (round 6) |
| R2 | **Inline handlers.** All 11 inline `onclick=` handlers are gone. Rows use `data-href` / `data-act` with one delegated listener. That listener only follows hashes matching `^#[a-z0-9\-/]*$`. | Strict sync check passes. | Fixed |
| R2 | **RxCUI.** The RxNav id is checked against `^\d{1,10}$` and escaped. `fdaRecall` URI-encodes the id. | Code review. | Fixed |
| R2 | **Id shapes at the bridge.** Ids are checked in `designData`. Bad rows are dropped and counted in the source note (app side). | Unit tests. | Fixed |

## PV SME

| ID | What changed | Verified how | Status |
|---|---|---|---|
| R5-01 | The Overview top side effect is: FDA action first, then the strongest row with no read-with-care mark, else "No clear item · N to read with care". That text links to Side effects and shows no ≥ N×. A marked row never shows a ≥ N×. | Grid text at 26 Nov: oxycodone, methadone, tramadol, liraglutide and dulaglutide show "No clear item". | Fixed |
| R5-02 | New rule F-C1 (`oneCo`): flag a side effect when its top-company share is ≥ 80% and ≥ 1.3× that company's usual share. The rule is ≥ 50% when the drug's top share is under 30% (generic drugs). If the top company is not the drug's usual top company, its usual share is an upper bound. This rule now feeds the ⓘ, Highlights ("One company far above usual 2 / 36"), the Report and the card. NAION is no longer flagged for one company. | Overview Highlights and NAION detail checked. | Fixed |
| R5-03 | Tile now reads "Not on label · to review 36 · Top 3 per drug · 12 of 13 drugs". The same text is in Help (kpis, signals). | Screenshot. | Fixed |
| R5-04 | Asphyxia and cardio-respiratory distress are still "not on label". | – | **Not fixed: needs synonym rows in Foundry** (see Needs your decision) |
| R5-05 | Help numbers now come from the data through `{{tokens}}` (`window.HELP_VALS`): NAION share and usual share, n, ×, the fentanyl top row, sigN, oneCoN, exeN, number of sources, rate. The old "68%" and "heart-rate" text is gone. | Help "Read with care" shown in the app. | Partly: other hand-typed walkthrough numbers stay as 26 Nov snapshot values, and are labelled as such. No check script, because `tools/timeline` is owned by someone else. |
| R5-06 | (b) Tag now reads "▲ FDA requires label change · 9 Nov · Current label (3 Nov) is older". (c) Added the scope line "FDA action covers all GLP-1 drugs; only semaglutide passes…". | NAION detail text. | Partly: (a) the synonym row is in Needs your decision |
| R5-07 | **People estimate.** Removed at drug level: the Trends tile is replaced by "Health professionals %", and the drug profile shows "Reports · after FDA case de-duplication". At side-effect level, people are shown only when ≥ 50% of reports are dated, or as case-series evidence. Otherwise it shows "– People · too few dated". The Help wording is fixed too. | Code and screen. | Fixed |
| R5-08 | Microcephaly now reads "Exposure in pregnancy: baby's condition; mother's illness and other drugs may explain it". The other reason now reads "May be the illness behind the use (e.g. cancer behind the pain)". | Code. | Fixed |
| R5-09 | `faq-times` uses the SME wording: expected if unrelated, Jan–Jun 2026, 2^IC025, PRR / Evans. | Help. | Fixed |
| R5-10 | Added the note that FAERS over-holds serious reports (Help se-trends and se-serious, plus the chart foot). | Help. | Fixed |
| R5-11 | Reason for use: ≥ 3 reports **and** ≥ 10% of the side effect's own count. Tirzepatide allodynia is no longer flagged. | Data check. | Partly: the overlap on the same report needs per-report data from Foundry |
| R5-12 | New ⓘ reason "Old events: median N years before the report" (lag > 365 d and ≥ 50% dated). It is part of the Overview clean test. | Data check: fires on NAION, dulaglutide early satiety and malnutrition, liraglutide ×3, oxycodone ×3. **Note:** the SME's own examples (PTSD, mental disorder, disability, asphyxia) are under 50% dated, so the rule as written does not fire on them. | Fixed (as specified) |
| R5-13 | The card is built from the same 6 checks: "N of 6 checks". Lawyers and reason for use are now on it. | NAION detail. | Fixed |
| R5-14 | Wording on lawyer share vs consumer share (foot and Help). The dulaglutide lawyer % comes from the data. | Help. | Fixed |
| R5-15 | Title is now "First seen in Q2 2026 file", with the line "Not proof the reaction is new". Access, cost and dispensing terms move to the product or use group in the UI. | Code. | Fixed |
| R5-16 | FDA action is due on the FDA date + 7 days (16 Nov). Next step = earliest due item. Semaglutide shows "▲ Review · past due 16 Nov". Due dates are labelled as hospital rules in Help (faq-due, grid). | Grid. | Fixed. Semaglutide shows "Review · past due" rather than the SME's "Check recalls", because under the 7-day rule the FDA item is the earliest due. |
| R5-17 | Report Past due is computed from the rules (recalls and FDA action shown separately). | Report at 15 Jul shows 0 / 0. At today, the FDA past-due count is 1 while NAION is undecided. | Fixed |
| R5-18 | Minutes line reads "FAERS: screening hit (disproportionate reporting), not proof of cause". | Report. | Fixed |
| R5-19 | Grid shows "Too few reports (17)" for exenatide. Help says "Exenatide: 17 reports, too few to screen". | Grid. | Fixed |
| R5-20 | NAION worked example uses the SME text on the batch and on stimulated reporting. | Help. | Partly: the "Publicity / regulator action" ⓘ reason was not added |
| R5-21 | Past-view list (Q1 file) is tagged "Past view: screening by IC025 > 0 · approx". | Code. | Fixed |
| R5-22 | "Report volume follows use…" note added to the d13 foot and Help. | Code. | Fixed |
| R5-23 | MedDRA attribution added to the Sources FAERS row and to Help. | Sources screen in the app. | Fixed |
| R5-24 | `faq-class` uses the FDA definitions. | Help. | Fixed |
| R5-25, 26, 28, 29 | Cannabis gloss added. "after removing mass-filed reports" wording. Loads Help uses the D070 single rate. Source count comes from data. | Help. | Fixed |
| R5-27 | The claims "most recalls are compounding / sterility" and "Class I takes longer" are dropped. | Help. | Fixed |

## QA

| ID | What changed | Verified how | Status |
|---|---|---|---|
| Q5-01 | `tgx` → `tg('x',{past})` in `costTiles`. | 4 dates × 14 screens, 0 errors. Cost at 6 Nov renders in the app. | Fixed |
| Q5-02 | Cost counts only loads up to the view date everywhere: tiles, top card, table, pipelines, savings, AI reader. On 1 Mar every block says there are no loads yet. | Text at 1 Mar and 6 Nov. | Fixed |
| Q5-03 | The app passes the real local date as TODAY. Standalone keeps 26 Nov. "Since yesterday" now reads 27 → 28 Nov in the app. Due dates follow TODAY. | App shows Sat 28 Nov 2026. | Fixed |
| Q5-04 | `/app?asof=…#screen` opens the frame there. The frame mirrors its date and screen to the parent URL. A typed hash or back/forward in the parent reopens the frame. | `/app?asof=2026-11-20#recalls` opened correctly. Parent URL followed to `#recalls/D-0245-2025`. | Fixed |
| Q5-05 | Report title follows the view date. | Shows "Monthly report · Jul 2026". | Fixed |
| Q5-06 | Design E renders when the Ontology read ends, or after 2.5 s on the snapshot. A late loads.js swaps in place. The bundle is cached per session. | Overview had content within 2 s, chip "Live 1 of 3 files". | Partly: the ledger still makes about 107 calls (now in the background) |
| Q5-07 | The tour forces the Queue view, shows each step at once, and locks Next while it waits. | Recalls set to Trends, tour started, three steps forward: reached step 4 on the D-0788 record in Queue view. | Fixed |
| Q5-08 / R3 | Chip honesty: per-screen file list, past dates → snapshot, Help → "Help · no data", title attribute, Escape returns focus (app side). | Chips seen: Cost past "Snapshot · loading live", Report past "Snapshot · 27 Nov", Changes "Live 2 of 3 files". | Fixed |
| Q5-09 | Pull now first row reads "Queued · Practice · not sent". | Code. | Fixed |
| Q5-10 | Labels: "Pipelines only · since 4 Nov" with date range, "All sources · 10–27 Nov only", Cost per day unit follows $ / compute-s. | Cost screen. | Fixed |
| Q5-11 | Rate is validated (0.001–1,000; else a warning and not saved). Label reads "Typed rate · not confirmed". | Code. | Fixed |
| Q5-12 / R21 | App toast reads "Practice · X · kept in this browser". Tag reads "would open case". Overview tag reads "Practice". The worst validation result is shown (app side). | App. | Fixed |
| Q5-13 | Overview "Decided x / N items" follows the view date. | Code. | Fixed |
| Q5-14 | Grid ? and Help state the top side effect rule. | Help. | Fixed |
| Q5-15 | Feed: "Data changes" filter, plural fixed, one unit, "Load · opens Cost". | Changes in the app. | Fixed |
| Q5-16 | Focus trap in the modal and drawer, focus returns on close, drawer close button focused. | Code. Escape tested. | Fixed |
| Q5-17 | Top-bar chips no longer wrap. Product name and schedule hide under 1360 px. Grid side-effect column min 200 px. | Not re-tested at 1280 (the window cannot resize). | Partly |
| Q5-18 | Coach shows on Overview only, once, and hides after 8 s. | Code. | Fixed |
| Q5-19 | Tour text comes from the data (counts, NAION, cost, top load). | Tour in the app. | Fixed |
| Q5-20 | Spacing fixed ("13 of 121", "155 compute-s"), unit on pace, "At least · newest version only", 4-digit year on Timeline, "no model calls", "Days since FDA report". | Text. | Fixed |

## Code review (other)

| ID | What changed | Status |
|---|---|---|
| R4 | Practice check retries after a failure; "Check failed · try again". Test added. | Fixed |
| R7 | 5 datasets added to registry, PLAIN and graph. Weekly and profile have their RIDs. `clean_faers_case_outcomes`, `clean_faers_drug_indications` and `app_design_e_payload` have `rid: null` with a TODO; the ledger skips them (test). | Partly (3 RIDs unknown) |
| R8 | Pace and totals stop at the view date. | Fixed |
| R9 | Exact Python round-half-even port. Tests: 2.25 → 2.2, 68.5 → 68. | Fixed |
| R10 | Class 0 "Not yet classified" in both the app and E-tool (`stc`). | Fixed |
| R11 | Unfinished jobs are left out of live LOADS. | Fixed |
| R14 | RCODES shape is checked by value shape. | Fixed |
| R16 | Rate passed as `MSSM_RATE`; E-tool uses `JOB_RATE`. | Fixed (validation on unseen days still open) |
| R17 | `useEffect` with cleanup, `r.ok` check, session cache, `predev` sync. | Fixed |
| R20 | Drugs.tsx width, count, try/catch per row, "–" for null. | Fixed |
| R5, R6, R12, R13, R15, R18, R19 | Foundry / `tools/timeline` code owned by another agent. | Not fixed (out of scope) |

## Needs your decision

1. **R5-04 synonym rows (Foundry `ontology_signals`, D043).** The SME proposes:
   - Asphyxia, Cardio-respiratory distress, Respiratory arrest and Cardio-respiratory arrest → "respiratory depression" (opioid Boxed Warning), band medium.
   - Trigemino-cardiac reflex → bradycardia (fentanyl).
   - Stridor → laryngospasm (fentanyl injection; to verify).

   Until this is done, morphine "Lack of oxygen ≥ 10×" and buprenorphine "Heart and breathing distress ≥ 10×" stay on the Overview as "not on label". A pharmacist should confirm the band.
2. **R5-06(a) synonym row.** "Optic ischaemic neuropathy ↔ ischemic optic neuropathy / NAION", band high, all 5 GLP-1 drugs. Without it, the new GLP-1 label will still say "Not found".
3. **R5-12 rule threshold.** "≥ 50% dated" excludes the litigation backlogs the SME named (PTSD, disability, asphyxia, which are 22–44% dated). Options: keep the rule, or lower it to ≥ 20%.
4. **R5-16 7-day FDA rule.** It makes semaglutide "past due 16 Nov" in the demo. Keep it, or pick another hospital rule.
5. **R7 unknown RIDs.** Three are unknown: `clean_faers_case_outcomes`, `clean_faers_drug_indications` and `app_design_e_payload`.

## Round 6: fixes from the [QA re-test](qa-round6-retest.md)

Checks after this round:
- vitest: 73 passed, 3 skipped (3 new tests for N-02). tsc clean.
- `MSSM_STRICT_HANDLERS=1` sync is clean. Help screenshots were re-taken; every shot found all its callouts.
- :8765: 13 screens × 3 dates gave 0 errors.
- /app: console clean.
- localStorage on :8080 is back to exactly `E.read=["D-0788-2026","morphine-ewing-s-sarcoma"]`, `E.decided={}`, and nothing else.

| ID | What changed | Verified how | Status |
|---|---|---|---|
| N-02 (Major) | New `rate.js` with one rule, `parseRate`: the whole text must be a plain decimal from 0.001 to 1,000. While you type, the box only checks and shows a warning ("… · not saved"). The rate is saved on blur or Enter, and only if it is valid. A stored rate that is out of range is ignored. | New test `apps/morning-run/src/designE/rate.test.ts`: 1e9, 0, −5 and "abc" are rejected; empty resets the rate. On :8765, typing "1" then "1e9" and committing left `E.rateHr` unchanged, with the warning shown. | Fixed |
| N-01 (Major) | The walkthrough "It means" text no longer says 68% is a flag. The text now comes from the data: "{{naionX}}", "one company is normal for a brand drug, not a flag here", and "Read with care: {{naionCare}}", which is the live `cautionWhy` list. I grepped Help for text that contradicts current rules and fixed it: <br>• Highlights "One company ≥ 50% 12/36" → "far above usual {{oneCoN}}/{{sigN}}" <br>• Report "One company ≥ 50% 12 / Past due 0" → from data <br>• Due dates "3 Dec / 26 Dec" (×3) → {{due2}} / {{due3}} <br>• Grid worked example "Review · 26 Dec" → "Review overdue · 16 Nov", with why <br>• Changes feed and NAION glossary "label change" → "required" <br>• "strongest side effect" → top side effect to review <br>• "four public sources" → public sources | :8765 Help walkthrough reads "Read with care: Old events: median 1.7 years before the report". | Fixed |
| N-09 (Major) | **Cause:** help figures used `<img loading="lazy">` inside a cropped `overflow:hidden` box. In the cross-origin sandboxed frame, Chrome never triggered those lazy loads. The full-width figure was not cropped, so it loaded. **Fix:** dropped `loading="lazy"` and used `decoding="async"`. The CSP was not the cause; `img-src 'self'` allows these images. | Screenshots in /app: `#help/kpis` and `#help/grid` now show the screenshot under the callouts. | Fixed |
| N-03 | Every data value inside an attribute now goes through `esc()`: `nx`, signal `k` ×4, `r.d`, `top[0].d`, `x.week`, timeline hash, `data-d` / `data-d13`, `s.url`, `f.src`, `c.type`, `p.sub`, help `k`, `s.hash` / `hash`, `data-h`, the toast link and the help image `src`. What is left in attributes are numbers, fixed code values and URLs built with `encodeURIComponent` (`fdaRecall`, `dmSearch`). | grep for `(href\|data-*)="…${…}"` without `esc(` lists only those. | Fixed |
| N-04 | Grid worked example rewritten (see N-01). | Help text. | Fixed |
| N-05 | Decided items have no due date. The FDA group header uses only undecided items ("All decided" when none are left). The detail header says "Decided". | Code. | Fixed |
| N-06 | Sync: the snapshot date for asof.js is now the newest date inside the data (30 Oct), not the file's modified day. | Chip in /app past view: "Snapshot · 30 Oct". | Fixed |
| N-07 | Next step now reads "▲ Review overdue · 16 Nov", and the cell wraps instead of clipping. | /app at 1424 px: wraps onto two lines. | Fixed |
| N-08 | Cost per day legend follows the unit ($ or compute-s). | Code. | Fixed |
| N-10 | The FAERS minutes line shows only when a FAERS file is out. | Code. | Fixed |
| N-11 | In a past view the rail badges are dimmed. Their tooltip and aria label say "Today, not the view date". | /app at 20 Nov: badges dimmed. | Fixed |
| Q5-20 leftover | Removed the stray "·" in "No loads by … · first load". | Code. | Fixed |
