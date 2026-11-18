# Screen design v2 — "Morning Run": a guided workflow, not pages

| | |
|---|---|
| **Date** | 2026-11-17 |
| **Milestone** | M3 → M5 ([tracker](../../DEMO2-TRACKER.md)) |
| **Replaces** | [layout v1](screen-layout-v1.md) and [draft v0](screen-layout-draft-v0.md) (both kept) |
| **Trigger** | Your review: "multiple pages is not a workflow; almost the same as now; minimal clicks; cost needs its own tab incl. the cost of loading it; show data left out of the pipeline and why; be more innovative" |
| **Status** | **Approved 2026-11-18 (D056 accepted)** · v2.1 is the build spec for M5 |

📊 **Wireframe:** [46-morning-run-v1.png](../diagrams/png/46-morning-run-v1.png) · [PDF](../diagrams/pdf/46-morning-run-v1.pdf)

## The idea in one line
The tool **runs her morning for her**: it picks today's items, puts them in the right order, shows one item at a time with all the evidence already open, takes one decision per item, and ends with a finished, audited morning. Pages become **one guided run** plus one **"Under the hood"** view for cost and proof.

## Why v1 was not a workflow (you were right)
v1 was still *places to go* (Today, Recalls, Signals, Health). A workflow is *a sequence of decisions with a start and an end*. Her real job ([journey map](officer-journey-and-features-v1.md)) is: see what needs me → decide each → hand off what matters → done. v2 models exactly that.

## Two surfaces only
| Surface | Who | What |
|---|---|---|
| **1 · Morning Run** | The officer | Start → item cards one by one → Finish. The officer's only screen |
| **2 · Under the hood** | You, the boss, Etter, an auditor | Three panels on one view: **Cost** · **Left out** · **Health**. Reachable from every card ("how was this made?") and from the header |

## 1 · Morning Run

### Start (0 clicks: it opens here)
> **Good morning. 7 items need you (about 9 min).**
> 1 critical recall · 2 things you reviewed have changed · 4 new strong signals
> Data current as of 06:10 · all sources OK
> **[ Start ]**  ·  or press Enter

The app **builds the run** with a rule she can read under "?" (the innovation is this triage, not the table):
| Order | Goes into today's run | Stays out of today's run (and where it goes) |
|---|---|---|
| 1 | Recalls **matched to our products**, Class I first, not yet reviewed | **101 of 126** active recalls match none of our products → **one batch card**: "101 recalls for our ingredients, none match products we hold. [Mark all 'not us' with this reason] [Show list]" (local data, 2026-11; confirm in Foundry) |
| 2 | Items she reviewed **that changed** since (re-opened) | — |
| 3 | **New strong signals**, top by strength, up to a **daily budget** (default 5) | The rest of the backlog waits: "Signal backlog 31 strong · 12 done · at 5 a day: 4 days" |
| — | Never in the run | Rows the pipeline held back → **Left out** ledger (below) |

### Item card (one at a time; evidence already open; 1 click to decide)
```
┌ 2 of 7 · about 7 min left ───────────────────────── [ Under the hood ] ┐
│ WHY YOU'RE SEEING THIS   Class I (serious harm possible) recall on a  │
│                          product we hold · not reviewed               │
│ D-0040-2027 · tirzepatide · Houston Rx · reported Oct 21              │
│ EVIDENCE   reason · lots · matched product (NDC) · FDA record ↗       │
│ HOW SURE   matched by NDC in recall text · stock not checked          │
│ LEFT OUT   nothing for this item                                       │
│ DECIDE   [A] Affects us   [N] Not us      reason: (Not our lot) (Not  │
│          stocked) (Other…)                [S] Snooze to tomorrow       │
└────────────────────────────────────────────────────────────────────────┘
```
For a signal the same card shows: plain strength ("reported 12× more often than expected; cautious estimate: strong"), **"searched and not found"** proof (label version, sections searched, closest terms), FDA communication flag, and **left out for this item** ("31 mass reports not counted · why").

