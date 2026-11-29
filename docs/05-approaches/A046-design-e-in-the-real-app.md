# A046 — Design E inside the real app, on live Foundry data

| | |
|---|---|
| **Date** | 2026-11-28 |
| **Design-thinking stage** | Prototype → Test |
| **Area** | App / Pipelines |
| **Status** | Trying (built; payload build + critical test round 5 in progress) |
| **Replaces** | the plain `/drugs` test page as the way to show Foundry data (kept as a test page) |

## What changed
| Before | Now | Why |
|---|---|---|
| Design E = static prototype on 8 snapshot files made on a laptop; the real app (Morning Run) had only test pages | Design E runs **unchanged** inside Morning Run at `localhost:8080/app` (same-origin iframe), signed in to Foundry. Recalls + signals come live from the Ontology, loads live from the compute ledger; FAERS, timeline, as-of history and recall codes come from one Foundry dataset `app_design_e_payload` once built. Decision buttons are checked against the real MSSM Case Actions in practice mode (validate only) | You (28 Nov): "why haven't we built the exact thing we have in local to Foundry?" |

## How it works
1. `tools/app/sync_design_e.mjs` copies E-tool into `apps/morning-run/public/design-e/` and swaps its script tags for one loader. Standalone (port 8765) design E is untouched and still works.
2. Inside the app, the loader asks the parent (`mssmBoot`) for data: Ontology (Recall, Signal) → data.js shape; ledger → loads.js shape (TS port of `loads_export.py`); payload dataset → FA, TL, ASOF_DATA, RCODES. Each source has a timeout and falls back to its snapshot file.
3. A chip in the top bar says what is live ("Live 2 of 3 · 21:26", "Snapshot · 27 Nov"); click for the per-file list.
4. Foundry side: `app_design_e_build.py` + `app_design_e_payload.py` rebuild the 4 local exporters from Foundry datasets only. **Local proof: 4/4 keys strictly equal** to the E-tool files (Foundry state syn_v2), deterministic across hash seeds and shuffled inputs.

## Result (measured 28 Nov)
| Check | Result |
|---|---|
| Live vs snapshot: recalls / signals / loads / compute-s | 25 / 36 / 75 / 8,343 — equal (data.js byte-identical) |
| Converters tested against snapshot files | 51 tests pass (3 skipped), type check clean |
| Practice decisions | Recall "Affects stock" → Valid · open case; nothing saved (case count unchanged) |
| Payload transform (local) | 10–11 s; FA 47.8 KB, TL 25.8 KB, ASOF 312 KB, RCODES 17 KB; 4/4 strict equal |
| Known limits | ~6 s empty shell while the ledger loads; checklist/close/re-open not wired (design E has no such controls yet); design E's own "decided" state still in the browser; Q2 FAERS publish date kept as a reference value (zip folder times are not in Foundry) |

## Round 5: sandboxed frame (28 Nov, code review R1/R2, QA Q5-04/06/08/12)
| Before | Now | Why |
|---|---|---|
| Same-origin iframe; the parent wrote globals into it (`mssmBoot`) | Sandboxed frame, data in and decisions out by `postMessage` only | The OSDK token sits in the app origin's localStorage; any script in a same-origin frame could read it and apply a real Action (R1) |

- **Sandbox:** `allow-scripts allow-popups allow-popups-to-escape-sandbox allow-modals` (modals only for Report "Print / PDF"). **No `allow-same-origin`**: the frame has an opaque origin, so it cannot read the app's storage or token.
- **CSP** (meta in the copy's `index.html`, added by the sync): `default-src 'self'; script-src 'self'; connect-src 'none'; style-src 'self' 'unsafe-inline' fonts.googleapis.com; font-src fonts.gstatic.com; img-src 'self' data:; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'`. No inline script (the loader is `mssm-frame.js`, from `tools/app/design_e_frame.js`); the sync lists any inline `on…=` handler left (warning; `MSSM_STRICT_HANDLERS=1` makes it an error).
- **Messages** (`{mssm: 1, type, …}`): frame → parent `hello`, `store {key, value}`, `nav {search, hash}`, `decide {reqId, id, decision}`; parent → frame `init {today, store, files, sources, practice}`, `file {files, globals, sources, practice}`, `chip {text, tone, lines}`, `decided {reqId, id, result}`. The parent accepts only `event.source === iframe.contentWindow` and `event.origin === "null"`, and validates every field (store keys `E.*` only, ≤ 20,000 chars; ids `X-0000-0000` or `[a-z0-9-]`; decision = one of the 6 button texts). The frame accepts only `event.source === parent` and the app's origin.
- **targetOrigin "*"** for parent → frame: an opaque origin cannot be named as a target. What is sent is public data (FDA, NLM, ledger receipts), never the token.
- **Storage:** the frame gets an in-memory copy of the app's `E.*` keys in `init` (`window.MSSM_STORE`); every write goes back as a `store` message and the parent keeps it in its own localStorage under the same key, so read marks, decisions, unit and rate survive reloads. The sessionStorage-only "1 new since last load" toast is skipped inside the frame.
- **First render (Q5-06):** design E starts as soon as the Ontology read ends (< 1 s), or after 2.5 s on its snapshot. Each read is sent when it ends; loads swap in place (then `MSSM_REFRESH`/`route`), any other late file reloads the frame once (the bundle is cached per session, so the reload is live at once).
- **Today:** the parent sends the real local day (`MSSM_TODAY`); design E reads it in the app.
- **URL (Q5-04):** `/app?asof=…#screen` opens the frame there; each frame `nav` mirrors `?asof` and `#screen` into the parent URL.
- **Chip (R3, Q5-08):** per screen it counts every file the screen reads (Sources adds the hand-written source table; Help says "Help · no data"; a past date counts the history files only).
- **RxNav:** `connect-src 'none'`, so "+ Add drug" uses its offline list inside the app (standalone design E still calls RxNav).
- **Practice only, unchanged:** only the parent calls Foundry; decisions go through `practiceDecision` (`$validateOnly`). Tags now read "Practice · not saved in Foundry" + "✓ Valid · would open case" (Q5-12); assess → close shows the worse of the two checks (R21); a failed read is retried on the next click (R4).

## Hosting
Developer Console → MSSM Morning Run → Website hosting offers a subdomain (`<name>-ekzb5hurro4hpt6q.apps.usw-16.palantirfoundry.com`, "Request website domain"). Not requested: your click (name is permanent). Then OAuth redirect URL, `.env.production` redirect, `npm run build`, `npx @osdk/cli site deploy`. Research: researcher report 28 Nov (forum: Developer Tier hosting worked for others in 2026; CORS/CSP to check).

## Verdict
Keep. Next: build the payload in Foundry and set its RID; fix what test round 5 finds; then hosting.
