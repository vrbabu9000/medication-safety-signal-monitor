#!/usr/bin/env node
/* Help-guide screenshots for design E.
   Captures the real screens at 1440x900 (fresh localStorage per shot), measures each callout target
   from the live DOM, and writes:
     E-tool/help-shots/<id>.png   screenshot (device scale 2)
     E-tool/help-shots/shots.json callout boxes in CSS px (1440x900 frame)
     E-tool/help-shots/shots.js   same data as window.HELP_SHOTS (works from file://)
   No npm packages: drives a Playwright-cached Chromium headless shell over the DevTools protocol
   (Node >= 22 for the global WebSocket and fetch).

   Usage:  node tools/help_shots/shoot.js [--url http://127.0.0.1:8765/index.html] [--only overview,cost]
           node tools/help_shots/shoot.js --page help-preview.html --out <dir>   (review shots of any page, no callouts)
   If --url is not reachable, a python http.server is started on 8766 for E-tool/ and stopped at the end. */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '../..');
const ETOOL = path.join(ROOT, 'docs/02-design-thinking/site-designs-v2/E-tool');
const OUT = path.join(ETOOL, 'help-shots');
const W = 1440, H = 900, DPR = 2;

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
let BASE = arg('url', 'http://127.0.0.1:8765/index.html');
const ONLY = arg('only', '') ? arg('only').split(',') : null;
const REVIEW_PAGE = arg('page', null);
const REVIEW_OUT = arg('out', null);

function findChrome() {
  const c = path.join(os.homedir(), 'Library/Caches/ms-playwright');
  const cands = [];
  if (fs.existsSync(c)) for (const d of fs.readdirSync(c).sort().reverse()) {
    if (d.startsWith('chromium_headless_shell')) cands.push(path.join(c, d, 'chrome-mac/headless_shell'), path.join(c, d, 'chrome-linux/headless_shell'), path.join(c, d, 'chrome-headless-shell-mac-arm64/chrome-headless-shell'), path.join(c, d, 'chrome-headless-shell-mac-x64/chrome-headless-shell'));
  }
  cands.push(process.env.CHROME || '');
  return cands.find(p => p && fs.existsSync(p));
}

/* ------------------------------------------------------------------ shot spec
   Each callout: id (stable name used by help-guide.js), sel (CSS selector), optional text (regex the
   element's text must match), idx (nth match), side (where the number sits: left/right/top/bottom),
   len (stem length in px at display size), pos (0..1 along that edge), pad (highlight padding).      */
