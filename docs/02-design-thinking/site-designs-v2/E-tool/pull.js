/* Design E · Sources → "Pull now" (A043, practice mode).
   One button per source opens a check: which pipelines would run (the source's pull step + everything downstream
   in the lineage graph), an estimate in compute-s and $ (median of past runs per pipeline, from the ledger), then a
   practice run that shows the steps. Nothing is sent to Foundry. Real app: Orchestration Builds.create
   (scope api:orchestration-write, not granted yet) and Builds.get to follow it. Load after analytics.js. */
(function () {
  'use strict';
  if (!window.renderSources || !window.GRAPH || !window.LOADS) return;
  // same source → pull step map as the Sources screen (analytics.js keeps its own copy inside its scope)
  const RAWPIPE = { 'Drug labels': ['Labels: pull'], 'Recalls': ['Recalls: pull'], 'Drug names': ['Drug names: pull'], 'Side-effect reports': ['Side-effect reports: pull'], 'Drug products': ['Products: FDA approvals pull', 'Products: NDC pull'] };
  const pullsOf = name => [...new Set(LOADS.filter(l => l.pipes.some(p => (RAWPIPE[name] || []).includes(p.name) && p.ok)).map(l => l.day))].sort();
  const byName = {}; GRAPH.nodes.forEach(n => { byName[n.name] = n; });
  const med = a => { const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : 0; };
  const runs = {}; LOADS.forEach(l => l.pipes.forEach(p => { (runs[p.t] = runs[p.t] || []).push(p); }));
  const medCs = t => med((runs[t] || []).filter(p => p.ok).map(p => p.cs));
  const medS = t => med((runs[t] || []).filter(p => p.ok).map(p => p.s));

  // the source's pull steps + every pipeline downstream of them (lineage edges)
  function plan(src) {
    const tOf = {}; LOADS.forEach(l => l.pipes.forEach(p => { tOf[p.name] = p.t; }));
    const start = (RAWPIPE[src] || []).map(n => tOf[n]).filter(Boolean);
    const seen = new Set(start), q = start.slice();
    while (q.length) { const t = q.shift(); GRAPH.edges.forEach(([a, b]) => { if (a === t && !seen.has(b)) { seen.add(b); q.push(b); } }); }
    const nodes = [...seen].map(t => GRAPH.nodes.find(n => n.t === t)).filter(Boolean).sort((a, b) => a.col - b.col);
    const pull = nodes.filter(n => start.includes(n.t)), down = nodes.filter(n => !start.includes(n.t));
    const sum = (a, f) => a.reduce((x, n) => x + f(n.t), 0);
    return { pull, down, cs: sum(nodes, medCs), csPull: sum(pull, medCs), s: sum(nodes, medS) };
  }

  const orig = window.renderSources;
  window.renderSources = function () {
    orig();
    const past = ASOF !== TODAY;
    const th = document.querySelector('#s-sources thead tr');
    if (th && !th.querySelector('.th-pull')) th.insertAdjacentHTML('beforeend', '<th class="th-pull">Pull <span class="ex">Practice</span></th>');
    document.querySelectorAll('#src tr').forEach((tr, i) => {
      const s = SOURCES[i]; if (!s || tr.querySelector('.pullbtn')) return;
      tr.insertAdjacentHTML('beforeend', `<td>${past ? '<span class="tg t">Today only</span>' : `<button class="btn sm pullbtn" data-pull="${esc(s.name)}" aria-label="Pull ${esc(s.name)} now">↻ Pull now</button>`}</td>`);
    });
  };

  function open(src) {
    const s = SOURCES.find(x => x.name === src); if (!s) return;
    const p = plan(src), last = pullsOf(src).slice(-1)[0], skip = p.pull.some(n => n.type === 'Skips if unchanged');
    const chips = a => a.map(n => `<span>${esc(n.name)}</span>`).join('');
    $('modal').setAttribute('aria-label', 'Pull now');
    $('modal').innerHTML = `<div class="mh"><h2 class="f16 w6">Pull now · ${esc(src)}</h2>${q('pull-now', 'pull now')}<span class="ex" style="margin-left:auto">Practice · not sent</span></div>
      <div class="mb">
        <div class="acost" style="grid-template-columns:repeat(4,minmax(0,1fr))"><div><span>Last loaded</span><b>${last ? dmy(last) : '–'}</b><small>${last ? days(last, TODAY) + ' d ago' : 'never'}</small></div>
          <div><span>Pipelines</span><b>${p.pull.length + p.down.length}</b><small>${p.pull.length} pull · ${p.down.length} after</small></div>
          <div><span>Estimate · Model</span><b>≈ ${fmt(p.cs)}</b><small>compute-s · ≈ ${usdOf(p.cs)}</small></div>
          <div><span>Time</span><b>≈ ${Math.max(1, Math.round(p.s / 60))} min</b><small>job time</small></div></div>
        ${skip ? `<p class="f13">If nothing is new: ≈ ${fmt(p.csPull)} compute-s · ≈ ${usdOf(p.csPull)} (pull step only)</p>` : ''}
        <div><div class="f12 w6 mute" style="margin-bottom:6px">Pull step</div><div class="fchips">${chips(p.pull)}</div></div>
        <div><div class="f12 w6 mute" style="margin-bottom:6px">Runs after · ${p.down.length}</div><div class="fchips">${chips(p.down)}</div></div>
        <ol class="plan" id="pull-steps" hidden></ol>
      </div>
      <div class="mf"><span class="f12 mute3" style="margin-right:auto">Real app: Foundry build · needs write access</span><button class="btn" id="pull-x">Cancel</button><button class="btn pri" id="pull-go">Run practice pull</button></div>`;
    if (typeof focusOpen === 'function') focusOpen();
    $('modal').hidden = false; $('scrim').hidden = false; $('pull-go').focus();
    $('pull-x').onclick = closeModal;
    $('pull-go').onclick = () => {
      const steps = [['Queued', 'Practice · not sent'], ...p.pull.map(n => [n.name, 'Pull']), ...(p.down.length ? [[`${p.down.length} pipelines after`, 'Clean → objects → checks']] : []), ['Done', 'Practice · nothing sent']];
      const ol = $('pull-steps'); ol.hidden = false; $('pull-go').disabled = true; $('pull-x').textContent = 'Close';
      ol.innerHTML = steps.map(([a, b]) => `<li><span>${esc(a)}</span><span class="mute">${esc(b)}</span></li>`).join('');
      [...ol.children].forEach((li, i) => { li.style.opacity = .35; setTimeout(() => { li.style.opacity = 1; if (i === steps.length - 1) li.innerHTML = `<span class="st green">✓ Practice run done</span><span class="mute">0 sent to Foundry</span>`; }, 500 * (i + 1)); });
    };
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-pull]'); if (b) open(b.dataset.pull); });

  if (typeof HELP !== 'undefined') HELP['pull-now'] = { g: 'Screens', t: 'Pull now', s: 'Start a fresh pull of one source from the tool.',
    l: '<p>Shows which pipelines would run (the pull step and every pipeline after it in the data flow), an estimate in compute-seconds and dollars (median of earlier runs of each pipeline), and the time. In this prototype the run is practice only: nothing is sent to Foundry.</p><p>In the real app the button starts a Foundry build of those pipelines and shows its progress. That needs write access for the app (scope <code>api:orchestration-write</code>), which is not granted yet. A pull that finds nothing new stops early where the pipeline supports it (Drug labels).</p>' };
  route();
})();
