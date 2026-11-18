# Screen layout — Claude's draft v0 (for persona test, T4.4)

Not approved. Input to the safety-officer persona test. Features F1–F15 are defined in [officer-journey-and-features-v1.md](officer-journey-and-features-v1.md).

## Principle
One **home queue** page, one **work page per queue**, one **detail drawer** pattern that slides in from the right on any row. Things that explain a row (badges, "why this number", source) live **on the row or in its drawer**, never on a separate page. Health and cost is a thin strip, with detail one click away.

## Pages
| Page | What is on it | Features |
|---|---|---|
| **0 · Today** (home) | Header strip: data health (4 sources: last checked, last changed, ✓/⚠) · 3 queue cards: **Recalls** "3 critical · 2 of 126 reviewed" · **Signals** "40 of 1,070 reviewed" · **Changed since your review** "2" · time-saved line · "?" on each card | F1, F2, F3, F9 (strip), F8, F12 |
| **1 · Recalls** | Queue table, red first; filter chips (Critical / To review / Reviewed); counter in the header; row click → drawer | F2, F3, F4 (in drawer), F8 |
| **2 · Signals** (not in label) | Queue table ranked by IC025; badges on rows (few reports, single sender, small c); counter; row click → drawer | F2, F3, F5 (in drawer), F6, F8 |
| **3 · What changed** | Feed since your last review; "source change" vs "rule change" tag; badge on rows you already reviewed | F11, F8 |
| **Drawer** (any row) | Top: the decision buttons (Recall: Affects us · Not us · Signal: Dismiss · Monitor · Escalate) + reason box · Middle: **Why this number** (signals) · Bottom: **Source** (label passage, FAERS counts, recall record, links) | F4, F5, F7, F10 |
| **Health & cost** (from the strip) | Per source: last check, last change, checks pass/warn, cost per change, run log rows | F9 detail |

## Click budget check
Open → Today shows "3 critical" (0) → click Recalls card (1) → click red row, drawer opens with source (2) → "Not us" + reason (3). **3 clicks.**