const SHOTS = [
  { id: 'overview', hash: '#overview', title: 'Overview', callouts: [
    { id: 'status', sel: '#status', side: 'top', pos: .5, len: 16 },
    { id: 'chips', sel: '#status .pchips', side: 'right', len: 14 },
    { id: 'kpis', sel: '#kgrid', side: 'top', pos: .3, len: 18 },
    { id: 'kpi-age', sel: '#kgrid a', idx: 3, side: 'bottom', len: 22 },
    { id: 'grid', sel: '#mx tr.today', idx: 0, side: 'left', pos: .5, len: 18 },
    { id: 'legend', sel: '.ov-main .legend', side: 'top', len: 22 },
    { id: 'highlights', sel: '#hl', side: 'top', pos: .55, len: 16 },
    { id: 'trend', sel: '#trend svg', side: 'left', len: 24 },
  ]},
  { id: 'chrome', hash: '#overview', title: 'Rail, top bar and the ? button',
    after: `document.querySelector('.kpis .q').click()`, callouts: [
    { id: 'rail', sel: '.rail', side: 'right', pos: .62, len: 30, pad: 0 },
    { id: 'badge', sel: '[data-badge="recalls"]', side: 'right', len: 24, pad: 3 },
    { id: 'title', sel: '#bar-title', side: 'bottom', len: 22 },
    { id: 'age', sel: '#age-chip', side: 'bottom', len: 22 },
    { id: 'sched', sel: '#sched-chip', side: 'bottom', pos: .5, len: 46 },
    { id: 'q', sel: '.kpis .q', side: 'top', len: 26, pad: 3 },
    { id: 'pop', sel: '#pop', side: 'right', len: 26 },
    { id: 'learn', sel: '#pop a', side: 'bottom', len: 24, pad: 3 },
  ]},
  { id: 'recalls', hash: '#recalls/D-0788-2026', title: 'Recalls · D-0788-2026 open', callouts: [
    { id: 'qbar', sel: '#qbar-recalls .qstat', idx: 0, side: 'bottom', len: 22 },
    { id: 'filter', sel: '#qbar-recalls .seg', side: 'bottom', len: 22 },
    { id: 'group', sel: '#r-list .grp', idx: 0, side: 'right', len: 20, pos: .85 },
    { id: 'selrow', sel: '#r-list .row.sel', side: 'right', len: 20 },
    { id: 'unread', sel: '#r-list .row.unread', side: 'right', len: 20 },
    { id: 'dhead', sel: '#r-detail .dhead', side: 'top', pos: .05, len: 16 },
    { id: 'record', sel: '#r-detail dl.facts', side: 'right', len: 24 },
    { id: 'source', sel: '#r-detail a[target]', side: 'right', len: 24, pad: 3 },
    { id: 'match', sel: '#r-detail .box', side: 'right', len: 24, pos: .3 },
    { id: 'decide', sel: '#r-detail .decide', side: 'bottom', len: 22 },
    { id: 'checklist', sel: '#r-detail .steps', side: 'bottom', len: 20 },
  ]},
  { id: 'recalls-decided', hash: '#recalls/D-0788-2026', title: 'After a decision',
    after: `[...document.querySelectorAll('#r-detail [data-dec]')].find(b=>b.textContent==='Affects stock').click()`, callouts: [
    { id: 'reviewed', sel: '#qbar-recalls .qstat', idx: 1, side: 'bottom', len: 22 },
    { id: 'rowstate', sel: '#r-list .row.sel .rt', side: 'right', len: 20 },
    { id: 'pressed', sel: '#r-detail [data-dec][aria-pressed="true"]', side: 'bottom', len: 22, pad: 3 },
    { id: 'case', sel: '#r-detail .dhead .case', side: 'bottom', len: 22 },
    { id: 'toast', sel: '#toast', side: 'top', len: 26 },
  ]},
  { id: 'signals', hash: '#signals/semaglutide-optic-ischaemic-neuropathy', title: 'Side effects · NAION open', callouts: [
    { id: 'fdagroup', sel: '#s-list .grp', idx: 0, side: 'right', pos: .85, len: 20 },
    { id: 'row', sel: '#s-list .row.sel', side: 'right', len: 20 },
    { id: 'quarterly', sel: '#s-list .grp', idx: 1, side: 'right', pos: .85, len: 20 },
    { id: 'tag', sel: '#s-detail .dhead .st', side: 'top', len: 16 },
    { id: 'figs', sel: '#s-detail .figs', side: 'right', len: 24 },
    { id: 'overtime', sel: '#s-detail .sec', text: 'Over time', side: 'left', len: 22, pos: .3 },
    { id: 'labelcheck', sel: '#s-detail .sec', text: 'Label check', side: 'right', len: 24 },
    { id: 'care', sel: '#s-detail .sec', text: 'Read with care', side: 'right', len: 24 },
    { id: 'decide', sel: '#s-detail .decide', side: 'bottom', len: 22 },
  ]},
  { id: 'signals-care', hash: '#signals/dulaglutide-early-satiety', title: 'Side effects · a "read with care" item', callouts: [
    { id: 'row', sel: '#s-list .row.sel', side: 'right', len: 20 },
    { id: 'figs', sel: '#s-detail .figs > div', idx: 2, side: 'bottom', len: 22 },
    { id: 'care', sel: '#s-detail .sec', text: 'Read with care', side: 'right', len: 24 },
    { id: 'company', sel: '#s-detail .sec .cks > div', text: 'One company', side: 'bottom', len: 22 },
  ]},
  { id: 'changes', hash: '#changes', title: 'Changes', callouts: [
    { id: 'since', sel: '#s-changes .cols > .card', idx: 0, side: 'bottom', len: 22, pos: .3 },
    { id: 'reopen', sel: '#s-changes .cols > .card', idx: 1, side: 'bottom', len: 22, pos: .3 },
    { id: 'timeline', sel: '#chg ul.tl', side: 'top', len: 22, pos: .3 },
  ]},
  { id: 'drug', hash: '#drug/morphine', title: 'Drugs · Morphine', callouts: [
    { id: 'search', sel: '#dq', side: 'right', len: 26 },
    { id: 'chips', sel: '#dchips', side: 'bottom', len: 20, pos: .25 },
    { id: 'add', sel: '#addbtn', side: 'bottom', len: 24, pad: 3 },
    { id: 'head', sel: '#dans .card > .hd', side: 'top', pos: .7, len: 18 },
    { id: 'recalls', sel: '#dans .cols > div', idx: 0, side: 'bottom', len: 22 },
    { id: 'effects', sel: '#dans .cols > div', idx: 1, side: 'bottom', len: 22 },
  ]},
  { id: 'add-drug', hash: '#drug/add', title: 'Add drug', callouts: [
    { id: 'estimate', sel: '#modal .acost', side: 'left', len: 26 },
    { id: 'name', sel: '#an', side: 'left', len: 26 },
    { id: 'class', sel: '#ac', side: 'left', len: 26 },
    { id: 'onlist', sel: '#modal .fchips', side: 'left', len: 26 },
    { id: 'plan', sel: '#modal details', side: 'left', len: 26 },
    { id: 'buttons', sel: '#aok', side: 'right', len: 26, pad: 3 },
  ]},
  { id: 'timeline', hash: '#timeline', title: 'Timeline', callouts: [
    { id: 'asof', sel: '#tl-top', side: 'bottom', pos: .1, len: 18 },
    { id: 'chart', sel: '#tl-chart', side: 'left', len: 22, pos: .3 },
    { id: 'week', sel: '#tl-week', side: 'left', len: 22, pos: .2 },
    { id: 'spikes', sel: '#tl-spikes', side: 'left', len: 22, pos: .2 },
    { id: 'drugs', sel: '#tl-drugs', side: 'left', len: 22, pos: .2 },
  ]},
  { id: 'report', hash: '#report', title: 'Monthly report', callouts: [
    { id: 'recalls', sel: '#rep-r', side: 'bottom', len: 20, pos: .3 },
    { id: 'effects', sel: '#rep-s', side: 'bottom', len: 20, pos: .3 },
    { id: 'minutes', sel: '#minutes', side: 'bottom', len: 22, pos: .3 },
    { id: 'print', sel: '#s-report .btn', side: 'left', len: 26, pad: 3 },
  ]},
  { id: 'cost', hash: '#cost', title: 'Cost', callouts: [
    { id: 'unit', sel: '.ratebar .rb', side: 'left', len: 26, pos: .3 },
    { id: 'last', sel: '#ctiles > div', idx: 0, side: 'top', len: 16, pos: .82 },
    { id: 'total', sel: '#ctiles > div', idx: 1, side: 'top', len: 16, pos: .82 },
    { id: 'top', sel: '#ctiles > div', idx: 2, side: 'top', len: 16, pos: .82 },
    { id: 'topinc', sel: '#ctiles > div', idx: 3, side: 'top', len: 16, pos: .82 },
    { id: 'nothing', sel: '#ctiles > div', idx: 4, side: 'top', len: 16, pos: .82 },
    { id: 'all', sel: '#call', side: 'left', len: 26, pos: .3 },
    { id: 'sort', sel: '#s-cost .seg', idx: 0, side: 'top', len: 20 },
    { id: 'filter', sel: '#s-cost .seg', idx: 1, side: 'top', len: 20 },
    { id: 'toprow', sel: '#loads tr', idx: 0, side: 'left', len: 26, pad: 0 },
    { id: 'meter', sel: '#loads tr .costcell', idx: 0, side: 'bottom', len: 30, pad: 2 },
    { id: 'map', sel: '#loads .mapbtn', idx: 0, side: 'right', len: 22, pad: 3 },
    { id: 'ai', sel: '#ai-tiles', side: 'left', len: 26, pos: .3 },
    { id: 'savings', sel: '#savings', side: 'left', len: 26, pos: .3 },
    { id: 'rate', sel: '#rate', side: 'bottom', len: 20, pad: 3 },
    { id: 'pipes', sel: '#pipes', side: 'left', len: 26, pos: .2 },
  ]},
  // D070: the All project compute card pushed the loads table below the fold, so it gets its own scrolled shot
  { id: 'cost-loads', hash: '#cost', title: 'Cost · loads and pipelines', after: "document.getElementById('loads').closest('.ccols').scrollIntoView({block:'start'})", callouts: [
    { id: 'sort', sel: '#s-cost .seg', idx: 0, side: 'top', len: 20 },
    { id: 'filter', sel: '#s-cost .seg', idx: 1, side: 'top', len: 20 },
    { id: 'toprow', sel: '#loads tr', idx: 0, side: 'left', len: 26, pad: 0 },
    { id: 'meter', sel: '#loads tr .costcell', idx: 0, side: 'bottom', len: 30, pad: 2 },
    { id: 'map', sel: '#loads .mapbtn', idx: 0, side: 'right', len: 22, pad: 3 },
    { id: 'savings', sel: '#savings', side: 'left', len: 26, pos: .3 },
    { id: 'pipes', sel: '#pipes', side: 'left', len: 26, pos: .2 },
  ]},
  { id: 'cost-load', hash: '#cost/load/@TOP', title: 'Load drawer · costliest load', callouts: [
    { id: 'head', sel: '#drawer .dh h2', side: 'bottom', len: 22 },
    { id: 'facts', sel: '#drawer .dfacts', side: 'left', len: 26 },
    { id: 'scale', sel: '#drawer .scale', side: 'left', len: 22 },
    { id: 'map', sel: '#drawer .map', side: 'left', len: 26, pos: .3 },
    { id: 'node', sel: '#drawer .map svg g', text: 'Labels: AI reader', side: 'bottom', len: 30, pad: 2 },
    { id: 'table', sel: '#drawer .card table', side: 'left', len: 26 },
    { id: 'close', sel: '#dx', side: 'bottom', len: 22, pad: 3 },
  ]},
  { id: 'sources', hash: '#sources', title: 'Sources', callouts: [
    { id: 'pull', sel: '#src .pullbtn', idx: 0, side: 'left', len: 22, pad: 2 },
    { id: 'overdue', sel: '#src-over', side: 'bottom', len: 20 },
    { id: 'table', sel: '#src', side: 'left', len: 22, pos: .3, pad: 0 },
    { id: 'late', sel: '#src tr', idx: 0, side: 'bottom', len: 20, pad: 0 },
    { id: 'history', sel: '#s-sources .card', idx: 1, side: 'left', len: 22, pos: .3 },
    { id: 'example', sel: '#s-sources .card .ex', side: 'bottom', len: 22, pad: 3 },
  ]},
  { id: 'help', hash: '#help/start', title: 'Help', callouts: [
    { id: 'search', sel: '#hq', side: 'right', len: 26 },
    { id: 'nav', sel: '#hnav', side: 'right', len: 26, pos: .35 },
    { id: 'article', sel: '#hart article', side: 'top', len: 18, pos: .3 },
  ]},
];