- **Decision = 1 click or 1 key** (A/N for recalls; D/M/E for signals). The reason is a **chip** (one more click) or typed; required for Not us / Dismiss / Escalate (audit).
- The next card loads by itself. No navigation clicks at all.
- A thin **queue rail** on the left shows all items as coloured dots (red / amber / grey, each with a word), to jump or see what's left.

### Finish
> **Done in 8 min.** 1 escalated → **P&T packet ready** (each item with its sources) · 3 not us · 2 monitor · 1 snoozed. Audit saved.
> Tomorrow: signal backlog 26 strong left.

## Click count (whole morning, 7 items)
| | Today's Workshop | v1 (pages) | **v2 (run)** |
|---|---|---|---|
| Navigation clicks | 8+ | 3–4 | **0** (Enter to start) |
| Decision clicks | recalls: not possible | 7 + reasons | **7 + reason chips (≈ 7–14)** |
| Evidence clicks | 2–3 per item | 1 per item | **0** (already open) |

**Push-back on "minimal clicks":** the goal should be **zero navigation clicks**, not zero clicks. Each decision should stay a deliberate click with a reason: that is her audit trail (CMS, Joint Commission) and her protection at P&T. Auto-deciding for her would be fewer clicks but a worse tool.

## 2 · Under the hood (one view, three panels)

### Cost
| Block | What it shows | Source | Honest limit |
|---|---|---|---|
| **This session** | Queries the run made, objects read, load time (e.g. "6 queries · 1,350 objects · 1.2 s") and an **estimate** in compute-seconds | Measured by the app itself on every load | **Live cost per load is not available**: Resource Management reports compute-seconds per object type per day, and it lags (we saw this in O4). We turn our own query counts into compute-seconds with a measured rate (calibration test: N loads in a quiet hour, read Resource Management next day) |
| **Pipeline** | Last builds: what ran, what changed, why (run log) · cost per source change (FAERS ≈ 1,340, DailyMed ≈ 1,275, recalls ≈ 480 compute-s) · monthly ≈ 24.5K | `monitoring_run_log` (D055), A022 | No dollars on Developer Tier |
| **Links** | Resource Management (project filter) · each dataset's History | Foundry | Whether the app can *read* Resource Management through an API is **unverified** → checked in T5.0 |

### Left out (what the pipeline did not show you, and why)
| Stage | Left out | Rule | Count (local, 2 quarters) |
|---|---|---|---|
| FAERS cases | Older versions and FDA-deleted cases | D022 | 819,683 report rows → 792,346 current cases |
| | Reports listing ≥ 30 drugs, out of the main count | D023 v2 | 8,018 cases |
| | Same person filed again and again (duplicates folded) | D023 | 1,530 cases |
| Signals | Not a clinical reaction (abuse, product error, legal, efficacy…) | D016 | 596 |
| | Mostly mass reports | D023 v2 | 184 |
| | Label may already mention it (synonym) | D043 | 98 |
| | One company sent most reports | D052 | 5 (12 incl. other reasons) |
| | **Ranked and shown** | | **1,069 of 1,952** |
| Recalls | Active recalls for our ingredients matching none of our products | D027 | 101 of 126 |
| Labels | DailyMed replies that were not a label | DQ42 | 2 |
Each row: **"show me the rows"** and the rule in plain words. This is the trust rule turned around: every flag traces to its source, and **every omission traces to its rule**.

### Health
Per source: last checked, last changed, checks pass/warn (monitoring + pull log). The one-line freshness on the Start screen comes from here.

