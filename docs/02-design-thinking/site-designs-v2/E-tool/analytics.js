/* Design E · round 3 slice 2 (A042): Recalls, Changes, Cost, Sources follow the as-of date and gain analytics.
   Reads RIV / ASOF_DATA (asof.js), LOADS (loads.js), R / S / SOURCES / helpers from index.html at call time.
   Replaces renderRecalls, renderChanges, renderCost, renderSources (function declarations in index.html).
   Rules (all from source dates; numbers are counts, not rates):
   A-R1 recall event = one firm action (event_id); reported in the month of its first recall's FDA report date
   A-R2 expected range = median to 90th percentile of complete months, Jan 2019 to the month before the as-of month
   A-R3 open on D = report <= D and (no end or end > D)   (same as T-A1)
   A-C1 label change = a label version's effective date; only the newest version per label is stored (floor)
   A-K1 cost on D = loads with day <= D (compute-s, estimate from job records)
   A-S1 source age on D = D - last pull <= D of that source's raw pipeline */
(function () {
'use strict';
const AD = window.ASOF_DATA;
const LAB = AD.labels.map(a => ({ date: a[0], drug: a[1], name: a[2], v: a[3], setid: a[4] }));
const DAYMS = 864e5;
const addDays = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n * DAYMS).toISOString().slice(0, 10);
const ym = d => d.slice(0, 7);
const monthsTo = (end, n) => { const e = new Date(end + 'T12:00:00'), out = []; for (let m = n - 1; m >= 0; m--) { const x = new Date(e.getFullYear(), e.getMonth() - m, 15); out.push(x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0')); } return out; };
const monthsFrom = (start, end) => { const out = []; let y = +start.slice(0, 4), m = +start.slice(5, 7); const ey = +end.slice(0, 4), em = +end.slice(5, 7); while (y < ey || (y === ey && m <= em)) { out.push(y + '-' + String(m).padStart(2, '0')); m++; if (m > 12) { m = 1; y++; } } return out; };
const mLab = (m, yr) => new Date(m + '-15T12:00:00').toLocaleString('en-GB', yr ? { month: 'short', year: '2-digit' } : { month: 'short' });
const pct = (a, p) => { const b = a.slice().sort((x, y) => x - y); if (!b.length) return 0; const i = (b.length - 1) * p, lo = Math.floor(i), hi = Math.ceil(i); return b[lo] + (b[hi] - b[lo]) * (i - lo); };
const median = a => pct(a, 0.5);
const dmY = d => { const x = new Date(d + 'T12:00:00'); return x.getDate() + ' ' + x.toLocaleString('en-GB', { month: 'short' }) + ' ' + x.getFullYear(); };
const V0 = () => ({ D: ASOF, past: ASOF !== TODAY });
const tgx = (k) => (ASOF !== TODAY ? `<span class="tg ${k === 'a' ? 'a' : k === 't' ? 't' : ''}">${k === 'a' ? '≈ Approx' : k === 't' ? 'Today only' : 'Exact'}</span>` : '');
// fix round 5 (R1): same storage rule as index.html (parent-held E.* keys inside the sandboxed app frame)
const store2 = { get(k, d) { try { const M = window.MSSM_STORE, v = M ? M.get('E.' + k) : localStorage.getItem('E.' + k); return v == null ? d : (JSON.parse(v) ?? d); } catch (e) { return d; } },
  set(k, v) { try { const M = window.MSSM_STORE, t = JSON.stringify(v); if (M) M.set('E.' + k, t); else localStorage.setItem('E.' + k, t); } catch (e) {} } };
const C = { blue: '#1849A9', blue2: '#84ADFF', grey: '#98A2B3', grey2: '#E4E7EC', amber: '#DC6803', band: '#EEF4FF', bandLine: '#84ADFF', teal: ['#A6DCD1', '#7ACBBB', '#2E9C88', '#0E7C6B', '#0A4D43'] };

/* ---------- shared chart: monthly bars with an expected band ---------- */
// series: [{v:[...], c:color, n:'label'}] stacked; band {lo, hi} applies to the stack total
function bandBars(months, series, band, o = {}) {
  const H = o.h || 120, gap = o.gap || 4, bw = o.bw || Math.max(8, Math.floor(1300 / months.length) - gap), W = months.length * (bw + gap);
  const tot = months.map((m, i) => series.reduce((a, s) => a + (s.v[i] || 0), 0));
  const mx = Math.max(...tot, band ? band.hi : 0, 1);
  const y = v => H - v / mx * (H - 14);
  let s = `<svg viewBox="0 -4 ${W} ${H + 30}" class="anchart" role="img" aria-label="${esc(o.label || 'Monthly counts')}">`;
  if (band) {
    s += `<rect x="0" y="${y(band.hi)}" width="${W}" height="${Math.max(1, y(band.lo) - y(band.hi))}" fill="${C.band}"/>`;
    s += `<line x1="0" x2="${W}" y1="${y(band.hi)}" y2="${y(band.hi)}" stroke="${C.bandLine}" stroke-dasharray="4 3"/>`;
    s += `<text x="4" y="${y(band.hi) - 4}" font-size="10.5" fill="#3E4784" paint-order="stroke" stroke="#fff" stroke-width="3">Expected ≤ ${+band.hi.toFixed(1)}</text>`;
  }
  months.forEach((m, i) => {
    const x = i * (bw + gap); let acc = 0;
    series.forEach(sr => { const v = sr.v[i] || 0; if (!v) return; const y0 = y(acc), y1 = y(acc + v); acc += v;
      const hot = band && o.hot && tot[i] > band.hi;
      s += `<rect x="${x}" y="${y1}" width="${bw}" height="${Math.max(1, y0 - y1)}" fill="${hot && sr.hot ? sr.hot : sr.c}"><title>${mLab(m, 1)} · ${sr.n}: ${v}</title></rect>`; });
    if (!tot[i]) s += `<rect x="${x}" y="${H - 1}" width="${bw}" height="1" fill="${C.grey2}"/>`;
    if (tot[i] && (o.labels !== false) && bw >= 14) s += `<text x="${x + bw / 2}" y="${y(tot[i]) - 3}" font-size="9.5" text-anchor="middle" fill="#475467">${tot[i]}</text>`;
    const showTick = months.length <= 14 || m.endsWith('-01') || (i === 0 && !months.slice(1, 4).some(x => x.endsWith('-01')));
    if (showTick) s += `<text x="${x + (months.length <= 14 ? bw / 2 : 0)}" y="${H + 14}" font-size="10" ${months.length <= 14 ? 'text-anchor="middle"' : ''} fill="#667085">${months.length <= 14 ? mLab(m) : m.endsWith('-01') ? m.slice(0, 4) : mLab(m, 1)}</text>`;
  });
  return s + '</svg>';
}
const legend = items => `<span class="anleg">${items.map(([c, t]) => `<span><i style="background:${c}"></i>${esc(t)}</span>`).join('')}</span>`;

/* ======================= RECALLS ======================= */
let RV = store2.get('rview', 'queue'), RUNIT = store2.get('runit', 'events');
const evFirst = (() => { const m = {}; RIV.forEach(r => { const k = r.event || r.id; if (!m[k] || r.report < m[k].report) m[k] = { report: r.report, f: 0, drugs: new Set() }; }); RIV.forEach(r => { const k = r.event || r.id; if (r.f) m[k].f = 1; m[k].drugs.add(r.drug); }); return m; })();
function recallStats(D) {
  const upto = RIV.filter(r => r.report <= D);
  const last = ym(D), first = '2019-01';
  const months = monthsFrom(first, last);
  const num = {}, numF = {}, ev = {}, evF = {};
  upto.forEach(r => { const m = ym(r.report); num[m] = (num[m] || 0) + 1; if (r.f) numF[m] = (numF[m] || 0) + 1; });
  Object.values(evFirst).forEach(e => { if (e.report > D) return; const m = ym(e.report); ev[m] = (ev[m] || 0) + 1; if (e.f) evF[m] = (evF[m] || 0) + 1; });
  const complete = months.filter(m => m >= first && m < last);
  const bandOf = obj => { const a = complete.map(m => obj[m] || 0); return { lo: median(a), hi: pct(a, 0.9), n: a.length }; };
  return { months, num, numF, ev, evF, bandNum: bandOf(num), bandEv: bandOf(ev) };
}
function pastRecallObj(r) {
  const base = RBYID[r.id];
  if (base) return base;
  return { id: r.id, cls: r.cls, drug: r.drug, short: r.name || r.id, why: r.reasonCat, firm: r.firm, product: r.product, reason: r.reason, start: r.start, report: r.report, qty: '–', status: r.end ? 'Ended ' + dmY(r.end) : 'Ongoing', matched: 1, fromHistory: true };
}
const doneOn = (id, D) => (CASE_DONE_ISO[id] && CASE_DONE_ISO[id] <= D) ? CASE_DONE[id] : null;
const decOn = (id, D) => (DECIDED[id] && DECIDED[id].day <= D) ? DECIDED[id] : null;
function rowOn(r, sel, D) {
  const past = D !== TODAY, un = !past && URGENT.recalls.includes(r.id) && !READ.has(r.id), dn = doneOn(r.id, D), dc = decOn(r.id, D);
  const state = dn ? '<span class="tx-green f12 w5">✓ Closed</span>' : dc ? `<span class="f12 w5">${esc(dc.d)}</span>` : '<span class="f12 mute3">Open</span>';
  return `<a class="row${sel ? ' sel' : ''}${un ? ' unread' : ''}" href="#recalls/${esc(r.id)}"><span class="dot${un ? '' : ' off'}" aria-label="${un ? 'Unread' : ''}"></span><span class="nm">${esc(r.short)}</span><span class="rt">${stc(r.cls)}${state}</span><span class="ds">${esc(r.why)}</span></a>`;
}
function queueList(D) { return D === TODAY ? R : recallsOn(D, true).map(pastRecallObj).map(o => ({ ...o, status: (RIV.find(x => x.id === o.id) || {}).end ? o.status : o.status })); }

window.renderRecalls = function (id) {
  const D = ASOF, past = D !== TODAY, L = queueList(D);
  const ids = L.map(r => r.id);
  if (id && !past) markRead(id);
  const cnt = c => L.filter(r => r.cls === c).length;
  const u = past ? 0 : unread('recalls').length, dec = ids.filter(x => decOn(x, D) || doneOn(x, D)).length;
  const viewSeg = `<span class="seg" role="group" aria-label="View"><button data-rview="queue" aria-pressed="${RV === 'queue'}">Queue</button><button data-rview="trends" aria-pressed="${RV === 'trends'}">Trends</button></span>`;
  const filters = `<span class="seg" role="group" aria-label="Filter">${[['all', 'All', L.length], ['1', 'Class I', cnt(1)], ['2', 'Class II', cnt(2)], ['3', 'Class III', cnt(3)]].map(([k, l, n]) => `<button data-rf="${k}" aria-pressed="${rf === k}">${l} · ${n}</button>`).join('')}</span>`;
  $('qbar-recalls').innerHTML = `<div class="hd">${q('queue', 'queue')}<h2>${RV === 'trends' ? 'Recalls' : 'Queue'}</h2></div>
    ${RV === 'trends' ? `<div class="qstat"><b>${L.length}</b><span>Open on formulary${tgx('x')}</span></div>` : `
    <div class="qstat"><b class="${u ? 'tx-red' : ''}">${past ? '–' : u}</b><span>Unread${past ? tgx('t') : ''}</span></div><span class="sep"></span>
    <div class="qstat"><b>${reviewedOn(ids, D)}</b><span>${past ? 'Reviewed that day' : 'Reviewed today'}</span></div><span class="sep"></span>
    <div class="qstat"><b>${dec} <span class="f13 mute w5">/ ${L.length}</span></b><span>Decided</span></div>
    <div class="prog" aria-hidden="true"><i style="width:${L.length ? (dec / L.length * 100).toFixed(1) : 0}%"></i></div>`}
    <div class="right">${viewSeg}${RV === 'queue' ? filters + (past ? '' : '<button class="btn sm" data-allread="recalls">Mark all read</button>') : ''}</div>`;
  const md = document.querySelector('#s-recalls .md');
  md.hidden = RV === 'trends'; $('r-trends').hidden = RV !== 'trends';
  if (RV === 'trends') { renderRecallTrends(D); return; }
  let h = '';
  [1, 2, 3].forEach(c => { if (rf !== 'all' && rf !== String(c)) return; const rs = L.filter(r => r.cls === c); if (!rs.length && past) return; h += `<div class="grp">${CLS[c].sh} ${CLS[c].n}<span class="n">${rs.length}${past ? '' : ' · ' + CLS[c].due}</span></div>` + rs.map(r => rowOn(r, r.id === id, D)).join(''); });
  $('r-list').innerHTML = h || '<div class="empty" style="padding:24px"><span class="f13">No formulary recalls open</span></div>';
  const r = L.find(x => x.id === id);
  if (!r) { const nx = (!past && unread('recalls')[0]) || (L[0] && L[0].id); $('r-detail').innerHTML = `<div class="empty"><span class="f16 w6" style="color:var(--ink)">Select a recall</span><span class="f13">${past ? L.length + ' open on ' + dmY(D) : unread('recalls').length + ' unread'}</span>${nx ? `<a class="btn pri" href="#recalls/${esc(nx)}">Open first</a>` : ''}</div>`; return; }
  const d = decOn(r.id, D), dn = doneOn(r.id, D), iv = RIV.find(x => x.id === r.id) || {};
  const daysOpen = Math.round((Date.parse(D) - Date.parse(r.report)) / DAYMS);
  $('r-detail').innerHTML = `
    ${past ? `<div class="pastnote">▲ Past view · ${dmY(D)} · decisions read-only</div>` : ''}
    <div class="dhead">${stc(r.cls)}${past ? '' : `<span class="st ${CLS[r.cls].tone === 'plain' ? 'plain' : CLS[r.cls].tone}">${CLS[r.cls].due}</span>`}<span class="case">${dn ? '✓ Closed ' + dn + ' <span class="ex">Example</span>' : d ? 'Decided: ' + esc(d.d) : 'Open'}</span></div>
    <h2 class="dtitle">${esc(r.short)}</h2>
    <p class="f13 mute">${esc(r.id)} · ${esc(r.firm)}</p>
    <div class="figs"><div><b>${daysOpen}</b><span>Days since FDA report${past ? ' then' : ''}</span></div><div><b>${iv.classified && iv.start ? Math.round((Date.parse(iv.classified) - Date.parse(iv.start)) / DAYMS) : '–'}</b><span>Days to FDA class</span></div><div><b>${esc(iv.reasonCat || '–')}</b><span>Reason group</span></div><div><b>${iv.end && iv.end <= D ? 'Ended ' + dmy(iv.end) : 'Open'}</b><span>FDA status${past ? ' then' : ''}</span></div></div>
    <div class="sec"><div class="hd">${q('fda-record', 'FDA record')}<h3>FDA record</h3><span class="aside f12"><a href="${fdaRecall(r.id)}" target="_blank" rel="noopener">Source ↗</a></span></div>
      <dl class="facts"><dt>Problem</dt><dd>${esc(r.why)}</dd><dt>Product</dt><dd>${esc(r.product)}</dd><dt>Reason</dt><dd>${esc(r.reason)}</dd><dt>Started</dt><dd>${dmY(r.start)}</dd><dt>Reported</dt><dd>${dmY(r.report)}</dd>${(window.RCODES || {})[r.id] ? (c => `${c.classified ? `<dt>Classified</dt><dd>${dmY(c.classified)}</dd>` : ''}<dt>Lots</dt><dd>${esc(c.lots || '–')}</dd><dt>NDC</dt><dd class="mono f13">${c.ndc.length ? c.ndc.map(esc).join(' · ') : '–'}</dd><dt>Quantity</dt><dd>${esc(c.qty || r.qty)}</dd>`)(window.RCODES[r.id]) : `<dt>Quantity</dt><dd>${esc(r.qty)}</dd>`}<dt>FDA status</dt><dd>${esc(r.status)}</dd></dl></div>
    <div class="sec"><div class="hd">${q('match', 'formulary match')}<h3>Formulary match</h3></div>
      <div class="box"><p class="w5">${r.matched} product · ${cap(r.drug)} · ${GLP1.includes(r.drug) ? 'GLP-1' : 'Opioid'}</p><p class="f12 mute3" style="margin:2px 0 12px">Confirm strength, form, lot</p>
      <div class="decide" role="group" aria-label="Decision">${q('decision', 'decision')}${['Affects stock', 'No match', "Can't tell yet"].map(b => `<button class="btn" data-dec="${esc(r.id)}" aria-pressed="${!!(d && d.d === b)}"${past ? ' disabled' : ''}>${b}</button>`).join('')}</div></div></div>
    <div class="sec"><div class="hd">${q('checklist', 'checklist')}<h3>Checklist</h3>${dn ? '<span class="ex">Example</span>' : ''}</div>
      <ol class="steps">${['Pulled', 'Units told', 'Replaced', 'Returned'].map(s => `<li class="${dn ? 'done' : ''}"><b>${dn ? '✓ ' : ''}${s}</b><span>${dn ? '25 Nov' : 'Not done'}</span></li>`).join('')}</ol></div>`;
};

function renderRecallTrends(D) {
  const st = recallStats(D), ev = RUNIT === 'events';
  const win = monthsTo(D, 36);
  const all = ev ? st.ev : st.num, fo = ev ? st.evF : st.numF, band = ev ? st.bandEv : st.bandNum;
  const openAll = recallsOn(D, false), openF = recallsOn(D, true);
  const d30 = addDays(D, -30);
  const new30 = Object.values(evFirst).filter(e => e.report > d30 && e.report <= D).length, new30n = RIV.filter(r => r.report > d30 && r.report <= D).length;
  const end30 = RIV.filter(r => r.end && r.end > d30 && r.end <= D && !AD.notes.closedNoEnd.includes(r.id)).length;
  const medOpen = Math.round(median(openAll.map(r => (Date.parse(D) - Date.parse(r.report)) / DAYMS)));
  const c1 = RIV.filter(r => r.cls === 1 && r.classified && r.start && r.classified <= D).map(r => (Date.parse(r.classified) - Date.parse(r.start)) / DAYMS);
  const c2 = RIV.filter(r => r.cls === 2 && r.classified && r.start && r.classified <= D).map(r => (Date.parse(r.classified) - Date.parse(r.start)) / DAYMS);
  const thisM = all[ym(D)] || 0;
  // heatmap: drugs x last 12 months (recall numbers, 13 drugs)
  const hm = monthsTo(D, 12), hv = {}; RIV.forEach(r => { if (r.report > D) return; const m = ym(r.report); if (!hm.includes(m)) return; const k = r.drug + '|' + m; hv[k] = hv[k] || { n: 0, f: 0 }; hv[k].n++; if (r.f) hv[k].f++; });
  const hmax = Math.max(1, ...Object.values(hv).map(x => x.n));
  const shade = n => !n ? '#F2F4F7' : n / hmax > .66 ? '#1849A9' : n / hmax > .33 ? '#528BFF' : '#B2CCFF';
  // reasons and firms, last 24 months
  const d24 = ym(addDays(D, -730)); const rec24 = RIV.filter(r => r.report <= D && ym(r.report) > d24);
  const rc = {}; rec24.forEach(r => { rc[r.reasonCat] = rc[r.reasonCat] || { n: 0, f: 0 }; rc[r.reasonCat].n++; if (r.f) rc[r.reasonCat].f++; });
  const rcs = Object.entries(rc).sort((a, b) => b[1].n - a[1].n), rmax = rcs.length ? rcs[0][1].n : 1;
  const fc = {}; rec24.forEach(r => { fc[r.firm] = fc[r.firm] || { n: 0, ev: new Set() }; fc[r.firm].n++; fc[r.firm].ev.add(r.event); });
  const fcs = Object.entries(fc).sort((a, b) => b[1].n - a[1].n).slice(0, 5);
  $('r-trends').innerHTML = `
  <div class="card"><div class="hd">${q('r-trends', 'recall trends')}<h2>Recalls · 13 drugs</h2><span class="aside f12 mute3">FDA report date · to ${dmY(D)}</span></div>
    <div class="ctiles an6">
      <div><span class="l">Open · formulary${tgx('x')}</span><b>${openF.length}</b><span class="s">${openF.filter(r => r.cls === 1).length} Class I</span></div>
      <div><span class="l">Open · 13 drugs</span><b>${openAll.length}</b><span class="s">All makers</span></div>
      <div><span class="l">New · last 30 d</span><b>${new30}</b><span class="s">events · ${new30n} recall numbers</span></div>
      <div><span class="l">Ended · last 30 d</span><b>${end30}</b><span class="s">recall numbers</span></div>
      <div><span class="l">Median days since report</span><b>${isNaN(medOpen) ? '–' : medOpen}</b><span class="s">open recalls, 13 drugs</span></div>
      <div><span class="l">Days to FDA class</span><b>${c1.length ? Math.round(median(c1)) : '–'}</b><span class="s">Class I median · II ${c2.length ? Math.round(median(c2)) : '–'}</span></div>
    </div></div>
  <div class="card"><div class="hd">${q('r-band', 'expected range')}<h2>Per month vs expected</h2>
      <span class="aside">${legend([[C.blue, 'Formulary'], [C.blue2, 'Other products'], [C.band, 'Expected range']])}<span class="seg" role="group" aria-label="Unit"><button data-runit="events" aria-pressed="${ev}">Events</button><button data-runit="numbers" aria-pressed="${!ev}">Recall numbers</button></span></span></div>
    <div class="anbody">${bandBars(win, [{ v: win.map(m => fo[m] || 0), c: C.blue, n: 'Formulary', hot: '#B54708' }, { v: win.map(m => (all[m] || 0) - (fo[m] || 0)), c: C.blue2, n: 'Other products', hot: '#F79009' }], band, { h: 130, hot: true, label: 'Recall ' + (ev ? 'events' : 'numbers') + ' per month, 36 months to ' + dmY(D) })}
    <p class="f12 mute3 anfoot">${ev ? 'Event = one firm action, may cover many products' : 'One per product · one event can add 50'} · expected = median to 90th pct, ${band.n} months since Jan 2019 (${+band.lo.toFixed(1)}–${+band.hi.toFixed(1)}) · this month so far ${thisM} · amber = above range</p></div></div>
  <div class="cols">
    <div class="card"><div class="hd">${q('r-heat', 'drug by month')}<h2>Which drugs · 12 months</h2><span class="aside f12 mute3">Recall numbers · dot = formulary</span></div>
      <div class="anbody"><table class="heat"><thead><tr><th></th>${hm.map(m => `<th>${mLab(m)}</th>`).join('')}<th class="num">Total</th></tr></thead><tbody>
      ${DRUGS.map(dr => { let t = 0; const cells = hm.map(m => { const x = hv[dr + '|' + m] || { n: 0, f: 0 }; t += x.n; return `<td style="background:${shade(x.n)};color:${x.n / hmax > .33 ? '#fff' : '#344054'}" title="${cap(dr)} · ${mLab(m, 1)}: ${x.n} (${x.f} formulary)">${x.n || ''}${x.f ? '<i class="fdot"></i>' : ''}</td>`; }).join(''); return `<tr><td class="k">${cap(dr)}</td>${cells}<td class="num w6">${t || '–'}</td></tr>`; }).join('')}
      </tbody></table></div></div>
    <div class="card"><div class="hd">${q('r-reasons', 'reasons')}<h2>Why · 24 months</h2><span class="aside f12 mute3">Recall numbers · keyword groups</span></div>
      <div class="anbody">${rcs.map(([k, v]) => `<div class="hbar"><span class="hl1">${esc(k)}</span><span class="hb"><i style="width:${(v.n / rmax * 100).toFixed(1)}%"></i></span><b>${v.n}</b><span class="f12 mute3">${v.f ? v.f + ' formulary' : ''}</span></div>`).join('') || '<p class="f13 mute">None</p>'}
      <p class="f12 w6 mute" style="margin:14px 0 6px">Top firms</p>${fcs.map(([k, v]) => `<div class="hbar"><span class="hl1">${esc(k)}</span><span class="hb"><i style="width:${(v.n / (fcs[0][1].n) * 100).toFixed(1)}%;background:#98A2B3"></i></span><b>${v.n}</b><span class="f12 mute3">${v.ev.size} event${v.ev.size > 1 ? 's' : ''}</span></div>`).join('')}</div></div>
  </div>`;
}

/* ======================= CHANGES ======================= */
let CF = 'all';
window.renderChanges = function () {
  const D = ASOF, past = D !== TODAY;
  const d30 = addDays(D, -30);  // B-R2: visiting no longer marks read; 'Mark all read' or opening the item does
  const rep = RIV.filter(r => r.report > d30 && r.report <= D), end = RIV.filter(r => r.end && r.end > d30 && r.end <= D && !AD.notes.closedNoEnd.includes(r.id));
  const lab = LAB.filter(l => l.date > d30 && l.date <= D);
  const lds = LOADS.filter(l => l.day > d30 && l.day <= D);
  // monthly: 24 months to D
  const win = monthsTo(D, 24), mR = {}, mE = {}, mL = {};
  RIV.forEach(r => { if (r.report <= D) mR[ym(r.report)] = (mR[ym(r.report)] || 0) + 1; if (r.end && r.end <= D && !AD.notes.closedNoEnd.includes(r.id)) mE[ym(r.end)] = (mE[ym(r.end)] || 0) + 1; });
  LAB.forEach(l => { if (l.date <= D) mL[ym(l.date)] = (mL[ym(l.date)] || 0) + 1; });
  const complete = monthsFrom('2019-01', ym(D)).filter(m => m < ym(D));
  const tot = complete.map(m => (mR[m] || 0) + (mE[m] || 0));
  const band = { lo: median(tot), hi: pct(tot, 0.9), n: tot.length };
  const sinceLoad = lastPullOn(D);
  // feed
  const feed = [];
  rep.forEach(r => feed.push({ d: r.report, k: 'recall', t: `${r.f ? '' : ''}${cap(r.drug)} · ${r.f ? esc(r.name) : esc(r.firm)}`, tag: `<span class="st ${r.cls === 1 ? 'red' : r.cls === 2 ? 'amber' : 'plain'}">Recall reported</span>${r.f ? ' <span class="st plain">Formulary</span>' : ''}`, href: r.f ? '#recalls/' + r.id : fdaRecall(r.id), ext: !r.f, id: r.id }));
  end.forEach(r => feed.push({ d: r.end, k: 'recall', t: `${cap(r.drug)} · ${r.f ? esc(r.name) : esc(r.firm)}`, tag: '<span class="st green">✓ Recall ended</span>', href: fdaRecall(r.id), ext: true, id: r.id }));
  lab.forEach(l => feed.push({ d: l.date, k: 'label', t: `${cap(l.drug)} · ${esc(l.name)} · v${esc(l.v)}`, tag: '<span class="st plain">Label version</span>', href: 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=' + l.setid, ext: true }));
  lds.filter(l => l.new).forEach(l => feed.push({ d: l.day, k: 'load', t: `${esc(l.trigger.replace(/ \(.*\)/, ''))} · ${l.n} pipeline${l.n === 1 ? '' : 's'} · ${V(l.cs)}`, tag: '<span class="st plain">Load · opens Cost</span>', href: '#cost/load/' + l.id }));   // Q5-15: one unit, plural, says where it goes
  Object.entries(FDA_ACTED).forEach(([k, f]) => { if (f.iso > d30 && f.iso <= D) feed.push({ d: f.iso, k: 'fda', t: esc(f.what), tag: '<span class="st amber">▲ FDA action</span>', href: f.src, ext: true }); });
  feed.sort((a, b) => b.d.localeCompare(a.d));
  const shown = feed.filter(x => (CF === 'all' && x.k !== 'load') || x.k === CF || (CF === 'recall' && x.k === 'fda'));
  // fix round 2: "since yesterday" answer first (safety officer Q3)
  const yd = addDays(D, -1), on = x => x.d === D;
  const today = { rep: rep.filter(r => r.report === D), end: end.filter(r => r.end === D), lab: lab.filter(l => l.date === D), fda: feed.filter(x => x.k === 'fda' && on(x)), load: lds.filter(l => l.day === D && l.new) };
  const nToday = today.rep.length + today.end.length + today.lab.length + today.fda.length;
  const newest = a => a.length ? a.sort().slice(-1)[0] : null;
  const lastRecall = newest(RIV.filter(r => r.report <= D).map(r => r.report)), lastLab = newest(LAB.filter(l => l.date <= D).map(l => l.date));
  const PQ = AD.faersPublished, fq = PQ['2026q2'] <= D ? 'all' : PQ['2026q1'] <= D ? 'q1' : null, faersTo = fq === 'all' ? '30 Jun' : fq === 'q1' ? '31 Mar' : 'none';
  const sinceY = `<div class="card syd"><div class="hd">${q('since-yday', 'since yesterday')}<h2>Since yesterday</h2><span class="aside"><span class="f12 mute3">${dmy(yd)} → ${dmy(D)}</span>${!past && unread('changes').length ? ` <button class="btn sm" data-allread="changes">Mark ${unread('changes').length} read</button>` : ''}</span></div>
    <div class="ctiles">
      <div><span class="l">New since yesterday</span><b class="${nToday ? 'tx-amber' : ''}">${nToday ? nToday + ' changes' : 'No new data'}</b><span class="s">${nToday ? [today.rep.length && today.rep.length + ' recalls', today.end.length && today.end.length + ' ended', today.lab.length && today.lab.length + ' labels', today.fda.length && today.fda.length + ' FDA action'].filter(Boolean).join(' · ') : 'Nothing reported on ' + dmy(D)}</span></div>
      <div><span class="l">Newest recall report</span><b>${lastRecall ? dmy(lastRecall) : '–'}</b><span class="s">${lastRecall ? days(lastRecall, D) + ' d ago · openFDA' : ''}</span></div>
      <div><span class="l">Newest label version</span><b>${lastLab ? dmy(lastLab) : '–'}</b><span class="s">${lastLab ? days(lastLab, D) + ' d ago · DailyMed' : ''}</span></div>
      <div><span class="l">FDA reports cover</span><b>${faersTo === 'none' ? 'None yet' : 'To ' + faersTo}</b><span class="s">FAERS ${fq === 'all' ? 'Q1 + Q2 2026' : fq === 'q1' ? 'Q1 2026' : ''}</span></div>
      <div><span class="l">Newest data pull</span><b>${sinceLoad ? dmy(sinceLoad) : '–'}</b><span class="s">${sinceLoad ? days(sinceLoad, D) + ' d ago · loads on Cost' : ''}</span></div>
    </div></div>`;
  $('chg').innerHTML = sinceY + `
  <div class="card"><div class="hd">${q('chg-30', 'last 30 days')}<h2>Last 30 days</h2><span class="aside f12 mute3">${dmY(addDays(d30, 1))} – ${dmY(D)}</span></div>
    <div class="ctiles">
      <div><span class="l">Recalls reported${tgx('x')}</span><b>${rep.length}</b><span class="s">${rep.filter(r => r.f).length} formulary · 13 drugs</span></div>
      <div><span class="l">Recalls ended${tgx('x')}</span><b>${end.length}</b><span class="s">${end.filter(r => r.f).length} formulary</span></div>
      <div><span class="l">Label versions${tgx('a')}</span><b>${lab.length}</b><span class="s">At least · newest version only</span></div>
      <div><span class="l">FDA actions</span><b>${feed.filter(x => x.k === 'fda').length}</b><span class="s">on formulary drugs</span></div>
      <div><span class="l">Pulls with new data</span><b>${lds.filter(l => l.new).length}</b><span class="s">All loads: Cost screen</span></div>
    </div></div>
  <div class="card"><div class="hd">${q('chg-month', 'changes per month')}<h2>Changes per month</h2>
    <span class="aside">${legend([[C.blue, 'Recall reported'], [C.grey, 'Recall ended'], ['#53B1FD', 'Label version (≥)']])}</span></div>
    <div class="anbody">${bandBars(win, [{ v: win.map(m => mR[m] || 0), c: C.blue, n: 'Recalls reported' }, { v: win.map(m => mE[m] || 0), c: C.grey, n: 'Recalls ended' }, { v: win.map(m => mL[m] || 0), c: '#53B1FD', n: 'Label versions' }], null, { h: 120, label: 'Changes per month, 24 months to ' + dmY(D) })}
    <p class="f12 mute3 anfoot">Recall changes per month (reported + ended), since Jan 2019: median ${+band.lo.toFixed(1)}, 90th pct ${+band.hi.toFixed(1)} · last full month ${(mR[complete[complete.length - 1]] || 0) + (mE[complete[complete.length - 1]] || 0)} · label versions: newest per label only, so older months look low</p></div></div>
  <div class="cols">
    <div class="card"><div class="hd">${q('since', 'since last data pull')}<h2>Since last data pull</h2><span class="aside">${past ? '<span class="tg t">Today only</span>' : `<span class="f13 mute">${dmy(lastPull())}</span>`}</span></div>
      <div class="kvl">${past ? `<span>Load history kept from</span><b>4 Nov 2026</b><span>Newest load by then</span><b>${sinceLoad ? dmY(sinceLoad) : 'None'}</b>` : `<span>New labels · Tramadol hydrochloride</span><b>+1</b><span>New recalls</span><b>0</b><span>Changed side-effect results</span><b>0</b>`}</div></div>
    <div class="card"><div class="hd">${q('reopen', 'cases to re-open')}<h2>Cases to re-open</h2><span class="aside">${past ? '<span class="tg t">Today only</span>' : '<span class="st green">✓ 0</span>'}</span></div>
      <div class="kvl"><span>Recall changed class</span><b>0</b><span>More reports since decision</span><b>0</b><span>Label updated</span><b>0</b></div></div>
  </div>
  <div class="card"><div class="hd">${q('timeline', 'feed')}<h2>Feed</h2><span class="f13 mute">${shown.length}</span>
    <span class="aside"><span class="seg" role="group" aria-label="Filter feed">${[['all', 'Data changes', feed.filter(x => x.k !== 'load').length], ['recall', 'Recalls + FDA', feed.filter(x => x.k === 'recall' || x.k === 'fda').length], ['label', 'Labels', feed.filter(x => x.k === 'label').length], ['load', 'Data pulls', feed.filter(x => x.k === 'load').length]].map(([k, l, n]) => `<button data-cf="${k}" aria-pressed="${CF === k}">${l} · ${n}</button>`).join('')}</span></span></div>
    <ul class="tl">${shown.slice(0, 60).map(x => `<li><time>${dmy(x.d)}</time><span><a href="${esc(x.href)}"${x.ext ? ' target="_blank" rel="noopener"' : ''}>${x.t}</a></span>${x.tag}</li>`).join('') || '<li><span class="mute3">No changes in these 30 days</span></li>'}${shown.length > 60 ? `<li><span class="mute3">+ ${shown.length - 60} more</span></li>` : ''}</ul></div>`;
};

/* ======================= COST ======================= */
const STAGES = [['raw', 'Raw pull'], ['clean', 'Clean'], ['ontology', 'Ontology'], ['ai', 'AI reader'], ['monitoring', 'Checks']];
const SC = { raw: '#A6DCD1', clean: '#5FB8A6', ontology: '#0E7C6B', ai: '#B54708', monitoring: '#98A2B3' };
const origRenderCost = window.renderCost;
window.renderCost = function () {
  const D = ASOF, past = D !== TODAY;
  const LD = LOADS.filter(l => l.day <= D);
  if (!LD.length) {   // Q5-02: every block says "no loads yet", nothing from later days
    const none = `<div style="grid-column:1/-1;padding:16px"><b style="font-size:16px">No loads by ${dmY(D)}</b><span class="s">First load 4 Nov 2026</span></div>`;
    $('ctiles').innerHTML = none;
    if ($('call')) $('call').innerHTML = `<div style="grid-column:1/-1;padding:12px 16px"><span class="tg t">Today only</span> <span class="s">Read 28 Nov · 10–27 Nov</span></div>`;
    $('cday').innerHTML = '<p class="f13 mute" style="padding:16px">No loads yet</p>'; $('loads').innerHTML = ''; $('loads-n').textContent = '0';
    $('pipes').innerHTML = '<tr><td colspan="4" class="mute3">No loads yet</td></tr>';
    $('savings').innerHTML = '<span>Runs by then</span><b>0</b>';
    if (window.renderRate) renderRate(null);
    renderAI(); return;
  }
  // reuse the original screen, then correct numbers for the as-of date
  origRenderCost();
  // D070: the exact all-source split is one hand read (28 Nov), so a past view hides it
  if (past && $('call')) $('call').innerHTML = `<div style="grid-column:1/-1;padding:12px 16px"><span class="tg t">Today only</span> <span class="s">Read 28 Nov · 10–27 Nov</span></div>`;
  const runs = LD.flatMap(l => l.pipes), tot = LD.reduce((a, l) => a + l.cs, 0), last = LD[LD.length - 1], top = LD.slice().sort((a, b) => b.cs - a.cs)[0];
  // fix round 5: renderCost in index.html already counts only loads up to the view date (tiles, table, pipelines, savings, AI reader)
  // cost per day by stage
  const days = []; for (let d = '2026-11-04'; d <= TODAY; d = addDays(d, 1)) days.push(d);
  const by = {}; LD.forEach(l => l.pipes.forEach(p => { const k = l.day + '|' + p.stage; by[k] = (by[k] || 0) + p.cs; }));
  const st = {}; LD.forEach(l => l.pipes.forEach(p => { st[p.stage] = (st[p.stage] || 0) + p.cs; }));
  const H = 120, gap = 10, bw = Math.floor(1260 / days.length) - gap, W = days.length * (bw + gap), dayTot = days.map(d => d <= D ? STAGES.reduce((a, [k]) => a + (by[d + '|' + k] || 0), 0) : 0);
  const mx = Math.max(...dayTot, 1), y = v => H - v / mx * (H - 16);
  let cum = 0; const cumPts = [];
  let s = `<svg viewBox="0 -6 ${W + 70} ${H + 34}" class="anchart" role="img" aria-label="Compute-seconds per day by stage, to ${dmY(D)}">`;
  days.forEach((d, i) => { const x = i * (bw + gap); let acc = 0;
    if (d <= D) { STAGES.forEach(([k, n]) => { const v = by[d + '|' + k] || 0; if (!v) return; const y0 = y(acc), y1 = y(acc + v); acc += v; s += `<rect x="${x}" y="${y1}" width="${bw}" height="${Math.max(1, y0 - y1)}" fill="${SC[k]}"><title>${dmy(d)} · ${n}: ≈ ${fmt(v)}</title></rect>`; });
      if (acc) s += `<text x="${x + bw / 2}" y="${y(acc) - 3}" font-size="9.5" text-anchor="middle" fill="#475467">${unitUsd() ? usdOf(acc) : acc >= 1000 ? (acc / 1000).toFixed(1) + 'k' : fmt(acc)}</text>`;
      cum += dayTot[i]; cumPts.push([x + bw / 2, cum]); }
    if (i % 2 === 0 || d === D) s += `<text x="${x + bw / 2}" y="${H + 14}" font-size="10" text-anchor="middle" fill="${d <= D ? '#667085' : '#D0D5DD'}">${new Date(d + 'T12:00:00').getDate()}</text>`;
    if (!dayTot[i]) s += `<rect x="${x}" y="${H - 1}" width="${bw}" height="1" fill="${d <= D ? '#E4E7EC' : '#F2F4F7'}"/>`; });
  const cmax = Math.max(cum, 1), yc = v => H - v / cmax * (H - 16);
  if (cumPts.length > 1) s += `<polyline points="${cumPts.map(([x, v]) => x + ',' + yc(v).toFixed(1)).join(' ')}" fill="none" stroke="#101828" stroke-width="1.5" stroke-dasharray="1 0"/><text x="${cumPts[cumPts.length - 1][0] + 6}" y="${yc(cum) + 4}" font-size="10.5" font-weight="600" fill="#101828">≈ ${VS(cum)} total</text>`;
  s += `<text x="0" y="${H + 28}" font-size="10" fill="#667085">Nov 2026</text></svg>`;
  $('cday').innerHTML = `<div class="anbody">${s}</div><div class="stg">${STAGES.map(([k, n]) => `<span><i style="background:${SC[k]}"></i>${n}<b>≈ ${VS(st[k] || 0)}</b><small>${tot ? Math.round((st[k] || 0) / tot * 100) : 0}%</small></span>`).join('')}<span class="mute3 f12">Line = running total · ${unitUsd() ? '$' : 'compute-s'}, estimate</span></div>`;
};

/* ======================= SOURCES ======================= */
const RAWPIPE = { 'Drug labels': ['Labels: pull'], 'Recalls': ['Recalls: pull'], 'Drug names': ['Drug names: pull'], 'Side-effect reports': ['Side-effect reports: pull'], 'Drug products': ['Products: FDA approvals pull', 'Products: NDC pull'] };
if (!SOURCES.some(s => s.name === 'Drug products')) SOURCES.splice(3, 0, { name: 'Drug products', pub: 'openFDA · U.S. Food and Drug Administration', gives: 'Approvals, product codes (NDC)', cycle: 'Weekly', cycleD: 7, newest: 'Products and codes', last: '2026-11-05', url: 'https://open.fda.gov/apis/drug/' });
const pullsOf = name => [...new Set(LOADS.filter(l => l.pipes.some(p => (RAWPIPE[name] || []).includes(p.name) && p.ok)).map(l => l.day))].sort();
function nextExpected(s, D, last) {
  if (s.name === 'Side-effect reports') {
    const qs = Object.keys(AD.faersPublished).sort(), lastQ = qs[qs.length - 1];   // newest quarter in the tool
    const est = addDays('2026-09-30', 30);   // Q3 2026 file: quarter end + ≈ 30 d (Q1: +28, Q2: +30)
    return { d: est, est: true, txt: `Q3 2026 file ≈ ${dmy(est)}`, due: est <= D, note: est <= D ? 'May be out · not loaded' : '' };
  }
  if (!last) return { d: null, txt: '–' };
  const n = addDays(last, s.cycleD);
  return { d: n, txt: dmy(n), due: n < D, note: n < D ? 'Pull due' : '' };
}
window.renderSources = function () {
  const D = ASOF, past = D !== TODAY;
  const rows = SOURCES.map(s => { const p = pullsOf(s.name).filter(d => d <= D); const last = p.length ? p[p.length - 1] : null; return { s, pulls: p, last, age: last ? days(last, D) : null, nx: nextExpected(s, D, last) }; });
  const over = rows.filter(r => r.age != null && r.age > r.s.cycleD).length;
  $('src-over').innerHTML = rows.every(r => r.last == null) ? '<span class="st plain">No loads yet</span>' : over ? `<span class="st amber">▲ ${over} of ${rows.length} overdue${past ? ' then' : ''}</span>` : '<span class="st green">✓ All within cycle</span>';
  $('src').innerHTML = rows.map(({ s, last, age, nx }) => { const late = age != null && age > s.cycleD;
    return `<tr><td class="k">${s.name}</td><td class="f13 mute">${s.pub}</td><td class="f13">${s.gives}</td><td>${s.cycle}</td><td class="f13">${s.newest}${past ? ' <span class="tg t">Today</span>' : ''}</td><td>${last ? dmy(last) : '–'}</td>
      <td>${last == null ? '<span class="mute3 f13">Not loaded yet</span>' : late ? `<span class="st amber">▲ Overdue · ${age} d</span>` : `<span class="st green">✓ Within cycle</span> <span class="f12 mute3">${age} d</span>`}</td>
      <td class="f13">${nx.txt}${nx.note ? ` <span class="st amber">▲ ${nx.note}</span>` : ''}${nx.est ? ' <span class="ex">Estimate</span>' : ''}</td><td><a class="f12" href="${esc(s.url)}" target="_blank" rel="noopener">Site ↗</a></td></tr>`
      + (s.name === 'Side-effect reports' ? '<tr><td></td><td colspan="8" class="f12 mute3">Reaction names are MedDRA Preferred Terms as coded by FDA in FAERS. No MedDRA hierarchy or SMQs used. MedDRA® is a registered trademark of ICH. Plain words by the project, not MedDRA.</td></tr>' : ''); }).join('');
  // freshness strip: 8 weeks to D, one row per source
  const from = addDays(D, -55), dd = []; for (let d = from; d <= D; d = addDays(d, 1)) dd.push(d);
  const cw = Math.max(13, Math.floor(1120 / dd.length)), LW = 150, W = LW + dd.length * cw + 10, RH = 26;
  let svg = `<svg viewBox="0 0 ${W} ${rows.length * RH + 40}" class="anchart" role="img" aria-label="Data age per source, 8 weeks to ${dmY(D)}">`;
  rows.forEach((r, j) => { const y0 = 6 + j * RH;
    svg += `<text x="0" y="${y0 + 13}" font-size="12" font-weight="500" fill="#344054">${r.s.name}</text>`;
    dd.forEach((d, i) => { const p = r.pulls.filter(x => x <= d); const lp = p[p.length - 1]; const a = lp ? days(lp, d) : null;
      const c = a == null ? '#F2F4F7' : a > r.s.cycleD ? '#FEDF89' : '#A6DCD1';
      svg += `<rect x="${LW + i * cw}" y="${y0}" width="${cw - 1}" height="18" fill="${c}"><title>${r.s.name} · ${dmy(d)}: ${a == null ? 'not loaded yet' : a + ' d old' + (a > r.s.cycleD ? ' · overdue' : '')}</title></rect>`;
      if (r.pulls.includes(d)) svg += `<circle cx="${LW + i * cw + (cw - 1) / 2}" cy="${y0 + 9}" r="4" fill="#0A4D43"><title>Pulled ${dmy(d)}</title></circle>`; });
    // publisher release marks for FAERS
    if (r.s.name === 'Side-effect reports') Object.entries(AD.faersPublished).forEach(([qk, pd]) => { const i = dd.indexOf(pd); if (i >= 0) svg += `<path d="M${LW + i * cw + 6} ${y0 - 2}l4 6h-8z" fill="#1849A9"><title>FDA released ${qk.toUpperCase()} file ${dmy(pd)} (estimate)</title></path>`; });
  });
  dd.forEach((d, i) => { if (d.endsWith('-01') || i === 0 || new Date(d + 'T12:00:00').getDay() === 1 && i % 14 === 0) svg += `<text x="${LW + i * cw}" y="${rows.length * RH + 22}" font-size="10" fill="#667085">${dmy(d)}</text>`; });
  svg += '</svg>';
  $('fresh').innerHTML = `<div class="anbody">${svg}</div><div class="stg"><span><i style="background:#A6DCD1"></i>Within cycle</span><span><i style="background:#FEDF89"></i>Overdue</span><span><i style="background:#F2F4F7"></i>Not loaded yet</span><span><i style="background:#0A4D43;border-radius:50%"></i>Pull</span><span class="mute3 f12">Load history starts 4 Nov 2026</span></div>`;
};

/* ---------- clicks ---------- */
document.addEventListener('click', e => {
  const v = e.target.closest('[data-rview]'); if (v) { RV = v.dataset.rview; store2.set('rview', RV); route(); return; }
  const u = e.target.closest('[data-runit]'); if (u) { RUNIT = u.dataset.runit; store2.set('runit', RUNIT); route(); return; }
  const c = e.target.closest('[data-cf]'); if (c) { CF = c.dataset.cf; route(); return; }
});

/* ---------- help text for the new parts (popover + guide) ---------- */
const H = (k, g, t, s, l) => { HELP[k] = { g, t, s, l }; };
H('r-trends', 'Screens', 'Recall trends', 'Recall counts for the 13 drugs, as of the chosen date.',
  `<p>Switch the Recalls screen to <b>Trends</b> (top right). Every number uses FDA dates, so it can be rebuilt for any past date: a recall is open on a day if the FDA reported it on or before that day and it had not ended.</p>
   <ul><li><b>Open · formulary</b>: recalls that match a product on the formulary.</li><li><b>Open · 13 drugs</b>: every maker's recalls for the same 13 ingredients.</li>
   <li><b>New · last 30 d</b>: events (one firm action) and recall numbers (one per product).</li><li><b>Median days open</b>: how long today's open recalls have been open; FDA recalls often stay open for over a year.</li>
   <li><b>Days to FDA class</b>: from the firm starting the recall to the FDA classifying it; median for Class I, then Class II, for recalls classified by the chosen date.</li></ul>`);
H('r-band', 'Screens', 'Per month vs expected', 'Recall events per month, with the normal range shaded.',
  `<p>Bars: recalls per month by FDA report date, last 36 months. Dark blue = formulary products, light blue = other makers of the same 13 drugs.</p>
   <p><b>Expected range</b> (shaded): median to 90th percentile of all complete months since January 2019. A bar above it turns amber.</p>
   <p><b>Events or recall numbers?</b> One firm action (an event) can create dozens of recall numbers, one per product. In December 2019 two events made 52 numbers. Events are the default because they show how often something went wrong; numbers show how many products were touched.</p>`);
H('r-heat', 'Screens', 'Which drugs, 12 months', 'Recall numbers per drug per month; a dot marks a formulary product.',
  `<p>Rows are the 13 drugs, columns the last 12 months to the chosen date. Darker = more recalls. A small dot means at least one recalled product is on the formulary. Hover a cell for the count.</p>`);
H('r-reasons', 'Screens', 'Why, 24 months', 'Recall reasons grouped by keyword rules, plus the firms with most recalls.',
  `<p>The FDA reason text is grouped by keywords (for example "sterility", "particulate", "subpotent"). First match wins, so a few recalls land in a less exact group; "Other" holds the rest. The bars give the count per group.</p>`);
H('chg-30', 'Screens', 'Last 30 days', 'What changed in the 30 days up to the chosen date.',
  `<p>Counts come from source dates: recalls reported and ended (openFDA), label versions (DailyMed effective date), FDA actions, and data loads.</p>
   <p><b>Label versions are a floor</b>: only the newest version of each label is stored, so an older change that was later replaced does not show. The tag ≈ marks this.</p>`);
H('chg-month', 'Screens', 'Changes per month', 'Recalls reported, recalls ended and label versions per month, 24 months.',
  `<p>Stacked bars per month up to the chosen date. The note below gives the normal range for recall changes since 2019. Label versions look low in older months because only the newest version per label is kept.</p>`);
H('cost-day', 'Cost', 'Cost per day', 'Compute-seconds per day, split by pipeline stage, with a running total.',
  `<p>Each bar is one day's loads, stacked by stage: raw pull, clean, ontology, AI reader, checks. The line is the running total. Days after the chosen date are left empty. All values are estimates from job records (job seconds × ${JOB_RATE}).</p>
   <p>Load history starts on 4 Nov 2026, the first build in Foundry.</p>`);
H('fresh', 'Sources', 'Data age per source', 'How old each source was on each day, 8 weeks to the chosen date.',
  `<p>One row per source. Green = within its cycle (labels 1 day, recalls and products 7, names 31, side-effect reports 92). Amber = overdue. Grey = not loaded yet. A dark dot is a pull. A blue triangle on the side-effect row is an FDA quarterly file release.</p>
   <p><b>Next expected</b> in the table: the FAERS Q3 2026 file is estimated at quarter end + 30 days (Q1 came out 28 days after, Q2 30 days after). If that date has passed and the file is not loaded, the table says so.</p>`);
// fix round 5 (Q5-07): the tour can force the Queue view (the view choice is remembered per screen)
const setView = (k, v) => { if (k === 'recalls') { RV = v; store2.set('rview', v); } };
window.AN = { bandBars, legend, tgx, C, store2, median, pct, dmY, mLab, monthsTo, addDays, setView };   // slice 3 (faers-ui.js)
})();
