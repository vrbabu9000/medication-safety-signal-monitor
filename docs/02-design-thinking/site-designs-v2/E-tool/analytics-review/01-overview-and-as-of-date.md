# Analytics review 01: Overview tab and global as-of date

| | |
|---|---|
| **Date** | 2026-11-27 |
| **Reviewer** | 🏗️ Solution Architect lens (analytics) |
| **Stage** | Test → Ideate (proposal only; no prototype file changed) |
| **Scope** | Overview tab · global as-of date on every tab · per-day work tracking · product name in top bar |
| **Prototype** | [index.html](../index.html), [timeline-ui.js](../timeline-ui.js), [timeline.js](../timeline.js), [data.js](../data.js), [loads.js](../loads.js) |
| **Key** | **M** = measured on the files or in the browser today · **E** = estimate · **A** = assumption |

## TL;DR
- **Fast is not the problem.** Overview renders in **1.9 ms**, Timeline in **4.3 ms** with layout (M, Chromium, 1024×768). The 50 ms target already has 10× headroom. Plan: one global date `ASOF`, `requestAnimationFrame` coalescing, small precomputed sums. No daily snapshot file needed in the prototype.
- **Honesty is the problem.** There are two clocks. **Event time:** what the sources say happened by date D. **Load time:** what the tool had loaded by D. Loads exist only **4–18 Nov 2026** (75 loads, M). Recalls and report counts can be shown exactly for any past D. The "not on label" list is approximate (quarter level). Label status and triage decisions **cannot be rebuilt** for past dates unless history is stored.
- **Work tracking needs no new object.** MSSM Case + Triage Decision steps already carry server timestamps, user and data version (A031). Today there are **0 real cases**, 2 test cases and 12 test steps in Foundry. The local `ontology_triage_decisions.jsonl` is **0 bytes**, on purpose: the objects are edits-only. The prototype's "Reviewed today" is a localStorage example.
- **Two bugs found (M):** (1) the Timeline "Recalls open" count uses only today's 25 ongoing recalls, so it misses recalls that ended later. One recall ended 20 Feb 2026, so the count is **8 instead of 9** before that date. (2) On the Timeline, the spikes table and drug table ignore the date: they always show all of Jan–Jun.

---

## 1. Quick read of Overview as it is

Screenshot at 1024×768 (M). Layout: top bar → status block + key numbers → formulary grid + highlights + recall trend.