/* ------------------------------------------------------------------ tiny CDP client */
async function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
async function reachable(u) { try { const r = await fetch(u, { method: 'HEAD' }); return r.ok; } catch (e) { return false; } }

async function launch() {
  const bin = findChrome();
  if (!bin) throw new Error('No Chromium found. Set CHROME=/path/to/chrome or install Playwright browsers.');
  const port = 9300 + Math.floor(Math.random() * 500);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'helpshots-'));
  const proc = spawn(bin, ['--headless', '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--force-color-profile=srgb',
    '--remote-debugging-port=' + port, '--user-data-dir=' + dir, 'about:blank'], { stdio: 'ignore' });
  let pages;
  for (let i = 0; i < 50; i++) { await sleep(150); try { pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); if (pages.find(p => p.type === 'page')) break; } catch (e) { } }
  const pg = pages && pages.find(p => p.type === 'page'); if (!pg) throw new Error('Chromium did not start');
  const ws = new WebSocket(pg.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const wait = new Map(), handlers = [];
  ws.onmessage = ev => { const m = JSON.parse(ev.data); if (m.id && wait.has(m.id)) { const w = wait.get(m.id); wait.delete(m.id); m.error ? w.rej(new Error(m.error.message)) : w.res(m.result); } else if (m.method) handlers.forEach(h => h(m)); };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; wait.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  const once = method => new Promise(res => { const h = m => { if (m.method === method) { handlers.splice(handlers.indexOf(h), 1); res(m.params); } }; handlers.push(h); });
  const evaluate = async expr => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception ? r.exceptionDetails.exception.description : r.exceptionDetails.text); return r.result.value; };
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: DPR, mobile: false });
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }, { name: 'prefers-color-scheme', value: 'light' }] });
  const goto = async url => { const l = once('Page.loadEventFired'); await send('Page.navigate', { url }); await Promise.race([l, sleep(8000)]); };
  return { send, evaluate, goto, close: () => { try { ws.close(); } catch (e) { } proc.kill('SIGKILL'); setTimeout(() => { try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { } }, 400); } };
}

