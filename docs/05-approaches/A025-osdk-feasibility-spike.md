# A025 — OSDK feasibility spike (T5.0): can the Morning Run be a React app on our Ontology?

| | |
|---|---|
| **Date** | 2026-11-18 |
| **Design-thinking stage** | Prototype |
| **Area** | App |
| **Status** | **Go** — checks 1–4 passed on Developer Tier (2026-11-18); hosting (5) not tried yet. D050 → your approval |
| **Replaces** | none (gates D050; build form of D056) |

## What changed
| Before | Now | Why |
|---|---|---|
| D050: "React + OSDK if Developer Tier allows it" — unknown | Docs say the route is fully supported in Foundry; **only the Developer Tier part is unverified** (one forum user's hosted site on Developer Tier showed "Page Not Found") | D056 (Morning Run) needs one-card-at-a-time + keyboard, natural in React, hard in Workshop |

## The idea in 3 lines
1. OSDK (Ontology SDK) = a generated TypeScript library that reads and writes our Ontology objects and Actions.
2. Build the Morning Run as a React app on it; host it in Foundry if the tier allows, else run on localhost or embed it in Workshop as a custom widget.
3. Prove it with the smallest real loop: read Signals + Recalls, call the existing triage Action.

## Step 1 — docs check (2026-11-18, researcher persona, public docs only)
| Question | Answer | Confidence |
|---|---|---|
| Developer Console (makes apps, OAuth clients, SDKs) | Exists; must be switched on in Control Panel. No page says what Developer Tier includes | Likely; tier unknown |
| Host the app inside Foundry | Supported: subdomain via Website hosting, ≤ 1,000 files / 20 MB, viewers need Foundry logins. One Developer Tier user: deploy "Live" but "Page Not Found", unresolved | Docs confirmed; tier unknown |
| Run on localhost | `npm create @osdk/app` + `@osdk/oauth` (public client). Localhost redirect not confirmed in docs | Likely |
| Write-back + aggregations | `applyAction` / `batchApplyAction` (batch "not us"), `$count`, `$groupBy`, `executeFunction` | Confirmed |
| Read compute usage from the app | **No public API.** Resource Management is screens only. Orchestration API gives build/job start and finish times (durations, not compute-seconds) | Confirmed (none) |
| Fallback inside Workshop | Custom widget sets (React inside Workshop, no subdomain) + `@osdk/workshop-iframe-custom-widget` | Likely; tier unknown |

Package versions on npm (2026-11-18): `@osdk/create-app`, `@osdk/client`, `@osdk/react` 2.93.0 · `@osdk/oauth` 1.15.0.
Sources: palantir.com/docs (dev-toolchain overview, deploy-osdk-application-on-foundry, typescript-osdk, custom-widgets, orchestration-v2 get-job, foundry-usage-and-limits), community.palantir.com threads 5684 and 6863, github.com/palantir/osdk-ts.

## What this means for D056 "Under the hood → Cost"
Confirms the push-back: no live per-load cost. The Cost panel will show (a) the app's own query counter, (b) build durations from the Orchestration API (if the scope is granted) or the run log, (c) compute-seconds from Resource Management, read by hand and calibrated. Said plainly on screen.

## Step 2 — hands-on spike (next, ~2 h, needs you for sign-in and Control Panel)
| # | Check | Go if |
|---|---|---|
| 1 | Control Panel: is Developer Console on? | Yes, or we can switch it on |
| 2 | Create app, pick Signal, Recall, Label, Change Event + triage Action, generate SDK | SDK generates |
| 3 | Run on localhost (OAuth redirect `http://localhost:8080/auth/callback`) | Reads 1,070 ranked signals |
| 4 | Call the existing triage Action from the app | Row appears in triage decisions |
| 5 | Try Website hosting; else a Workshop custom widget | Either opens inside Foundry |

**Decision rule:** 1–4 pass → React (host in Foundry, or custom widget, or localhost for the demo). 1 or 2 fail → Workshop v2 with the simpler list version of the run.

## Step 2 — hands-on results (2026-11-18, in Foundry, Developer Tier)
| # | Check | Result |
|---|---|---|
| 1 | Developer Console on? | ✅ Yes, available on our Developer Tier enrollment |
| 2 | Create app + SDK | ✅ App **MSSM Morning Run** (public client, no secret; redirect `http://localhost:8080/auth/callback`, suggested by the console itself). SDK resources: 9 object types (Signal, Recall, Label, Labeled Reaction, Drug, Product, Change Event, Source Status, Triage Decision; AE Stat left out for M4) + Action **Create MSSM Triage Decision**. npm SDK `@mssm-morning-run/sdk` 0.1.0 generated (generator 2.92.0) |
| 3 | Local app | ✅ **Runs on localhost:8080 with live Ontology data** (OAuth sign-in as you): 1,952 signals, 900 recalls, 5 of each listed. Scaffolded in [apps/morning-run](../../apps/morning-run) (`@osdk/create-app` 2.93.0, React template, CORS proxy on so no Control Panel change). Spike page `src/components/Spike.tsx`: counts + 5 Signals + 5 Recalls, **every query timed**. Waits on you: `npm install` needs your `FOUNDRY_TOKEN` (Claude never handles tokens) |
| 4 | Call the triage Action | ✅ `applyAction(…, {$validateOnly: true})` → **VALID** for a signal and for a **recall** (`subjectType: "recall"`); nothing written. First try was INVALID: Foundry enforces `decision` ∈ reviewing / dismissed / escalated / monitoring (good: validation is server-side) |
| 5 | Hosting in Foundry | Not tried yet (Website hosting page exists in the app) |

## Cost data: what Foundry exposes (checked 2026-11-18, read-only)
| Route | What it gives | Usable? |
|---|---|---|
| Resource Management → Analysis | Compute-seconds **per resource per day** (finest bucket: daily), with **Export** | ✅ Manual export → upload as a dataset |
| Resource Management → Reports | Monthly / quarterly usage downloads | ✅ Manual, coarse |
| Internal dataset export (Control Panel) | Syncs usage to a Foundry dataset automatically | ❌ "Excluded from your plan" on Developer Tier |
| Internal `usage-aggregator` service (what the screens call) | Same daily data | ⚠️ Undocumented, bearer token, may change; not used |
| Orchestration API | Build/job start and finish times | ✅ Supported; durations, not compute-seconds |

**Finding for the demo:** the biggest compute line in the last 30 days (23.02K compute-s in total) is **"MSSM Safety Officer" = 3.95K**, the officer's Workshop screen itself, ahead of any single dataset build (all transforms together: 9.14K). One screen costs about 40% of all pipeline compute. That makes the "cost of loading the screen" a real, measured line.

**Cost panel design (proposed):** daily actuals (Resource Management export → `monitoring_compute_usage` dataset) ÷ the app's own counted loads that day = **measured cost per load**; same day's run log rows = cost per build. Live counter on screen = queries + ms (this page); compute-seconds shown as "yesterday's actual ÷ loads", labelled as such.

## Timings (this session, localhost → Foundry, one page load)
| Query | ms |
|---|---|
| count signals | 648 (first load 1,091) |
| count recalls | 191 |
| 5 signals | 149 |
| triage Action, validate only | 298 |
| 5 recalls | 258 |
| recall decision, validate only | 159 |
| **6 calls** | **1,703** |
This is the first real "This session" block for the Cost panel: the app can count and time every call it makes.

## Result
React + OSDK works end to end on our Developer Tier: read, aggregate, and validated write-back, in about 1.7 s for 6 calls.

**Bonus finding (cuts M5 work):** recall decisions (F4) need **no new Action**: the existing generic Action accepts `subjectType: "recall"`. Open design point: its decision values are signal words (dismissed, escalated…); the recall card can map "Not us" → dismissed and "Affects us" → escalated, or we add recall values later as a new Action version.

## Verdict
**Keep — go for React (D050).** Build the Morning Run as a React + OSDK app; run it on localhost for the demo now; try Website hosting (check 5) before M6, with a Workshop custom widget as the fallback.
Not done: `npm audit` shows 2 moderate issues in `react-router` (runtime) and 2 critical in dev tools; fix before any hosting.
