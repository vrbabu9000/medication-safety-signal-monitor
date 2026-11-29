/* Design E · live guided tour (coach marks) of the 5-minute demo path.
   window.startTour(i?) starts at step i (default 0). window.TOUR_STEPS holds the steps.
   Each step: hash to open, a target (CSS selector, optional text match, or a function returning an
   element), a title and 1–2 lines. Keys: → / Enter next, ← back, Esc end. Respects reduced motion.
   Self-contained: styles are injected; needs no changes in index.html beyond loading this file. */
(function () {
  'use strict';
  const byText = (sel, re) => () => [...document.querySelectorAll(sel)].find(e => re.test(e.textContent));
  const topL = () => { try { const L = (typeof loadsTo === 'function' ? loadsTo(TODAY) : window.LOADS); return L.slice().sort((a, b) => b.cs - a.cs)[0] || null; } catch (e) { return null; } };
  const topLoad = () => { const l = topL(); return l ? l.id : ''; };
  // fix round 5 (Q5-19): step text is generated from the data at show time
  const g = f => () => { try { return f(); } catch (e) { return ''; } };
  const cost = cs => (typeof unitUsd === 'function' && unitUsd()) ? usdOf(cs) : fmt(cs) + ' compute-s';
  const naion = () => S.find(s => s.key === NAION);

  const STEPS = [
    { hash: '#overview', el: '#status', t: 'Start with the status block', b: g(() => { const n = R.filter(r => r.cls === 1).length; return `Red means a Class I recall (the most serious kind) is open for a formulary product. Today: ${n}${n ? ', each due today' : ''}.`; }) },
    { hash: '#overview', el: '[data-nav="recalls"]', t: 'Red badges = unread urgent items', b: g(() => { const n = unread('recalls').length; return `Recalls shows ${n}: Class I recalls nobody has opened yet. Overview adds up all badges.`; }) },
    { hash: '#recalls', el: '#qbar-recalls', t: 'The recalls queue', b: 'Unread, reviewed today and decided. The list below is grouped by class, most serious first.' },
    { hash: '#recalls/D-0788-2026', el: '#r-detail dl.facts', t: 'Open D-0788-2026: the FDA record', b: 'Morphine syringes that may hold Dilaudid. The FDA’s own words, with a Source ↗ link.' },
    { hash: '#recalls/D-0788-2026', el: '#r-detail .decide', t: 'Record a decision', b: 'After the shelf check: Affects stock, No match or Can’t tell yet. It counts as reviewed today.' },
    { hash: '#signals', el: '#s-list .grp', t: 'Side effects not on the label', b: 'Items with an FDA action come first. The rest wait for the quarterly review.' },
    { hash: '#signals/semaglutide-optic-ischaemic-neuropathy', el: '#s-detail .figs', t: 'NAION on semaglutide', b: g(() => { const s = naion(); return `Reported at least ${s.x}× more than expected, ${fmt(s.n)} reports. On 9 Nov the FDA required a GLP-1 label change; the label is not updated yet.`; }) },
    { hash: '#signals/semaglutide-optic-ischaemic-neuropathy', el: byText('#s-detail .sec', /Read with care/), t: 'Read with care', b: g(() => { const w = cautionWhy(naion()); return `${w.length} of 6 checks fire${w.length ? ': ' + esc(w.join(' · ')) : ''}. A flag, not a verdict: it tells you how much weight the number can bear.`; }) },
    { hash: '#drug/morphine', el: '#dans .card', t: 'One drug, one page', b: 'Morphine: its 4 recalls and 3 side effects not on the label. Rows open the full item.' },
    { hash: '#cost', el: '#ctiles', t: 'What the data costs', b: g(() => { const L = loadsTo(TODAY); return `Computer time: ≈ ${cost(L.reduce((a, l) => a + l.cs, 0))} since 4 Nov over ${L.length} loads, pipelines only.`; }) },
    { hash: '#cost', el: '#loads .mapbtn', t: 'Open a load’s pipeline map', b: g(() => { const l = topL(); return `The top row is the costliest load (${dmy(l.day)} ${esc(l.start.slice(11))}, ≈ ${cost(l.cs)}). The map icon opens it.`; }) },
    { hash: () => '#cost/load/' + topLoad(), el: '#drawer .map', t: 'The pipeline map', b: g(() => { const l = topL(), c = l.pipes.slice().sort((a, b) => b.cs - a.cs)[0]; return `Coloured = ran in this load; darker = cost more. Costliest step here: ${esc(c.name)} (${l.n} pipeline${l.n === 1 ? '' : 's'} ran).`; }) },
    { hash: '#help/start', el: '#hart', t: 'Help is always one click away', b: 'Every ? opens a short note with Learn more →. This guide has the full walkthrough with screenshots.' },
  ];

  const CSS = `
  .tour-block{position:fixed;inset:0;z-index:900;background:transparent}
  .tour-hole{position:fixed;z-index:901;border-radius:8px;box-shadow:0 0 0 9999px rgba(12,29,46,.62),0 0 0 3px #53B1FD inset;pointer-events:none;transition:left .22s ease,top .22s ease,width .22s ease,height .22s ease}
  .tour-card{position:fixed;z-index:902;width:340px;max-width:calc(100vw - 32px);background:#fff;color:#101828;border-radius:10px;box-shadow:0 20px 48px rgba(16,24,40,.35);padding:14px 16px 12px;font:14px/20px Inter,system-ui,sans-serif;transition:left .22s ease,top .22s ease}
  .tour-card .tour-n{font-size:12px;line-height:16px;font-weight:600;color:#1849A9;margin-bottom:2px}
  .tour-card h2{margin:0 0 4px;font-size:16px;line-height:22px;font-weight:600}
  .tour-card p{margin:0;font-size:13.5px;line-height:20px;color:#475467}
  .tour-card .tour-f{display:flex;align-items:center;gap:8px;margin-top:12px}
  .tour-card .tour-dots{display:flex;gap:4px;margin-right:auto}
  .tour-card .tour-dots i{width:6px;height:6px;border-radius:50%;background:#D0D5DD}
  .tour-card .tour-dots i.on{background:#1849A9}
  .tour-card button{height:30px;padding:0 12px;border-radius:6px;border:1px solid #D0D5DD;background:#fff;font:500 13px Inter,system-ui,sans-serif;color:#101828;cursor:pointer}
  .tour-card button:hover{border-color:#84ADFF;background:#EFF4FF;color:#1849A9}
  .tour-card button.pri{background:#1849A9;border-color:#1849A9;color:#fff}
  .tour-card button.pri:hover{background:#1D4ED8}
  .tour-card button:disabled{opacity:.45;cursor:default}
  .tour-card button:focus-visible{outline:2px solid #1570EF;outline-offset:2px}
  .tour-card .tour-x{position:absolute;top:8px;right:8px;width:28px;height:28px;padding:0;border:0;font-size:18px;line-height:28px;color:#667085}
  .tour-arrow{position:absolute;width:14px;height:14px;background:#fff;transform:rotate(45deg)}
  @media (prefers-reduced-motion:reduce){.tour-hole,.tour-card{transition:none}}`;

  let i = 0, nodes = null, cur = null, token = 0, busy = false;
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function mount() {
    if (nodes) return;
    if (!document.getElementById('tour-css')) { const st = document.createElement('style'); st.id = 'tour-css'; st.textContent = CSS; document.head.appendChild(st); }
    const block = document.createElement('div'); block.className = 'tour-block';
    const hole = document.createElement('div'); hole.className = 'tour-hole';
    const card = document.createElement('div'); card.className = 'tour-card'; card.setAttribute('role', 'dialog'); card.setAttribute('aria-modal', 'true'); card.setAttribute('aria-live', 'polite');
    document.body.append(block, hole, card);
    nodes = { block, hole, card };
    block.addEventListener('click', e => e.stopPropagation());
    document.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', place); document.addEventListener('scroll', place, true);
  }
  function end() {
    if (!nodes) return;
    Object.values(nodes).forEach(n => n.remove()); nodes = null; cur = null; token++; busy = false;
    document.removeEventListener('keydown', onKey, true);
    window.removeEventListener('resize', place); document.removeEventListener('scroll', place, true);
  }
  function onKey(e) {
    if (!nodes) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); end(); }
    else if (e.key === 'ArrowRight' || (e.key === 'Enter' && !e.target.closest('.tour-card button'))) { e.preventDefault(); e.stopPropagation(); next(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); back(); }
  }
  const next = () => { if (busy) return; return i < STEPS.length - 1 ? show(i + 1) : end(); };
  const back = () => { if (busy) return; return i > 0 && show(i - 1); };

  function find(s) { return typeof s.el === 'function' ? s.el() : document.querySelector(s.el); }
  function waitFor(s, my) {
    return new Promise(res => { const t0 = performance.now();
      const tick = () => { if (my !== token) return res(null); const el = find(s); const r = el && el.getBoundingClientRect();
        if (r && r.width > 0 && r.height > 0) return res(el); if (performance.now() - t0 > 2500) return res(null); requestAnimationFrame(tick); };
      tick(); });
  }
  async function show(n) {
    mount(); i = n; const my = ++token; const s = STEPS[n];
    const hash = typeof s.hash === 'function' ? s.hash() : s.hash;
    // leaving a drawer/modal step: close them so the next screen is visible
    if (!hash.startsWith('#cost/load/') && typeof window.closeDrawer === 'function') { const d = document.getElementById('drawer'); if (d && !d.hidden) window.closeDrawer(); }
    if (typeof window.closeModal === 'function') { const m = document.getElementById('modal'); if (m && !m.hidden) window.closeModal(); }
    // Q5-07: steps on Recalls and Side effects need the Queue view (the view choice is remembered)
    let forced = false;
    if (hash.startsWith('#recalls') && window.AN && window.AN.setView) { window.AN.setView('recalls', 'queue'); forced = true; }
    if (hash.startsWith('#signals') && typeof window.setSigView === 'function') { window.setSigView('queue'); forced = true; }
    if (location.hash !== hash) location.hash = hash; else if (forced && typeof window.route === 'function') window.route();
    const c = nodes.card, txt = typeof s.b === 'function' ? s.b() : s.b;
    // show the new step at once, Next locked until the target is found (no skipping ahead while waiting)
    c.innerHTML = `<button class="tour-x" aria-label="End tour">×</button><div class="tour-n">Step ${n + 1} of ${STEPS.length}</div><h2 id="tour-t">${s.t}</h2><p>${txt}</p><div class="tour-f"><span class="tour-dots"></span><button data-t="next" class="pri" disabled>Next</button></div>`;
    c.querySelector('.tour-x').onclick = end;
    busy = true; const el = await waitFor(s, my); busy = false; if (my !== token) return;
    cur = el;
    if (el) el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduce() ? 'auto' : 'smooth' });
    c.innerHTML = `<button class="tour-x" aria-label="End tour">×</button><div class="tour-n">Step ${n + 1} of ${STEPS.length}</div><h2 id="tour-t">${s.t}</h2><p>${el ? txt : txt + ' (This part is not on screen right now.)'}</p>
      <div class="tour-f"><span class="tour-dots" aria-hidden="true">${STEPS.map((_, k) => `<i class="${k === n ? 'on' : ''}"></i>`).join('')}</span>
      <button data-t="back" ${n === 0 ? 'disabled' : ''}>Back</button><button class="pri" data-t="next">${n === STEPS.length - 1 ? 'Finish' : 'Next'}</button></div><i class="tour-arrow" aria-hidden="true"></i>`;
    c.setAttribute('aria-labelledby', 'tour-t');
    c.querySelector('.tour-x').onclick = end;
    c.querySelector('[data-t="back"]').onclick = back;
    c.querySelector('[data-t="next"]').onclick = next;
    place(); setTimeout(place, reduce() ? 0 : 350);
    c.querySelector('[data-t="next"]').focus({ preventScroll: true });
  }
  function place() {
    if (!nodes) return;
    const { hole, card } = nodes, arrow = card.querySelector('.tour-arrow');
    const W = innerWidth, Hh = innerHeight, cw = card.offsetWidth, ch = card.offsetHeight, gap = 16, pad = 6;
    if (!cur || !cur.isConnected) { hole.style.cssText = 'left:50%;top:40%;width:0;height:0'; card.style.left = (W - cw) / 2 + 'px'; card.style.top = (Hh - ch) / 2 + 'px'; if (arrow) arrow.style.display = 'none'; return; }
    const r = cur.getBoundingClientRect();
    const x = Math.max(4, r.left - pad), y = Math.max(4, r.top - pad), w = Math.min(W - 8, r.right + pad) - x, h = Math.min(Hh - 8, r.bottom + pad) - y;
    Object.assign(hole.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
    const space = { bottom: Hh - (y + h), top: y, right: W - (x + w), left: x };
    const side = space.bottom >= ch + gap + 8 ? 'bottom' : space.right >= cw + gap + 8 ? 'right' : space.top >= ch + gap + 8 ? 'top' : space.left >= cw + gap + 8 ? 'left' : 'inside';
    let L, T;
    if (side === 'bottom' || side === 'top') { L = Math.min(Math.max(12, x + w / 2 - cw / 2), W - cw - 12); T = side === 'bottom' ? y + h + gap : y - ch - gap; }
    else if (side === 'right' || side === 'left') { T = Math.min(Math.max(12, y + h / 2 - ch / 2), Hh - ch - 12); L = side === 'right' ? x + w + gap : x - cw - gap; }
    else { L = W - cw - 24; T = Hh - ch - 24; }
    card.style.left = L + 'px'; card.style.top = T + 'px';
    if (!arrow) return;
    arrow.style.display = side === 'inside' ? 'none' : 'block';
    arrow.style.left = arrow.style.top = arrow.style.right = arrow.style.bottom = '';
    if (side === 'bottom') { arrow.style.top = '-7px'; arrow.style.left = Math.min(Math.max(14, x + w / 2 - L - 7), cw - 28) + 'px'; }
    if (side === 'top') { arrow.style.bottom = '-7px'; arrow.style.left = Math.min(Math.max(14, x + w / 2 - L - 7), cw - 28) + 'px'; }
    if (side === 'right') { arrow.style.left = '-7px'; arrow.style.top = Math.min(Math.max(14, y + h / 2 - T - 7), ch - 28) + 'px'; }
    if (side === 'left') { arrow.style.right = '-7px'; arrow.style.top = Math.min(Math.max(14, y + h / 2 - T - 7), ch - 28) + 'px'; }
  }

  window.TOUR_STEPS = STEPS;
  window.startTour = (n = 0) => show(Math.max(0, Math.min(n, STEPS.length - 1)));
  window.endTour = end;
})();
