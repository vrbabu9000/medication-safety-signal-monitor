# Help guide for design E: notes

A detailed in-tool Help guide with annotated screenshots, a 5-minute demo walkthrough, and a live guided tour. All of it lives in new files. `index.html` is not changed; the lines to add are listed below.

## Files

| File | What it is |
|---|---|
| [help-guide.js](help-guide.js) | `window.HELP_GUIDE` (88 entries), `window.HELP_GROUPS`, `window.HELP_ORDER`, `window.HELP_GUIDE_NAMES`, `window.helpGuideFigure` |
| [help-guide.css](help-guide.css) | Guide styles: 760 px article, step cards, figures with callout overlay, numbered parts list, tip/note/warn boxes. Uses the `:root` tokens from index.html |
| [tour.js](tour.js) | `window.startTour(n)`, `window.endTour()`, `window.TOUR_STEPS` (13 steps). Injects its own styles |
| [help-shots/](help-shots/) | 15 PNG screenshots (1440×900 at 2× scale), `shots.json` (callout boxes), `shots.js` (same data as `window.HELP_SHOTS`) |
| [help-preview.html](help-preview.html) | Stand-alone preview of the guide. It does not need index.html changes |
| [../../../../tools/help_shots/shoot.js](../../../../tools/help_shots/shoot.js) | Capture script. It is re-runnable and needs no npm packages |

## Entries

- **Start here (3):** `start` (5-minute demo walkthrough, 10 timed steps, each with an annotated crop), `start-map` (which screen answers which question), `start-day` (daily and monthly routine).
- **Screens:** every existing screen/panel key, plus new `rail`, `topbar`, `qhelp`. Each entry has: What it is · figure with numbered callouts · What each part means (numbers match the figure) · Worked example (real values) · What to do next · Related.
- **Cost (7), Sources (2).**
- **FAQ:** the 7 existing entries plus 13 new ones (`faq-proof`, `faq-red`, `faq-stock`, `faq-undo`, `faq-overdue`, `faq-example`, `faq-phi`, `faq-ai`, `faq-dollars`, `faq-due`, `faq-spike`, `faq-reset`, `faq-tour`).
- **Glossary:** the 5 existing entries plus 17 new ones (FDA, openFDA, FAERS, DailyMed, RxNorm, NDC, label, recall, signal, ≥ N×, load, pipeline, ontology, Foundry/AIP/Developer Tier, badge, lot, committee, quarterly review).
- For keys that already exist in `HELP`, the guide sets only `g`, `l` and `shots`. The popover title and one-line text (`t`, `s`) stay owned by index.html. New keys also carry `t` and `s`.
- The values in the text were read from the rendered prototype on 27 Nov 2026 (fresh browser state, "today" = 26 Nov 2026). The Timeline, Over time, AI-cost and Add-drug panels were still changing that day. Re-read those entries after the next UI change.

## Re-shoot after UI changes

```bash
node tools/help_shots/shoot.js                       # all shots; uses http://127.0.0.1:8765/index.html, or starts its own server on 8766
node tools/help_shots/shoot.js --only cost,cost-load # some shots only
node tools/help_shots/shoot.js --page help-preview.html --hashes help/start,help/recalls --full --out /tmp/review   # review screenshots of the guide itself
```

- The script needs Node 22 or newer (built-in WebSocket and fetch). It drives the Playwright-cached `chromium_headless_shell` through the DevTools protocol. Set `CHROME=` to use another binary.
- Each shot starts from cleared `localStorage`. It sets `sessionStorage['E.toast']` so the one-time toast stays hidden.
- Callout boxes come from `getBoundingClientRect()` of live CSS selectors, so they follow layout changes. If a selector stops matching, the run prints `MISSING: <id>` and the guide skips that number. The parts list still shows the item.
- Callout placement (`side`, `len`, `pos`, `pad`) is set per callout in the `SHOTS` spec at the top of shoot.js. Some figures use fixed crops in help-guide.js. If a panel moves a lot, check the crop with the review command.

## Integration into index.html (exact lines)