const SETTLE = `new Promise(r=>{ (document.fonts?document.fonts.ready:Promise.resolve()).then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(r,250)))) })`;

function measureJs(callouts) {
  return `(()=>{ const out=[]; const C=${JSON.stringify(callouts)};
    for(const c of C){ let els=[...document.querySelectorAll(c.sel)].filter(e=>{const r=e.getBoundingClientRect(); return r.width>0&&r.height>0;});
      if(c.text){ const re=new RegExp(c.text); els=els.filter(e=>re.test(e.textContent)); }
      const el=els[c.idx||0];
      if(!el){ out.push({...c, missing:true}); continue; }
      const r=el.getBoundingClientRect();
      const x=Math.max(0,r.left), y=Math.max(0,r.top), x2=Math.min(innerWidth,r.right), y2=Math.min(innerHeight,r.bottom);
      out.push({...c, box:{x:+x.toFixed(1), y:+y.toFixed(1), w:+(x2-x).toFixed(1), h:+(y2-y).toFixed(1)}, clipped:(x!==r.left||y!==r.top||x2!==r.right||y2!==r.bottom)||undefined,
        text:(el.innerText||el.textContent||'').replace(/\\s+/g,' ').trim().slice(0,160)}); }
    return out; })()`;
}

async function main() {
  let server = null;
  if (!(await reachable(BASE))) {
    const port = 8766;
    server = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1', '--directory', ETOOL], { stdio: 'ignore' });
    BASE = `http://127.0.0.1:${port}/index.html`;
    for (let i = 0; i < 40 && !(await reachable(BASE)); i++) await sleep(150);
    console.log('started local server', BASE);
  }
  const b = await launch();
  try {
    if (REVIEW_PAGE) {             // review mode: plain screenshots of a page's hashes
      const out = REVIEW_OUT || path.join(os.tmpdir(), 'help-review'); fs.mkdirSync(out, { recursive: true });
      const hashes = (arg('hashes', '') || '').split(',').filter(Boolean);
      const full = process.argv.includes('--full');
      for (const h of (hashes.length ? hashes : [''])) {
        await b.goto('about:blank'); await b.goto(new URL(REVIEW_PAGE, BASE).href + (h ? '#' + h : '')); await b.evaluate(SETTLE);
        let clip;
        if (full) { const hh = await b.evaluate(`Math.max(document.documentElement.scrollHeight, ...[...document.querySelectorAll('*')].map(e=>e.scrollHeight>e.clientHeight+4 && getComputedStyle(e).overflowY!=='visible' ? e.scrollHeight : 0))`); await b.send('Emulation.setDeviceMetricsOverride', { width: W, height: Math.min(hh + 40, 16000), deviceScaleFactor: 1, mobile: false }); await b.evaluate(SETTLE); }
        if (arg('eval', null)) { await b.evaluate(`(async()=>{ ${arg('eval')} })()`); await b.evaluate(SETTLE); }
        if (process.argv.includes('--text')) { console.log('#### ' + h + '\n' + await b.evaluate(`[...document.querySelectorAll('.screen.on, #drawer:not([hidden]), #modal:not([hidden])')].map(e=>e.innerText).join('\\n----\\n')`)); continue; }
        const clipArg = arg('clip', null); const cp = clipArg ? clipArg.split(',').map(Number) : null;
        const shot = await b.send('Page.captureScreenshot', cp ? { format: 'png', clip: { x: cp[0], y: cp[1], width: cp[2], height: cp[3], scale: 1 } } : { format: 'png', captureBeyondViewport: false });
        const f = path.join(out, (h || 'page').replace(/[^a-z0-9-]+/gi, '_') + '.png'); fs.writeFileSync(f, Buffer.from(shot.data, 'base64')); console.log('wrote', f);
        if (full) await b.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: DPR, mobile: false });
      }
      return;
    }
    fs.mkdirSync(OUT, { recursive: true });
    const jsonPath = path.join(OUT, 'shots.json');
    const all = fs.existsSync(jsonPath) && ONLY ? JSON.parse(fs.readFileSync(jsonPath, 'utf8')).shots : {};
    // find the costliest load id from the data the page itself uses
    await b.goto(BASE); await b.evaluate(SETTLE);
    const topId = await b.evaluate(`window.LOADS.slice().sort((a,b)=>b.cs-a.cs)[0].id`);
    for (const s of SHOTS) {
      if (ONLY && !ONLY.includes(s.id)) continue;
      const hash = s.hash.replace('@TOP', topId);
      // fresh state: clear storage on the origin, suppress the one-time toast, then load the route
      await b.goto('about:blank'); await b.goto(BASE);
      await b.evaluate(`localStorage.clear(); sessionStorage.clear(); sessionStorage.setItem('E.toast','1'); localStorage.setItem('E.asofCoach','true'); true`);
      await b.goto('about:blank'); await b.goto(BASE + hash); await b.evaluate(SETTLE);
      if (s.after) { await b.evaluate(s.after + '; true'); await b.evaluate(SETTLE); }
      const callouts = await b.evaluate(measureJs(s.callouts));
      const shot = await b.send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(OUT, s.id + '.png'), Buffer.from(shot.data, 'base64'));
      all[s.id] = { id: s.id, title: s.title, hash, w: W, h: H, src: 'help-shots/' + s.id + '.png',
        callouts: callouts.map(c => ({ id: c.id, sel: c.sel + (c.text ? ` /${c.text}/` : '') + (c.idx ? ` [${c.idx}]` : ''), side: c.side, len: c.len, pos: c.pos, pad: c.pad, box: c.box, missing: c.missing, clipped: c.clipped, text: c.text })) };
      const miss = callouts.filter(c => c.missing).map(c => c.id);
      console.log(`${s.id.padEnd(16)} ${hash.padEnd(52)} ${callouts.length - miss.length}/${callouts.length} callouts${miss.length ? '  MISSING: ' + miss.join(',') : ''}`);
    }
    const data = { made: new Date().toISOString(), frame: { w: W, h: H, dpr: DPR }, base: BASE, shots: all };
    fs.writeFileSync(jsonPath, JSON.stringify(data, null, 1));
    fs.writeFileSync(path.join(OUT, 'shots.js'), '/* generated by tools/help_shots/shoot.js — do not edit */\nwindow.HELP_SHOTS = ' + JSON.stringify(data) + ';\n');
    console.log('wrote', path.relative(ROOT, jsonPath), 'and shots.js');
  } finally { b.close(); if (server) server.kill(); }
}
main().catch(e => { console.error(e); process.exit(1); });