| Block | Shows today (M) | Built by | Date logic now |
|---|---|---|---|
| Top bar | "Overview" · `▲ Newest data pull 10 Nov · 16 d` · `Schedule: Manual` · `Thu 26 Nov 2026` | `renderOverview()` | The date chip is a **hard-coded string**, not a control |
| Logo | Icon only, in the left rail; `aria-hidden`. Product name is only in `<title>` ("Medication Safety Monitor") | static HTML | — |
| Status "Today" | **2** Class I recalls open (D-0788-2026 morphine syringe, D-0245-2025 fentanyl patch) | `buildSummary().c1` | Uses `R` (today's list) |
| Key numbers | Recalls 25 "of 126 active · US" · Not on label 36 "12 of 13 drugs" · Reviewed today 0 "Decided 1 / 61 · Example" · Data pulled 16 d "▲ 2 sources overdue" | `renderOverview()` | `TODAY` constant `2026-11-26` |
| Formulary grid | 13 rows (8 opioids, 5 GLP-1). Recall chips by class, top side effect not on label, ≥ N×, next step | `recallCell`, `nextStep` | None |
| Highlights | H1 Semaglutide · 5 · H2 FDA action 1 (NAION, 9 Nov) · H3 16 d ago · H8 Nov 2023 · H4 12 / 36 · H6 16 / 9 | `buildSummary().H` | Only H3 uses `TODAY` |
| Recall trend | Bars Dec 2025 – Nov 2026 + "N earlier, still open" | `renderTrend()` | Fixed 12-month window |

Notes:
- `route()` calls `renderOverview()` on **every** tab change (M: route = 3.3 ms). Harmless now, but the date control should re-render only the visible tab and the top bar.
- **"of 126 active · US" may be mislabelled (A, verify).** 126 = recalls with status *Ongoing* among the 900 recalls pulled **by formulary ingredient search** (`search_ingredient` on every row of `ontology_recall_recalls`, M). It is not all US drug recalls. The code comment says "all drugs". Suggested label: `of 126 active · same ingredients`.

## 2. Analytics catalogue (Overview)

As-of behaviour: **Exact** = rebuilt from dated source rows · **Approx** = quarter level or uses today's labels · **No** = cannot be rebuilt without stored history.

| # | Item | Question answered | Source · fields | As-of D | 💊 Safety officer value | 💼 Manager value |
|---|---|---|---|---|---|---|
| O1 | Class I open (status) | What must I check for stock today? | Recall · `classification`, `report_date`, `termination_date`, `status` | **Exact** (event time). 1 Class I from Feb 2025; 2 from 26 Aug 2026 (M) | Top: drives same-day action | "Any serious recall now?" |
| O2 | Recalls on formulary | How big is the recall load? | Recall + `link_recall_drug` (85 matched: 25 ongoing, 58 terminated, 2 completed; M) | **Exact**, if all 85 are used, not only the 25. Values: 9 on 1 Jan, 17 on 1 Apr, 21 on 1 Jul, 24 on 1 Oct, 25 today (M). The 2 "Completed" have no end date → left out (A) | High | Trend of exposure |
| O3 | Active, same ingredients (126) | Share of ingredient recalls that hit stock | Recall · `status`, `n_matched_products` | **Approx**: status changes between pulls are not kept by openFDA | Low | Context |
| O4 | Not on label (36 · 12 of 13 drugs) | Which drugs show unlisted side effects? | `TL.signals[].asOfQuarter` (n, IC025, x) + today's label check | **Approx**: **32** at end Q1, **36** at end Q2, "–" before 31 Mar (M). Uses today's labels | Top (morning Q1) | "How many open questions?" |
| O5 | Reviewed on D | Work done that day | Triage Decision · `decided_at`, `decision`, `subject_key` | **Exact** once real steps exist; **No** today (localStorage, day only, no user) | Medium | **Top**: workload |
| O6 | Decided n / 61 | Backlog burn-down | MSSM Case · `opened_at`, `closed_at`, `state` + steps | **Exact** from steps (latest step ≤ D). Not from the case row: it holds only the current state | Medium | **Top** |
| O7 | Data pulled · d ago · overdue | Can I trust the freshness? | LOADS · `day`, `new` · SOURCES · `last`, `cycleD` | **Exact for D ≥ 4 Nov**; **No** before (no loads) | High (trust rule) | Ops health |
| O8 | Grid · recall chips | Per-drug recall picture | as O2 | **Exact** | High | Medium |
| O9 | Grid · top side effect, ≥ N× | Strongest unlisted effect per drug | `asOfQuarter` per signal | **Approx** (quarter; today's labels) | High | Low |
| O10 | Grid · next step / due | What to do and by when | Rules on O1/O4 + `FDA_ACTED` date | **Approx**: due dates are rules (A031: an assumption), not stored | High | Medium |
| H1 | Most recalls | Which drug is a recall hot spot? | as O2 | **Exact** | Medium | Medium |
| H2 | FDA action, not on label | Did FDA act on something our label lacks? | `FDA_ACTED` (DSC 9 Nov 2026) + label 3 Nov | **Exact** for FDA date; label side **No** (current label only) | **Top** | High |
| H3 | Newest data pull | as O7 | LOADS | **Exact** ≥ 4 Nov | High | Medium |
| H8 | Oldest open recall | What is stuck? | as O2 | **Exact** | Medium | High (age = risk) |
| H4 | One company ≥ 50% (12 / 36) | Which signals to read with care | Signal · `top_sender_share` (full window) | **No** per date; per-quarter sender share is not stored | Medium | Low |
| H6 | Opioid / GLP-1 split (16 / 9) | Where is the load? | as O2 | **Exact** | Low | Medium |
| T1 | Recalls by report month | Is the recall rate rising? | Recall · `report_date` | **Exact**; clip months after D | Medium | High |

## 3. Global as-of date: design

**Where.** Top bar, right side. The `date-chip` becomes a button, the last item on the right. Left side of the bar, before the screen title: logo mark (20 px) + **"Medication Safety Signal Monitor"** as text. That is 4 words, so it meets C3. Use one name everywhere: `<title>` says "Medication Safety Monitor" today. Below 980 px, show the logo only.

```
[logo] Medication Safety Signal Monitor | ? Overview        ▲ Newest data pull 10 Nov · 16 d   Schedule: Manual   [ As of · Thu 26 Nov 2026 ▾ ]
```

**Control.** A button that opens a popover (not a modal):

| Part | Spec |
|---|---|
| Button, today | `As of · Thu 26 Nov 2026` (plain chip) |
| Button, past | `Past view · Tue 5 May 2026 ×`, amber. × = back to today. A thin amber line under the bar on every tab |
| Date input | `<input type="date">`, min `2025-12-29` (first FAERS week), max = today. Commits on Enter or blur |
| Scrubber | `<input type="range">`, one step per day, **333 steps** (29 Dec 2025 → 26 Nov 2026, M). Tick marks: quarter ends, load days, FDA action 9 Nov |
| Quick jumps | `Today` · `Yesterday` · `Last load 18 Nov` · `Last data pull 10 Nov` · `End Q2` · `End Q1` · `◀ 1 d` `1 d ▶` · `◀ 1 wk` `1 wk ▶` |
| Keys | `Alt+←/→` = 1 day, `Alt+Shift+←/→` = 1 week, `T` = today |
| URL | `#overview?asof=2026-05-05`, so a past view can be shared. Every tab keeps it |
| Timeline tab | Its own control is replaced by the global one; keep only the big "As of" readout there |

**Which numbers become date-aware (per tab).**

| Tab | Date-aware | Stays "today", tagged `Today only` |
|---|---|---|
| Overview | O1, O2, O4, O5–O8, H1, H3, H6, H8, T1 (exact or approx tag) | H4, label column of H2 |
| Recalls | List = open on D; class filters; queue stats as of D | Recall text (openFDA overwrites it) |
| Side effects | List = above bar at last quarter end ≤ D; n, IC025, x from `asOfQuarter` | Label status, AI reader evidence |
| Changes | Events with `detected_at ≤ D` (load time) or `event_date ≤ D` (event time): one switch, default load time | — |
| Timeline | All 4 tiles, chart, spikes, drug table (fix the bugs above) | — |
| Drug | Recall list, monthly bars ≤ D, signals as of quarter | Label sections |
| Report | Month of D | Committee minutes before the first real case |
| Cost / Sources | Loads with `day ≤ D`; source age as of D | Contract rate |

**Timeline weekly chart (user request).** Keep the x-axis fixed (29 Dec 2025 → today) and the y-scale fixed to the global maximum. **Draw bars and recall markers only for weeks ≤ D.** No faded part. Why fixed axes: while scrubbing, bars then grow from the left and never jump or rescale. The hatched "Not in data yet" band stays. It starts at the first week after 30 Jun.

**Honest limits (shown, not hidden).**

| Can't rebuild for a past D | Why | On screen |
|---|---|---|
| Label status ("not on label") | Only current label versions are checked. `ontology_change_snapshot` keeps only the previous build | Tag `Today's labels` on O4/O9 |
| Triage decisions before the first real step | No steps exist (0 real cases) | `–` with `No reviews recorded` |
| Anything "loaded" before 4 Nov 2026 | No loads before then | Load-time view greys out and says `Before first load` |
| Recall status between pulls | openFDA keeps only the newest status | `exact` only for report/terminated dates |
| Per-quarter sender share (H4) | Not stored per quarter | `Today only` |
| FAERS after 30 Jun 2026 | Q3 file not published (due late Nov) | Hatched band, `to 30 Jun · newest file` |

## 4. Fast-performance design

**Measured baseline (M, this browser, mean of 30–50 runs, layout forced):** `renderOverview` 0.6 ms script / **1.9 ms** with layout · `renderTimeline` 2.6 / **4.3 ms** · `route()` 3.3 ms · 1,020 DOM nodes.

**Recommendation: event logs + cumulative sums, computed once at load. Not daily snapshots.**

| Data | Shape in the browser | Lookup for D | Size |
|---|---|---|---|
| Recalls (85 matched) | Sorted array of `{id, drug, cls, from: report, to: termination}` | Filter, or 2 binary searches on sorted from/to | ~6 KB (E: 85 × ~70 B) |
| FAERS weekly | Existing `TL.drugs[d].weekly` (27 wk × 13) → add prefix sums `cum[d][w]` | Index of last week ≤ D, O(1) | +2 KB (E) |
| Signals as of quarter | Existing `asOfQuarter` (36 × 2 quarters) | Pick quarter ≤ D | already in timeline.js (26.5 KB, M) |
| Loads | Existing `LOADS` (75 rows) | Last `day ≤ D` | loads.js 40.7 KB (M) |
| Decisions (future) | Step log `{t, case, subject, decision, user}` | Prefix counts per day | ~36 KB/yr (E: ~300 steps × 120 B) |
| *Alternative: daily snapshot* | 333 days × ~90 numbers | Array index | ~100 KB raw, ~15–20 KB gzip (E) |

The event log is about 10× smaller and keeps the source link for every number (trust rule). A daily snapshot only pays off when the logic per day gets heavy, which it is not here.

**Render path.**
1. One global `ASOF` (string `YYYY-MM-DD`). Setting it calls `scheduleRender()`.
2. `scheduleRender()` coalesces with `requestAnimationFrame`: at most one render per frame (~16 ms), even if the range input fires 100 times while dragging.
3. Render only **top bar + visible tab**. Other tabs re-render when opened. Stop calling `renderOverview()` inside `route()` for other tabs.
4. Writing the URL hash and localStorage is **debounced 250 ms** (stops history spam). The DOM render is **not debounced**: it is cheap, and a debounce would feel laggy.
5. Typing in the date input commits on `change`, not on every key.
6. Memoize per D: `cache.get(D)`. Scrubbing back over a date costs nothing.
7. Target: **< 50 ms from input to paint** (test with `performance.mark` around the rAF callback). Expected ~5–8 ms (E). The Timeline SVG (~45 weeks × bars) is the heaviest part.

**Foundry version.**

| Option | What | Compute (E, from ledger floors) | Verdict |
|---|---|---|---|
| A. Event time in the app | Recall objects already hold `report_date`, `termination_date`. The app filters (OSDK) | 0 new jobs | **Use** for recalls |
| B. `ontology_timeline` dataset | drug/signal × week + `asOfQuarter` (~2,000 rows) | ~95 compute-s per FAERS load, ~380/yr ([timeline-data-v1](../../../../04-architecture/timeline-data-v1.md)) | **Use** for FAERS |
| C. Load-time event log | `ontology_change_events` is **already incremental append**: `source_date` + `snapshot_diff` events with `detected_at`. 2,898 rows, all from the 5 Nov baseline (M) | 0 extra (runs inside `compute_changes`, median 79 compute-s per job) | **Use**: this is the "as loaded then" log |
| D. State history (SCD-2) | Append `entity_key, fingerprint, valid_from_load, valid_to_load` from the same transform. Rebuilds past label status for D ≥ first stored load | ~+5 compute-s per build (E); ~4,100 rows per build max (M: snapshot rows) | **Should**: fixes the label-status limit going forward |
| E. Daily snapshot job | Scheduled daily build of all as-of numbers | ~23 compute-s floor × 365 ≈ **8,400 compute-s/yr** (E) ≈ 2.3 compute-h | **Don't**: costs more than A–D together, and holds the same facts |

Scale note (to [docs/09-roadmap/](../../../../09-roadmap/), not pilot): with 300 drugs, option B grows to ~45k rows. Still one small job. Option D grows with the label count, not with time per day.

## 5. Work tracking per day

**Data model needed.**

| Need | Field | Exists? |
|---|---|---|
| When a step happened, who, what | Triage Decision: `decided_at` (server time), `decided_by`, `decision`, `subject_key` = case id, `evaluation_id` = data version | ✅ in Foundry (A031 C3–C6) |
| Case life | MSSM Case: `opened_at`, `closed_at`, 4 checklist dates, `due_at`, `state` | ✅ (23 properties, edits-only) |
| What was in the queue on D | Recall `report_date` / signal first quarter ≤ D, and no case opened ≤ D | ✅ derivable |
| "Read" (opened, no decision) | Nothing in Foundry. Prototype `READ` set in localStorage, no time | ❌ |
| Due/overdue on D | `due_at` ≤ D and not closed by D | ✅ (rule set in the app) |

**What exists today (M):** `ontology_triage_decisions.jsonl` = **0 bytes**. That is by design (`ontology_objects.py`: an empty dataset gives the type its schema; rows come only from Actions). In Foundry: 6 case Actions saved. 2 closed **TEST-** cases with 7 + 5 steps; 1 spike Triage Decision. **0 real cases.** The `realCases` rule hides `TEST-` rows. The prototype's `DECIDED` stores `{d, day}` per viewer, with no user and no time. It is tagged `Example`.

**Per-day metrics (all from the step log, no new object):**

| Metric | Rule | Label (≤ 6 words) |
|---|---|---|
| Reviewed on D | Distinct cases with a step on day D | `Reviewed · 5 May` |
| First decisions on D | Cases whose first assessment step is on D | `Decided · 5 May` |
| Backlog end of D | Items open on D with no case closed ≤ D | `Open, no decision` |
| Overdue on D | `due_at < D`, not closed ≤ D | `▲ Overdue` |
| Median days to decision | first assessment − item date (report date or quarter end) | `Median days to decision` |
| Burn-down | Daily backlog line over the as-of range | chart, Report tab |

**Read events:** do not write a Foundry row per view (noisy, and it costs an Action per click). If the manager needs "seen but not decided", add a `seen` value to the existing assess Action. It is called once per item, so about 61 calls in total. Keep unread badges client-side.

## 6. Prioritised list

| # | Change | Rating | Effort (E) |
|---|---|---|---|
| 1 | Global `ASOF` + top-bar button/popover (date, scrubber, quick jumps, URL `?asof=`) | **Must** | 4 h |
| 2 | Product name text beside logo in top bar; one name in `<title>` | **Must** | 0.5 h |
| 3 | Timeline chart: draw only weeks and recalls ≤ D on fixed axes; filter spikes and drug table by D | **Must** | 2 h |
| 4 | Feed all 85 matched recalls (with `termination_date`) into the timeline export; fix "open on D" | **Must** | 1.5 h |
| 5 | Overview date-aware: O1, O2, O4, O7, H1, H3, H6, H8, T1, with `exact` / `approx` / `Today only` tags | **Must** | 3 h |
| 6 | rAF render + visible-tab-only render + 250 ms debounce on URL/storage + `performance.mark` test | **Must** | 1.5 h |
| 7 | Past-view banner + honest-limit tags (`Today's labels`, `Before first load`) + Help entries | **Should** | 1.5 h |
| 8 | Recalls, Side effects, Changes, Drug tabs date-aware (table in §3) | **Should** | 5 h |
| 9 | Per-day review metrics from Triage Decision steps (OSDK aggregate by day) in the app | **Should** | 4 h |
| 10 | Verify and relabel "of 126 active · US" | **Should** | 0.5 h |
| 11 | SCD-2 state history in `compute_changes` (label status for future past views) | **Could** | 4 h |
| 12 | Event-time / load-time switch on Changes tab | **Could** | 2 h |
| 13 | `seen` assessment value for read tracking | **Could** | 1.5 h |
| 14 | Burn-down chart on Report tab | **Could** | 2 h |

Must total ≈ **12.5 h**; Should ≈ 11 h; Could ≈ 9.5 h (all E).

## Risks
- **Over-trust of past views.** A past date on screen looks like a record of what was known then. It is mostly *today's knowledge, filtered by date*. Mitigation: amber past-view state and `approx` tags.
- **Empty work charts.** Per-day tracking shows nothing until real cases exist. Demo with the `TEST-` cases only if they are labelled `Example`.
- **Scope creep.** The as-of view on all 9 tabs is ~12 h of Should work. Cut to Overview + Timeline + Recalls if time is short.

## Check next
1. Confirm the 126 scope in `raw_openfda_enforcement` (`request_params` per row).
2. Confirm that `decided_at` is the property name on MSSM Triage Decision (here it is an assumption from A031 "server time").
3. After the first real cases (C7, due 28 Nov): count steps per day and test the backlog rule.
