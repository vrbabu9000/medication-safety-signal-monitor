# A036 — Merged design D: A's look + C's drug grid, written for a healthcare manager

| | |
|---|---|
| **Date** | 2026-11-27 |
| **Design-thinking stage** | Define (new audience) → Prototype |
| **Area** | App |
| **Status** | Trying: shown to you for review |
| **Replaces** | [A034](A034-site-designs-v2.md) A and C as the base for the next round (both stay as history) |
| **Decision** | [D061](../06-decisions/DECISIONS.md) |

**Open:** [D merged design](../02-design-thinking/site-designs-v2/D-merged-manager/index.html) · [home 1440×900](../02-design-thinking/site-designs-v2/D-merged-manager/home.png) · [home 1280×800](../02-design-thinking/site-designs-v2/D-merged-manager/home-1280.png) · [notes](../02-design-thinking/site-designs-v2/D-merged-manager/NOTES.md)

## What changed
| Before | Now | Why |
|---|---|---|
| Two designs (A Shift board, C Formulary matrix) | One design D: A's shell, colours and type (IBM Plex Sans), with C's 13-drug grid on the home page | You: "merge A + C but keep the design and colour theme of A"; persona pick was A base + C grid |
| Home written for the safety officer: "To do" list, "your quarterly review" | Home written for a **healthcare manager**: one headline, 5 key figures, the drug grid ("where the risk sits"), "What the data tells us" (5 insights), "Decisions for you" (2) | You: the boss is a healthcare manager, not a safety officer. He reviews the project and must draw insights |
| Jargon on screen: FAERS, DailyMed, IC025, Class I without meaning, requirement codes (E5, E12) | Plain words with "?" help; source names only on Sources, each with who publishes it (FDA, National Library of Medicine); requirement codes removed; new **How it works** screen with a word list and "what it does not do" | Manager is not a pharmacist. Persona fix 5 (no internal codes) |
| Officer voice ("you started checking") | Team voice ("Safety officer (example)", "Team decision") | The reader is the manager; the officer is the person doing the work |
| Cost buried in the ledger | "In short" line on top of the cost section; one insight on the home | Managers ask "what does it cost" first |
| Side-effect count column (C) | Dropped; the strongest side effect + "≥ N×" + a ▲ caution mark with the reason on hover | The count was 3 for 12 of 13 drugs, so it said nothing |

## Insights on the home (all from the 26 Nov live data)
1. 16 of 25 recalls are on opioids, 9 on GLP-1 drugs. Both high-risk (Class I) recalls are opioids. Semaglutide has the most recalls of one drug (5).
2. FDA warned of NAION (sudden eye nerve damage) for GLP-1 drugs on 9 Nov; our labels do not show it yet (394 reports).
3. Data is 16 days old because loads are started by hand; 2 of 4 sources overdue.
4. 12 of 36 side effects come mostly from one company; about 4 look like the illness being treated (our reading, PV SME lens, not yet a pipeline rule).
5. ≈ 14,100 compute-seconds in 3 weeks; 71% (≈ 9,990) was rebuilds by hand while building.

## How we tested it
- Screenshots: all 13 drugs, 5 insights and 2 decisions fit 1440×900 with no page scroll. At 1280×800 the grid and insights scroll inside their panels.
- Inner screens opened: How it works, Sources and cost, Drug lookup.
- Not yet: a manager-persona read, a real manager.

## Open points
1. The "may reflect the illness" mark uses a hand list of 4 results. A real rule belongs in the pipeline (PV SME).
2. "About 24,500 compute-seconds a month" for a daily load comes from the A022 change-only estimate, not a measured scheduled run.
3. Round-4 fixes still open: exact label links, full FDA text (data file cut at 200 characters), FDA page links instead of raw data.
4. Case states and "1 of 61 reviewed" are examples.

## Verdict
Trying. Shown to you on 2026-11-27.

## Persona check
- 💊 Safety Officer: her screens (Recalls, Side effects, Changes) are unchanged below the home, so the work still has a home.
- 🧐 Evaluator: the home now answers a manager's questions in order: what is wrong, how big, are we on top of it, can I trust it, what does it cost, what do you need from me.
- 🩺 PV SME: the "may reflect the illness" mark is honest about being our reading. Keep the hover text.