1. In `<head>`, after the `</style>` that closes the main styles:
```html
<link rel="stylesheet" href="help-guide.css">
```
2. Before the main inline `<script>` (after `<script src="loads.js"></script>`):
```html
<script src="help-shots/shots.js"></script>
<script src="help-guide.js"></script>
<script src="tour.js"></script>
```
3. Directly after `const HELP = { … };` (before `SCREEN_HELP`):
```js
if (window.HELP_GUIDE) for (const k in HELP_GUIDE) HELP[k] = {...(HELP[k]||{s:''}), ...HELP_GUIDE[k]};
```
4. In `renderHelp(id)`, replace the `groups` line and the key ordering, and give the article the `hg` class. Also add the tour button:
```js
  const groups = window.HELP_GROUPS || ['Quick start','Screens','Cost','Sources','FAQ','Glossary'];
  const ord = window.HELP_ORDER || [];
  const keys = Object.keys(HELP)
    .filter(k=>!qv || (HELP[k].t+' '+HELP[k].s+' '+(HELP[k].l||'').replace(/<[^>]+>/g,' ')).toLowerCase().includes(qv))
    .sort((a,b)=>{ const ia=ord.indexOf(a), ib=ord.indexOf(b); return (ia<0?1e3:ia)-(ib<0?1e3:ib); });
  …
  $('hnav').innerHTML = `<button class="btn sm pri" style="margin:0 16px 8px" onclick="startTour()">▶ Start tour</button>` + groups.map(…).join('');
  …
  $('hart').innerHTML = `<article class="hg">…</article>`;  $('hart').scrollTop = 0;
```
(The "Start here" entry already has its own "▶ Start the live tour" button inside `l`. FAQ `faq-tour` has one too.)

5. Optional: change `start:{g:'Quick start', …}` to `g:'Start here'`. The merge already does this.
6. Optional, for a short popover text on the walkthrough: `start.s` becomes "Ten steps, in order: the morning queue first, cost and help last." (The guide sets it, because `start` is overridden.)

The guide's images use the relative path `help-shots/<id>.png`. That works from `E-tool/index.html`.

## Selectors used

**Shots (shoot.js):** `#status`, `#status .pchips`, `#kgrid`, `#kgrid a`[3], `#mx tr.today`[0], `.ov-main .legend`, `#hl`, `#trend svg`, `.rail`, `[data-badge="recalls"]`, `#bar-title`, `#age-chip`, `#sched-chip`, `.kpis .q`, `#pop`, `#pop a`, `#qbar-recalls .qstat`[0/1], `#qbar-recalls .seg`, `#r-list .grp`[0], `#r-list .row.sel`, `#r-list .row.unread`, `#r-list .row.sel .rt`, `#r-detail .dhead`, `#r-detail .dhead .case`, `#r-detail dl.facts`, `#r-detail a[target]`, `#r-detail .box`, `#r-detail .decide`, `#r-detail [data-dec][aria-pressed="true"]`, `#r-detail .steps`, `#toast`, `#s-list .grp`[0/1], `#s-list .row.sel`, `#s-detail .dhead .st`, `#s-detail .figs`, `#s-detail .figs > div`[2], `#s-detail .sec` /Over time/ /Label check/ /Read with care/, `#s-detail .sec .cks > div` /One company/, `#s-detail .decide`, `#since`, `#s-changes .cols > .card`[1], `#tl`, `#dq`, `#dchips`, `#addbtn`, `#dans .card > .hd`, `#dans .cols > div`[0/1], `#modal .acost`, `#an`, `#ac`, `#modal .fchips`, `#modal details`, `#aok`, `#tl-top`, `#tl-chart`, `#tl-week`, `#tl-spikes`, `#tl-drugs`, `#rep-r`, `#rep-s`, `#minutes`, `#s-report .btn`, `#ctiles > div`[0–4], `#ai-tiles`, `#s-cost .seg`[0/1], `#loads tr`[0], `#loads tr .costcell`[0], `#loads .mapbtn`[0], `#savings`, `#rate`, `#pipes`, `#drawer .dh h2`, `#drawer .dfacts`, `#drawer .scale`, `#drawer .map`, `#drawer .map svg g` /Labels: AI reader/, `#drawer .card table`, `#dx`, `#src-over`, `#src`, `#src tr`[0], `#s-sources .card`[1], `#s-sources .card .ex`, `#hq`, `#hnav`, `#hart article`.

**Tour (tour.js):** `#status`, `[data-nav="recalls"]`, `#qbar-recalls`, `#r-detail dl.facts`, `#r-detail .decide`, `#s-list .grp`, `#s-detail .figs`, `#s-detail .sec` /Read with care/, `#dans .card`, `#ctiles`, `#loads .mapbtn`, `#drawer .map`, `#hart`. The tour calls the global `closeDrawer()` / `closeModal()` when it leaves the load drawer.

## Checked

- Rendered help-preview.html for `start`, `overview`, `recalls`, `signals`, `cost-sum` and `cost-map`, and fixed crowded callouts. Crowded figures are now split into 2–3 crops with continuous numbering.
- Ran the tour on the live index.html: steps 1, 2, 5, 8, 12 and 13 highlight the right element, and the card arrow points at it.
- Every `#help/<key>` link in the guide resolves to an entry.
- Not checked: the merge into the real `renderHelp()`, because index.html was not edited. Dark mode is not checked either, because index.html has no dark theme.
