# Design E round 3: one date for every tab + analytics on every tab (plan)

Date: 2026-11-27 · Stage: Define → Ideate · Status: **plan, waiting for your go** · Approach: [A042](../../../../05-approaches/A042-as-of-date-and-tab-analytics.md) · Decision: D067 (proposed)

Built from 4 agent reviews (one per tab group):
| # | Tabs | File | Lens |
|---|---|---|---|
| 1 | Overview + global date + work tracking | [01-overview-and-as-of-date.md](01-overview-and-as-of-date.md) | 🏗️ Architect |
| 2 | Recalls + Changes | [02-recalls-and-changes.md](02-recalls-and-changes.md) | 🔧 Data Engineer |
| 3 | Side effects + Drug page + Report | [03-side-effects-and-drugs.md](03-side-effects-and-drugs.md) | 🩺 PV SME |
| 4 | Cost + Sources + AI reader before/after | [04-cost-sources-ai-reader.md](04-cost-sources-ai-reader.md) + [ai_examples.js](ai_examples.js) | 🤖 AI Engineer |

## 1. The idea in one line
**One date in the top bar drives every tab.** Drag it, and Overview, Recalls, Side effects, Changes, Drugs, Cost and Sources redraw to "what was true on that day". Charts draw only up to that day (no fade). Each number carries a tag: **exact**, **≈ approx** or **today only**.

## 2. Speed (measured, not a risk)
| Measure | Now |
|---|---|
| Overview render | 1.9 ms |
| Timeline render | 4.3 ms |
| Full tab switch | 3.3 ms |
| Recalls open on a date, 900 recalls, sorted arrays | 0.8 ms (naive scan 63 ms) |
Target < 50 ms per drag step → met with ≈ 10× headroom. Design: one global `ASOF`, redraw once per frame (`requestAnimationFrame`), only the top bar + visible tab; URL/storage write after 250 ms. Data: small event logs + running totals built once at page load (≈ 8 KB, estimate). No daily snapshot file.

## 3. Honesty rules for a past date (the hard part)
Two clocks, shown on screen:
- **Event time** = what the sources say happened by that date (recalls, reports).
- **Load time** = what the tool had pulled by that date (loads exist only 4–18 Nov).

| Item | On a past date | Why |
|---|---|---|
| Recalls open, class | Exact (class shows only after its classification date) | Start/end dates in openFDA |
| FAERS reports | Exact, **by publish date** (Q1 ≈ late Apr, Q2 ≈ 30 Jul, estimate) | Today the tool cuts at quarter end → shows Q2 data before it existed (bug) |
| Not on label | ≈ approx (32 at Q1 end, 36 at Q2 end) | Uses today's labels |
| Label status, decisions, top-company share | Today only | History not stored (could fix: state history, item C3) |
| Reviewed / decided per day | Exact from Triage Decision steps | Steps already carry time + user; 0 real cases yet (C7 on 28 Nov) |

## 4. Bugs found (fix first)
| # | Bug | Evidence (measured) |
|---|---|---|
| B1 | Timeline "recalls open" only knows today's 25 open recalls | 30 Jun 2025 shows 7; true 10 (formulary) |
| B2 | As-of cuts FAERS at quarter end, not publish date | "15 Jul" shows Q2 numbers |
| B3 | Spikes table and drug table ignore the date | Timeline tab |
| B4 | "of 126 active · US" is wrong | 126 = open for 13 drugs; US total 2,764 |
| B5 | Sender names split ("NOVO NORDISK" vs "NOVO NORDISK A/S") | NAION top share 68% shown, 96% merged |
| B6 | 8 of 36 signals sit in 3 duplicate-like case series | Tramadol trio = 10 reports, ≈ 2 people |
| B7 | Help says AI "finds same meaning in other words" | All 37 saved AI terms appear word for word; AI flips 0 verdicts; synonym table does the flips |
| B8 | Cost "skipped writing 13" mixes failures and no-change | 8 failed + 5 no change |
| B9 | Changes tab is typed in code | Ignores 2,898 change events |