## What this asks of the build (M5)
| Need | Already have | New |
|---|---|---|
| Run builder (which items, what order, daily budget) | signals ranked (D052), recalls + product match, change feed, triage decisions | one function over the Ontology; budget setting |
| Recall decisions | — | **recall review Action** (was F4) + **batch "not us"** |
| Item card evidence + "searched and not found" | label trace (A016), why-this-number columns (D052) | card component |
| Left out ledger | counts exist in the data | one small dataset `monitoring_left_out` (counts + rule), built next to the run log |
| Session cost | run log, A022 numbers | app-side query counter + calibration test |
| P&T packet | sources per item | export (Could; after the core run) |

**Tool consequence:** a one-card-at-a-time run with keyboard shortcuts and a batch card is hard in Workshop and natural in React. This makes the **T5.0 OSDK check** decisive: no-go means a simpler Workshop version of the run (list + inline evidence), not this design.

## Risks
- The daily budget hides signals. Mitigation: the backlog count is always visible; "pull 5 more" is one click.
- The batch "not us" for 101 recalls could hide a real one. Mitigation: the batch shows the list and why each does not match; Class I recalls are never batched.
- Recall-to-product matching is from text NDCs; "stock not checked" is said on every recall card.
- All timings and counts are estimates or local numbers until T5.5 and Foundry checks.

---

## v2.1 — after persona test #2 (💊 Dana, 2026-11-17)
Verdict: **"a mix, net better than v1"**. She keeps the run, evidence-open cards, required reasons, the batch, the P&T packet and the per-item left-out line. Five changes, all adopted:

| # | Change | Why (Dana) |
|---|---|---|
| 1 | **Red items are never budget-capped.** The daily budget (5) paces amber signals only. Serious outcomes, an FDA communication or a sharp rise always join today's run | "A strong signal with deaths could wait 4 days. That's dangerous" |
| 2 | **Start = a scan list, then Enter.** Start shows today's rows (drug · type · why) plus a **Since yesterday** line (new recalls, new label versions such as the tramadol label, new FDA data), then Enter runs them in order. No "Good morning" | "I triage by eye in 20 seconds first; a forced sequence hides the shape of my morning" |
| 3 | **Batch stop rules + snapshot.** Never batch: Class I · recalls whose NDC we could not read ("couldn't tell", shown separately) · firms we buy from · anything new since the last batch. The list is saved with the decision | Data check below: 45 of the 101 had no readable NDC, 4 are Class I |
| 4 | **Richer cards.** Signal: serious-outcome counts, quarter-over-quarter trend, label version date and sections searched **on the card**, FDA communication flag, FDA record ID + as-of. Changed items: "You: Monitor, Nov 3 → now +12 reports". Score-only changes go in one batch at the end | What P&T asks first |
| 5 | **Drug lookup box** in the header | Prescriber calls at 07:50: "Is our semaglutide on any recall?" |

Also: severity sorts within each tier; **no snooze on Class I**; snooze needs a reason and shows a count; the reason chip confirms a decision; **10-second undo**; the honest click count is about **10–18** for 7 items, and "about 9 min" is labelled a guess until T5.5 times it.

**Data check (local, 2 quarters):**
- Of the 126 active recalls, **25 match our products** (2 of them Class I).
- **101 match none.** Of those, **45 had no NDC in the text** (couldn't tell), **4 are Class I**, and most come from compounding pharmacies (Apollo Care 14, ProRx 14, AEQUITA 13…).
- So the batch is roughly **50 truly "different NDC" recalls**. The rest go into the run or the "couldn't tell" list.
- **One-time setting** (instead of stopping on every compounder): "Do we buy from 503B outsourcing facilities? Yes/No". If yes, compounder recalls are never batched.

**Still open (Dana):** the **98 signals hidden as "label may already mention it"** (D043 synonyms) are where a real unlabeled event could hide. A pharmacist should sign off that list once; that is the existing pharmacist-reviewer blocker.

**Who sees Under the hood:** Dana opens Health only when the freshness line goes red, and never opens Cost. Cost and the full Left-out ledger are for you, the boss, Etter and auditors. That confirms it as a separate view, with the per-item "left out" line kept on her cards.
