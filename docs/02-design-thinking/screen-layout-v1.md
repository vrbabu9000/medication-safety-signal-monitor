# Screen layout v1 — after the safety-officer persona test (T4.4)

| | |
|---|---|
| **Date** | 2026-11-17 |
| **Milestone** | M3 → input to M5 T5.1 ([tracker](../../DEMO2-TRACKER.md)) |
| **Replaces** | [draft v0](screen-layout-draft-v0.md) (kept for history) |
| **Tested by** | 💊 Dana persona (`.claude/agents/safety-officer.md`), read-only review of v0 |
| **Status** | Draft for your approval (gate M3) |

📊 **Wireframe:** [45-today-wireframe-v1.png](../diagrams/png/45-today-wireframe-v1.png) · [PDF](../diagrams/pdf/45-today-wireframe-v1.pdf)

## What changed from v0 (Before → Now → Why)
| # | Before (v0) | Now (v1) | Why (Dana) |
|---|---|---|---|
| 1 | Home showed counts only ("3 critical") | **Today shows the rows themselves**: red recalls, new since yesterday, top 5 strong signals | "I can't act on a count; it costs a click before I see one drug" |
| 2 | Drawer: decision buttons on top, source at the bottom | **Evidence first** (source → why this number) → **sticky decision bar** at the bottom; reason required for Not us / Dismiss / Escalate | "It invites a decision before I've seen the evidence; P&T will ask what I looked at" |
| 3 | "Changed since your review" only | Two lists on Today: **New since yesterday** and **Changed after you reviewed**; tags "New FDA data" vs "We changed how we score" | Q3 is "since yesterday"; our feed already tells new from changed |
| 4 | "40 of 1,070 reviewed" | Counters only on real work: **"12 of 31 strong signals reviewed"** (red + amber) and **"2 of 126 recalls reviewed"** with "126 = active recalls for our 13 ingredients" under "?" | "I will never review 1,070; the counter makes me feel I'm failing" |
| 5 | Health strip: 4 sources × 3 fields in the header | **One line**: "Data current · all sources OK" (turns red if stale); detail + cost on the Health & cost page, linked from a small footer | Freshness is hers; cost is for IT and the boss, still one click away for the demo |
| 6 | Time-saved line on Today (F12) | **Moved** to the Health & cost page and the demo | "A guess next to data makes me distrust the page" |
| 7 | Source panel (F10) was Should | **Must**, including **"searched and not found" proof**: label set ID + version date + sections searched + closest terms | Proving absence needs the search record, not one passage |
| 8 | FDA communication flag (F14) was Could | **Should** | "First thing P&T asks" |
| 9 | Jargon on screen | Plain labels (table below); single-sender clusters **collapsed**: "12 grouped by one sender, not ranked" | Noise and jargon cost trust |

## Pages (v1)
| Page | Content | Features |
|---|---|---|
| **Today** (home, 0 clicks) | Freshness line · **Critical recalls** (red rows, inline: recall no., class, drug, firm, date) · **New since yesterday** · **Changed after you reviewed** · **Top 5 strong signals** with badges · counters in each block header · "?" tooltips | F1, F2, F3, F6, F8, F9 (line), F11 |
| **Recalls** | Full queue, filters (Critical / To review / Reviewed / Not matched to our products) | F2, F3 |
| **Signals** | Full ranked queue; clusters collapsed; badges | F2, F3, F6 |
| **Health & cost** (footer link) | Per source: last checked, last changed, checks; cost per change; run log; time-saved estimate | F9 detail, F12 |
| **Later (Could)** | Monthly P&T view, audit log, Escalate → P&T packet, 07:00 digest email | F13 + Dana's ideas |
| **Drawer** (any row, everywhere) | 1 **Source** (recall record inline + FDA link · or label version, sections searched, closest terms, FAERS quarter) → 2 **Why this number** (plain sentences) → 3 **Decision bar** (sticky; reason required) | F4, F5, F7, F10 |

## Plain labels (Dana's list)
| Data term | On screen |
|---|---|
| IC025 | Signal strength (cautious estimate) |
| PRR | Reported X times more often than expected |
| single-source cluster | 90% of reports came from one company |
| few reports / small c | Only 4 reports (show the number) |
| a, b, c, d | "244 reports with this drug and reaction" … as sentences |
| source change / rule change | New FDA data / We changed how we score |
| Class I | Class I (serious harm possible) |
| compute-seconds | Health & cost page only |

## Click check (whole morning, not one row)
| Step | v0 | v1 |
|---|---|---|
| See the critical recalls | 1 | **0** (on Today) |
| Prove + decide one recall | 2–3 + scroll | **2** (row → drawer, evidence then "Not us") |
| See top signals | 2 | **0** |
| Prove one signal (incl. not-found proof) | 2–3 | **1–2** |
| What changed since yesterday | 1 page + filter | **0** |
| Is the data fresh? | hover strip | **0** (one line) |
| **Morning total (3 recalls + 2 signals)** | **8+** | **≈ 6–8 clicks, all of them decisions** |

## Risks kept visible (from Dana)
- A missed label term makes a false "not in label" → the not-found proof must name the sections searched (data exists: A016 trace).
- Recalls match by ingredient, not stock: say "formulary only, stock not checked" under "?".
- Thin audit trail → reasons required.
- Stale data → the freshness line must turn red (pull log + monitoring checks already give this).

## What M5 must therefore add to the Must list
F10 promoted to Must (≈ 2.5 h) → Must total ≈ **18.5 h**. F12 off the home page. F14 → Should.