## 5. Per tab: what changes (must items)
| Tab | Add | Data | Hours (E) |
|---|---|---|---|
| **Top bar** | Product name ✅ done · date button "As of · Thu 26 Nov 2026" → amber "Past view ×" when not today · popover: date input, 333-day scrubber, jumps (Today, Yesterday, Last load, Q1/Q2 end, ±1 d, ±1 wk), `?asof=` in URL | — | 4 |
| **Overview** | All key numbers + highlights + formulary grid date-aware, each tagged exact / ≈ / today only · "Reviewed on this day" + 14-day work strip | ontology + steps | 3 + 2 |
| **Recalls** | Recall **events** per month 2019–2026 with expected band (median 1, p90 3); open-on-date list; time to class (Class I median 80 d); time open (median 545 d); reasons (sterility 60%) | full openFDA file, 900 intervals | 4 |
| **Changes** | Built from change events; changes per month with band; label updates per drug per year (≈ 0.45, estimate) | `ontology_change_events` | 3.5 |
| **Side effects** | "Reports · ≈ people", serious share, plain caveats ("Reports, not patients", "Received, not happened"), batch marker (merged senders) | FAERS outc, senders | 5 |
| **Drugs** | Small multiples: weekly reports per drug with batch marks; serious share; reporter mix; Q1 vs Q2 new / rising (≥ 5 reports, ranked only) | FAERS | 4 |
| **Cost** | Cost per day, stacked by stage (Raw 4,107 · AI 4,096 · Ontology 3,097 · Clean 2,045 · Checks 750 compute-s, estimate); running total; as-of marker; split failed vs no change | ledger | 3 |
| **Sources** | Freshness strip per source over time; release calendar (FAERS quarterly, openFDA weekly, DailyMed daily); next expected | ledger + calendar | 2 |
| **Help** | **AI reader before → after** card, 4 real examples ([ai_examples.js](ai_examples.js)); honest wording fix (B7) | gold-set runs + label sections | 2 |
| **Timeline** | Kept as the "deep dive" tab; chart draws to the date only; all tables obey the date | — | 2 |
Must total ≈ 42 h (estimate). Should items (≈ 30 h) and could items (≈ 18 h) are in the 4 files.

## 6. Add-a-drug test (you asked to try one)
Tried **tapentadol** (opioid) in the prototype: RxNorm found it (RxCUI 787390), cost card showed ≈ 1,300–2,000 compute-s first load, ≈ +143 later. Then a local dry run of what the real pipelines would pull ([tools/add_drug/dry_run.py](../../../../../tools/add_drug/dry_run.py), 2.8 s):
| Source | Tapentadol | Current 13 drugs |
|---|---|---|
| FAERS primary-suspect reports, Q1 + Q2 | 15 + 32 = 47 | thousands each |
| Recalls, all years | 0 | 900 |
| DailyMed labels | 14 | 3–356 (avg ≈ 102) |
Takeaway: the +143 average **overstates** a small drug like tapentadol (14 labels vs ≈ 102 avg); few signals will pass the ≥ 3-report rule. Real cost is only known after F1 is built (6–8 h, your go). Next step to make the estimate per drug: scale raw cost by label count + FAERS rows (0.5 h).

## 7. Order (proposed)
1. **Slice 1 (≈ 12 h):** top-bar date + speed design + bugs B1–B4 + chart-to-date + Overview date-aware + Help AI before/after + B7.
2. **Slice 2 (≈ 15 h):** Recalls and Changes analytics (B9) + Cost per day + Sources strip.
3. **Slice 3 (≈ 15 h):** Side effects + Drugs analytics with PV fixes (B5, B6).
4. Then manager + safety-officer persona test, fix round.
Foundry work (only on your go): `ontology_timeline` (≈ 95 compute-s per FAERS load), sender-name merge in `clean_faers_senders`, state history in `ontology_changes`.

## 8. Questions for you
1. Go on slice 1 now?
2. Recalls: count **events** (one firm action) or **recall numbers** (one per product)? Agents recommend events for the baseline band.
3. Is ≈ 42 h of must work OK against the Demo 2 date, or cut to slices 1–2?
