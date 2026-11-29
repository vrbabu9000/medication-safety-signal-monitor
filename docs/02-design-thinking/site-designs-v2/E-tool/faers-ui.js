/* Design E · round 3 slice 3 (A042): Side effects, Drugs and Report follow the as-of date and gain FAERS analytics.
   Reads window.FA (faers.js, tools/timeline/faers_analytics_export.py), TL, ASOF_DATA, AN (analytics.js), TLU (timeline-ui.js)
   and index.html globals at call time. Replaces renderSignals, renderDrug, renderReport, cautionWhy, signalOverTime, drugOverTime.
   Rules (counts are reports, not patients; no rates):
   F-A1 a FAERS file counts from its publish date: before Q1 out = no data; Q1 out = Q1 file; Q2 out = Q1 + Q2   (≈ in past view)
   F-S1 serious = any outcome code; worst wins: death > hospital or life-threat > other serious; blank = none stated
   F-R1 reporter: MD/PH/HP/OT = health professional, CN = consumer, LW = lawyer, blank = not stated
   F-M1 one company = merged sender name (B5): "NOVO NORDISK" + "NOVO NORDISK A/S" are one company
   F-P1 people (est.) = distinct age + sex + country (+ event date); a report with a gap counts as one person (B6)
   F-D1 possible duplicates = people ≤ half of reports, or ≥ 50% of reports shared with another shown side effect
   F-B1 batch week = > 3× drug median, ≥ 50 reports, one company ≥ 80% and (≥ 1.3× its usual share or week ≥ 5× median)
   F-N1 new in Q2 = ≥ 5 reports in the Q2 file and 0 in the Q1 file */
(function () {
'use strict';
const FA = window.FA, AN = window.AN, U = window.TLU, TL = window.TL;
if (!FA || !AN || !U || !TL) return;
const { bandBars, legend, store2, dmY } = AN;
const PUB = window.ASOF_DATA.faersPublished;
const fileOn = D => PUB['2026q2'] <= D ? 'all' : PUB['2026q1'] <= D ? 'q1' : null;
const fileLab = k => k === 'all' ? 'Q1 + Q2 2026 files' : k === 'q1' ? 'Q1 2026 file' : 'No file yet';
const tc = s => String(s || '').toLowerCase().replace(/\b[a-z]/g, c => c.toUpperCase()).replace(/\bFda\b/, 'FDA').replace(/\bUcb\b/, 'UCB');
const P = (a, b) => b ? Math.round(a / b * 100) : 0;
const ser = p => p.n - p.out.ns;
const isDup = p => p && p.n >= 4 && p.people <= p.n / 2;
const OUT = [['de', 'Death', '#7A271A', 1], ['ho', 'Hospital or life-threat', '#D92D20', 1], ['os', 'Other serious', '#F79009', 0], ['ns', 'None stated', '#D0D5DD', 0]];
const REP = [['hcp', 'Health professional', '#1849A9', 1], ['con', 'Consumer', '#84ADFF', 0], ['law', 'Lawyer', '#6941C6', 1], ['ns', 'Not stated', '#D0D5DD', 0]];
const stack = (obj, n, defs, lab) => n ? `<div class="sbar" role="img" aria-label="${esc(lab || '')}: ${defs.map(([k, l]) => l + ' ' + P(obj[k] || 0, n) + '%').join(', ')}">${defs.map(([k, l, c, dark]) => { const v = obj[k] || 0; if (!v) return ''; const w = v / n * 100; return `<i style="width:${w.toFixed(2)}%;background:${c};color:${dark ? '#fff' : '#101828'}" title="${l}: ${fmt(v)} (${Math.round(w)}%)">${w >= 9 ? Math.round(w) + '%' : ''}</i>`; }).join('')}</div>` : '<span class="f12 mute3">–</span>';
const legd = defs => legend(defs.map(([, l, c]) => [c, l]));
const sigName = k => { const s = S.find(x => x.key === k); return s ? nm(s) : k; };
const pastTag = (k, V) => V.past ? tg(k, V) : '';
const drugOf = k => (S.find(x => x.key === k) || {}).drug;
const sameOf = k => { const l = (FA.signals[k] || {}).sameAs || [], d = drugOf(k); return { same: l.filter(([o]) => drugOf(o) === d), cross: l.filter(([o]) => drugOf(o) !== d) }; };
const dupK = (k, p) => isDup(p) || sameOf(k).same.length > 0;
const acted = (k, D) => FDA_ACTED[k] && (!FDA_ACTED[k].iso || FDA_ACTED[k].iso <= D);

/* ---------- B5: merged company share on every shown side effect (Overview, list, Report read these) ---------- */
const B5 = { before: S.filter(s => s.share >= 50).map(s => s.key) };
S.forEach(s => { const f = FA.signals[s.key]; if (!f) return; s.shareRaw = s.share; s.senderRaw = s.sender; s.share = Math.round(f.all.senderShare); s.sender = tc(f.all.sender); });
B5.after = S.filter(s => s.share >= 50).map(s => s.key);
window.FA_B5 = B5;
const profOf = (k, D) => { const f = FA.signals[k], fk = fileOn(D); return f && fk ? f[fk] : null; };

window.cautionWhy = function (s) {
  const w = [], p = profOf(s.key, ASOF) || (FA.signals[s.key] || {}).all;
  const ip = ((FA.drugs[s.drug] || {}).indPts || {})[(s.rx || '').toLowerCase()];
  if (ILLNESS.includes(s.key)) w.push('May come from the illness treated');
  else if (ip) w.push(`Also a reason for use (${ip} reports)`);
  if (p && p.n && p.rep && p.rep.law / p.n >= 0.5) w.push(Math.round(100 * p.rep.law / p.n) + '% of reports from lawyers');
  const sh = p ? Math.round(p.senderShare) : s.share;
  if (sh >= 50) w.push(sh + '% of reports from one company');
  if (s.few) w.push('Few reports');
  if (dupK(s.key, p)) w.push('Possible duplicates');
  return w;
};

/* ---------- over time: only months whose file was out by the date ---------- */
const kmOn = D => TL.periods.filter(m => U.visM(m, D)).length;
window.signalOverTime = function (key) {
  const s = TL.signals[key]; if (!s) return '';
  const D = ASOF, km = kmOn(D), a = s.asOfQuarter || {}, q1 = a['2026q1'], q2 = PUB['2026q2'] <= D ? a['2026q2'] : null;
  const rep = s.reports.slice(0, km), known = s.weekly.map((v, i) => v && U.visW(TL.weeks[i], D) ? TL.weeks[i] : null).filter(Boolean);
  return `<div class="sec"><div class="hd"><h3>Over time</h3>${q('over-time', 'reports over time')}<span class="aside f12 mute3">FAERS · received · ${fileLab(fileOn(D))}</span></div>
    ${km ? `<div class="ot2"><div>${U.monthBars(rep, TL.periods.slice(0, km).map(U.mon), { h: 52 })}</div>
    <div class="kvl"><span>First · last report</span><b>${known.length ? U.dm(s.first) + ' · ' + U.dm(km === TL.periods.length ? s.last : known[known.length - 1]) : '–'}</b><span>Last month vs before</span><b>${U.trendTag(rep)}</b>
    <span>End Q1 2026</span><b>${q1 ? `${fmt(q1.n)} · ≥ ${q1.x}×` : 'Below bar'}</b><span>End Q2 2026</span><b>${q2 ? `${fmt(q2.n)} · ≥ ${q2.x}×` : PUB['2026q2'] <= D ? '–' : 'File out ' + U.dm(PUB['2026q2'])}</b></div></div>` : `<p class="f13 mute" style="padding:8px 0">No FAERS file out yet · first file ${dmY(PUB['2026q1'])}</p>`}</div>`;
};
window.drugOverTime = function (d) {
  const t = TL.drugs[d]; if (!t) return '';
  const D = ASOF, km = kmOn(D); if (!km) return '';
  const rep = t.reports.slice(0, km), sp = U.spikes(D).filter(x => x.drug === d), hot = [...new Set(sp.map(x => TL.periods.indexOf(x.month)))];
  const pk = rep.indexOf(Math.max(...rep));
  return `<div class="card"><div class="hd"><h3>Reports per month</h3>${q('over-time', 'reports over time')}<span class="aside f12 mute3">FAERS · received · ${fileLab(fileOn(D))} · click a month</span></div>
    <div class="ot"><div class="otc" id="ot-chart">${U.monthBars(rep, TL.periods.slice(0, km).map(U.mon), { hot })}</div>
    <div class="kvl ot-k"><span>Last month vs before</span><b>${U.trendTag(rep)}</b><span>Peak month</span><b>${U.mon(TL.periods[pk])} · ${fmt(rep[pk])}</b><span>Spike weeks</span><b>${sp.length ? `<a href="#timeline">${sp.length} · open timeline</a>` : '0'}</b></div></div>
    <div id="ot-terms" class="f13"></div></div>`;
};
window.wireDrugOverTime = function (d) {
  const t = TL.drugs[d], D = ASOF, km = kmOn(D); if (!t || !$('ot-chart') || !km) return;
  const hot = [...new Set(U.spikes(D).filter(x => x.drug === d).map(x => TL.periods.indexOf(x.month)))];
  const show = i => { const kn = U.KNOWN[d + '|' + TL.periods[i]];
    $('ot-terms').innerHTML = `<div class="f12 w6 mute" style="padding:8px 16px 2px">Top reactions · ${U.mon(TL.periods[i])} · ${fmt(t.reports[i])} reports${kn ? ` · <span class="tx-amber">${esc(kn.txt)}</span> <span class="ex">${kn.src}</span>` : ''}</div><ol class="tterms">${(t.topTermsByMonth[i] || []).map(x => `<li><span>${esc(x[0])}</span><b>${fmt(x[1])}</b></li>`).join('')}</ol>`;
    $('ot-chart').innerHTML = U.monthBars(t.reports.slice(0, km), TL.periods.slice(0, km).map(U.mon), { sel: i, hot });
    document.querySelectorAll('#ot-chart .mbar').forEach(b => b.onclick = () => show(+b.dataset.i)); };
  show(km - 1);
};

/* ======================= SIDE EFFECTS ======================= */
let SV = store2.get('sview', 'queue');
const decOnS = (k, D) => (DECIDED[k] && DECIDED[k].day <= D) ? DECIDED[k] : null;
function sRowOn(s, sel, V) {
  const un = !V.past && URGENT.signals.includes(s.key) && !READ.has(s.key), dc = decOnS(s.key, V.D), why = cautionWhy(s);
  return `<a class="row${sel ? ' sel' : ''}${un ? ' unread' : ''}" href="#signals/${s.key}"><span class="dot${un ? '' : ' off'}"></span><span class="nm">${esc(nm(s))}</span><span class="rt"><b>≥ ${s.x}×</b><span class="f12 mute3">${fmt(s.n)} reports</span></span><span class="ds">${cap(s.drug)}${why.length ? ' · <span class="mute3">Read with care</span>' : ''}${dc ? ' · ' + esc(dc.d) : ''}</span></a>`;
}
window.renderSignals = function (key) {
  const V = view(ASOF), D = V.D, past = V.past, L = V.S, fk = fileOn(D), ids = L.map(s => s.key);
  if (key && !past) markRead(key);
  const u = past ? 0 : unread('signals').length, dec = ids.filter(k => decOnS(k, D)).length;
  const seg = `<span class="seg" role="group" aria-label="View"><button data-sview="queue" aria-pressed="${SV === 'queue'}">Queue</button><button data-sview="trends" aria-pressed="${SV === 'trends'}">Trends</button></span>`;
  $('qbar-signals').innerHTML = `<div class="hd">${q('queue', 'queue')}<h2>${SV === 'trends' ? 'Side effects' : 'Queue'}</h2></div>
    ${SV === 'trends' ? `<div class="qstat"><b>${L.length}</b><span>Not on label${pastTag('a', V)}</span></div><span class="sep"></span><div class="qstat"><b>${fileLab(fk)}</b><span>FAERS data</span></div>` : `
    <div class="qstat"><b class="${u ? 'tx-red' : ''}">${past ? '–' : u}</b><span>Unread${past ? tg('t', V) : ''}</span></div><span class="sep"></span>
    <div class="qstat"><b>${reviewedOn(ids, D)}</b><span>${past ? 'Reviewed that day' : 'Reviewed today'}</span></div><span class="sep"></span>
    <div class="qstat"><b>${dec} <span class="f13 mute w5">/ ${L.length}</span></b><span>Decided</span></div>
    <div class="prog" aria-hidden="true"><i style="width:${L.length ? (dec / L.length * 100).toFixed(1) : 0}%"></i></div>`}
    <div class="right">${seg}${SV === 'queue' && !past ? '<button class="btn sm" data-allread="signals">Mark all read</button>' : ''}</div>`;
  const md = document.querySelector('#s-signals .md');
  md.hidden = SV === 'trends'; $('s-trends').hidden = SV !== 'trends';
  if (SV === 'trends') { renderSigTrends(V); return; }
  const fa = L.filter(s => acted(s.key, D)), rest = L.filter(s => !acted(s.key, D));
  $('s-list').innerHTML = !L.length ? `<div class="empty" style="padding:24px"><span class="f13">No FAERS file out by ${dmY(D)}</span><span class="f12 mute3">First file ${dmY(PUB['2026q1'])}</span></div>`
    : (fa.length ? `<div class="grp"><span style="color:var(--amber-mark)">▲</span> FDA action<span class="n">${fa.length}${past ? '' : ' · Due 26 Dec'}</span></div>${fa.map(s => sRowOn(s, s.key === key, V)).join('')}` : '')
      + `<div class="grp">Quarterly review<span class="n">${rest.length}${past ? '' : ' · Due 26 Dec'}</span></div>${rest.map(s => sRowOn(s, s.key === key, V)).join('')}`;
  const s = L.find(x => x.key === key);
  if (!s) { const nx = (!past && unread('signals')[0]) || (L[0] && L[0].key);
    $('s-detail').innerHTML = `<div class="empty"><span class="f16 w6" style="color:var(--ink)">Select a side effect</span><span class="f13">${past ? L.length + ' known on ' + dmY(D) : unread('signals').length + ' unread'}</span>${nx ? `<a class="btn pri" href="#signals/${nx}">Open ${!past && unread('signals').length ? 'first unread' : 'first'}</a>` : ''}</div>`; return; }
  const p = profOf(s.key, D) || FA.signals[s.key].all, dp = FA.drugs[s.drug] && FA.drugs[s.drug][fk || 'all'];
  const f = acted(s.key, D) ? FDA_ACTED[s.key] : null, d = decOnS(s.key, D), so = sameOf(s.key), vis = ([k]) => L.some(x => x.key === k), same = so.same.filter(vis), cross = so.cross.filter(vis);
  const sh = Math.round(p.senderShare), dup = isDup(p) || same.length > 0, oldEv = p.lagMedian != null && p.lagMedian > 365;
  const people = Math.min(p.people, s.n);
  const nChk = [sh >= 50, s.few, ILLNESS.includes(s.key), dup].filter(Boolean).length;
  $('s-detail').innerHTML = `
    ${past ? `<div class="pastnote">▲ Past view · ${dmY(D)} · ${fileLab(fk)} · decisions read-only</div>` : ''}
    <div class="dhead">${f ? `<span class="st amber">▲ ${f.what} · ${f.date}</span>` : '<span class="st plain">Quarterly review</span>'}<span class="case">${d ? 'Decided: ' + esc(d.d) : 'Open'}</span></div>
    <h2 class="dtitle">${esc(nm(s))}</h2>
    <p class="f13 mute">${esc(s.rx)} · ${cap(s.drug)}${f ? ' · ' + esc(f.label) + (f.src ? ` · <a href="${f.src}" target="_blank" rel="noopener">FDA notice ↗</a>` : '') : ''}</p>
    <div class="figs f5"><div><b>≥ ${s.x}×</b><span>Vs other drugs, not risk</span></div><div><b>${fmt(s.n)}</b><span>Reports, not patients</span></div><div><b class="${dup ? 'tx-amber' : ''}">≈ ${fmt(people)}</b><span>People, estimate</span></div><div><b>${P(ser(p), p.n)}%</b><span>Serious outcome</span></div><div><b class="${sh >= 50 ? 'tx-amber' : ''}">${sh}%</b><span>One company · ${esc(tc(p.sender))}</span></div></div>
    ${signalOverTime(s.key)}
    <div class="sec"><div class="hd">${q('se-profile', 'who reports and how bad')}<h3>How bad · who reports</h3><span class="aside f12 mute3">${pastTag('a', V)} Top: this side effect · lower: all ${cap(s.drug)}</span></div>
      <div class="prof">
        <span class="pl">Outcome</span>${stack(p.out, p.n, OUT, 'Outcome, this side effect')}<span class="pn">${fmt(p.n)}</span>
        <span class="pl mute3">${cap(s.drug)} · all</span>${dp ? stack(dp.out, dp.n, OUT, 'Outcome, all reports for the drug') : ''}<span class="pn mute3">${dp ? fmt(dp.n) : ''}</span>
        <span class="pl">Reporter</span>${stack(p.rep, p.n, REP, 'Reporter, this side effect')}<span class="pn"></span>
        <span class="pl mute3">${cap(s.drug)} · all</span>${dp ? stack(dp.rep, dp.n, REP, 'Reporter, all reports for the drug') : ''}<span class="pn"></span>
      </div>
      <div class="proflg">${legd(OUT)}${legd(REP)}</div>
      <p class="f12 mute3" style="margin-top:6px">Death reported, cause unknown${p.rep.law ? ' · lawyer reports: litigation' : ''}</p></div>
    ${dup || cross.length ? `<div class="sec"><div class="hd">${q('se-dups', 'possible duplicates')}<h3>${dup ? 'Possible duplicates' : 'Same reports, 2 drugs'}</h3><span class="aside">${dup ? `<span class="st amber">▲ ${fmt(s.n)} reports · ≈ ${fmt(people)} people</span>` : ''}</span></div>
      ${dup && !same.length ? '<p class="f13 mute">Same age, sex, country on many reports</p>' : ''}
      ${same.length ? `<p class="f12 w6 mute" style="margin:2px 0 6px">Same reports as</p><ul class="samel">${same.map(([k, n]) => `<li><a href="#signals/${k}">${esc(sigName(k))}</a><span class="f12 mute3">${n} shared</span></li>`).join('')}</ul>` : ''}
      ${cross.length ? `<p class="f12 w6 mute" style="margin:8px 0 6px">Reports also name</p><ul class="samel">${cross.map(([k, n]) => `<li><a href="#signals/${k}">${esc(sigName(k))} · ${cap(drugOf(k))}</a><span class="f12 mute3">${n} shared · one finding</span></li>`).join('')}</ul>` : ''}</div>` : ''}
    <div class="sec"><div class="hd">${q('label-check', 'label check')}<h3>Label check</h3>${pastTag('t', V)}<span class="aside f12"><a href="${dmSearch(s.drug)}" target="_blank" rel="noopener">Labels ↗</a></span></div>
      <div class="cks"><div><b>${s.labels}</b><span class="f12 mute">Labels searched</span></div><div><b>Not found</b><span class="f12 mute">Word search</span></div><div><b>${s.ai ? s.ai + ' read' : 'Not run'}</b><span class="f12 mute">AI reader</span></div></div></div>
    <div class="sec"><div class="hd">${q('caution', 'read with care')}<h3>Read with care</h3><span class="aside"><span class="st plain">${nChk} of 4</span></span></div>
      <div class="cks c5"><div><b class="${sh >= 50 ? 'tx-amber' : 'tx-green'}">${sh >= 50 ? '▲' : '✓'} ${sh}%</b><span class="f12 mute">One company${s.shareRaw != null && Math.round(p.senderShare) !== s.shareRaw && !past ? ` <span class="mute3">· ${s.shareRaw}% before merge</span>` : ''}</span></div>
        <div><b class="${s.few ? 'tx-amber' : 'tx-green'}">${s.few ? '▲ Few' : '✓ ' + fmt(s.n)}</b><span class="f12 mute">Report count</span></div>
        <div><b class="${ILLNESS.includes(s.key) ? 'tx-amber' : 'tx-green'}">${ILLNESS.includes(s.key) ? '▲ Possible' : '✓ Not flagged'}</b><span class="f12 mute">Illness treated <span class="ex">Reviewer mark</span></span></div>
        <div><b class="${dup ? 'tx-amber' : 'tx-green'}">${dup ? '▲ Possible' : '✓ ' + P(people, s.n) + '% unique'}</b><span class="f12 mute">Duplicates</span></div>
        <div><b class="${oldEv ? 'tx-amber' : ''}">${p.lagMedian == null ? '–' : (oldEv ? '▲ ' : '') + fmt(p.lagMedian) + ' d'}</b><span class="f12 mute">Event to FDA · median</span></div></div></div>
    <div class="sec"><div class="hd">${q('decision', 'decision')}<h3>Decision</h3><span class="aside f12 mute3">${past ? 'Read-only' : 'Due 26 Dec'}</span></div>
      <div class="decide" role="group" aria-label="Decision">${['No action', 'Watch', 'To committee'].map(b => `<button class="btn" data-dec="${s.key}" aria-pressed="${!!(d && d.d === b)}"${past ? ' disabled' : ''}>${b}</button>`).join('')}</div></div>`;
};

function drugRows(fk, defs, field) {
  const grp = (name, ds) => { const o = {}; let n = 0; ds.forEach(d => { const p = FA.drugs[d][fk]; n += p.n; defs.forEach(([k]) => o[k] = (o[k] || 0) + p[field][k]); }); return { name, o, n }; };
  const rows = [grp('GLP-1 · 5 drugs', GLP1), grp('Opioid · 8 drugs', DRUGS.filter(d => !GLP1.includes(d)))].map(g => ({ ...g, cls: 1 }))
    .concat(DRUGS.map(d => ({ name: cap(d), o: FA.drugs[d][fk][field], n: FA.drugs[d][fk].n, d })));
  const k0 = defs[0][0], key2 = field === 'out' ? r => P(r.n - r.o.ns, r.n) + '%' : r => P(r.o.hcp, r.n) + '%';
  return rows.map(r => `<${r.d ? `a href="#drug/${r.d}"` : 'div'} class="srow${r.cls ? ' cls' : ''}"><span class="pl">${esc(r.name)}</span>${stack(r.o, r.n, defs, r.name)}<span class="pn">${fmt(r.n)}</span><span class="pn w6">${key2(r)}</span></${r.d ? 'a' : 'div'}>`).join('');
}
function batchList(D, drug) {
  const out = [];
  DRUGS.forEach(d => { if (drug && d !== drug) return; (FA.drugs[d].batchWeeks || []).forEach(b => { if (U.visW(b.week, D)) out.push({ ...b, drug: d }); }); });
  return out.sort((a, b) => b.n - a.n);
}
function renderSigTrends(V) {
  const D = V.D, fk = fileOn(D), el = $('s-trends');
  if (!fk) { el.innerHTML = `<div class="card"><div class="empty" style="padding:40px"><span class="f16 w6" style="color:var(--ink)">No FAERS file out by ${dmY(D)}</span><span class="f13">Q1 2026 file out ${dmY(PUB['2026q1'])}</span></div></div>`; return; }
  const tot = DRUGS.reduce((a, d) => a + FA.drugs[d][fk].n, 0), ppl = DRUGS.reduce((a, d) => a + FA.drugs[d][fk].people, 0);
  const sr = DRUGS.reduce((a, d) => a + ser(FA.drugs[d][fk]), 0);
  const bl = batchList(D), bt = bl.filter(b => b.batch);
  const series = FA.caseSeries.filter(g => g.keys.some(k => V.S.some(s => s.key === k))), sameDrug = g => new Set(g.keys.map(drugOf)).size === 1;
  const ser1 = series.filter(sameDrug), ser2 = series.filter(g => !sameDrug(g));
  const dupKeys = V.S.filter(s => cautionWhy(s).includes('Possible duplicates')).length;
  const merged = DRUGS.map(d => ({ d, p: FA.drugs[d][fk] })).filter(x => Math.round(x.p.senderShare) !== Math.round(x.p.rawShare)).sort((a, b) => (b.p.senderShare - b.p.rawShare) - (a.p.senderShare - a.p.rawShare));
  const sigM = V.S.map(s => ({ s, p: profOf(s.key, D) })).filter(x => x.p && Math.round(x.p.senderShare) - Math.round(x.p.rawShare) >= 10).sort((a, b) => (b.p.senderShare - b.p.rawShare) - (a.p.senderShare - a.p.rawShare)).slice(0, 5);
  el.innerHTML = `
  <div class="card"><div class="hd">${q('se-trends', 'side-effect trends')}<h2>FAERS reports · 13 drugs</h2>${pastTag('a', V)}<span class="aside f12 mute3">Reports, not patients · ${fileLab(fk)}</span></div>
    <div class="ctiles an6">
      <div><span class="l">Not on label</span><b>${V.S.length}</b><span class="s">${V.S.filter(s => acted(s.key, D)).length} FDA action</span></div>
      <div><span class="l">Reports</span><b>${fmt(tot)}</b><span class="s">primary population</span></div>
      <div><span class="l">People, estimate</span><b>≈ ${fmt(ppl)}</b><span class="s">${P(ppl, tot)}% of reports</span></div>
      <div><span class="l">Serious outcome</span><b>${P(sr, tot)}%</b><span class="s">any outcome code</span></div>
      <div><span class="l">Batch weeks</span><b class="${bt.length ? 'tx-amber' : ''}">${bt.length}</b><span class="s">one company · ${bl.length} spike weeks</span></div>
      <div><span class="l">Possible duplicates</span><b class="${dupKeys ? 'tx-amber' : ''}">${dupKeys}</b><span class="s">of ${V.S.length} · ${ser1.length} case series</span></div>
    </div></div>
  <div class="cols">
    <div class="card"><div class="hd">${q('se-serious', 'how bad by drug')}<h2>How bad · by drug</h2><span class="aside">${legd(OUT)}</span></div>
      <div class="anbody"><div class="srow hdr"><span></span><span></span><span class="pn">Reports</span><span class="pn">Serious</span></div>${drugRows(fk, OUT, 'out')}
      <p class="f12 mute3 anfoot">Death reported, cause unknown · opioid deaths often overdose or many drugs</p></div></div>
    <div class="card"><div class="hd">${q('se-reporter', 'who reports by drug')}<h2>Who reports · by drug</h2><span class="aside">${legd(REP)}</span></div>
      <div class="anbody"><div class="srow hdr"><span></span><span></span><span class="pn">Reports</span><span class="pn">Health prof.</span></div>${drugRows(fk, REP, 'rep')}
      <p class="f12 mute3 anfoot">High lawyer or consumer share: litigation or media reports</p></div></div>
  </div>
  <div class="card"><div class="hd">${q('se-batch', 'batch weeks')}<h2>Spike weeks · who sent them</h2><span class="aside f12 mute3">Week &gt; 3× median · known by ${dmY(D)}</span></div>
      <div class="body"><table><thead><tr><th>Drug</th><th>Week of</th><th class="num">Reports</th><th class="num">× median</th><th>One company</th><th>Top reactions</th></tr></thead><tbody>
      ${bl.map(b => `<tr class="click" onclick="location.hash='#drug/${b.drug}'"><td class="k">${cap(b.drug)}</td><td>${U.dm(b.week)}</td><td class="num">${fmt(b.n)}</td><td class="num">${b.x}×</td><td>${b.batch ? `<span class="st amber">▲ Batch · ${esc(tc(b.sender))} ${b.share}%</span>` : `<span class="f13">${esc(tc(b.sender))} ${b.share}%</span>`} <span class="f12 mute3">usual ${b.usual}%</span></td><td class="f12" style="min-width:320px">${b.terms.map(t => esc(t[0]) + ' ' + fmt(t[1])).join(' · ')}</td></tr>`).join('') || '<tr><td colspan="6" class="mute3">None</td></tr>'}
      </tbody></table></div></div>
  <div class="cols">
    <div class="card"><div class="hd">${q('se-dups', 'possible duplicates')}<h2>Possible duplicates</h2><span class="aside f12 mute3">≥ 50% of reports shared</span></div>
      <div class="anbody"><p class="f12 w6 mute" style="margin:0 0 4px">Case series · one drug</p>${ser1.map(g => `<div class="dgrp"><div class="f13 w6">${fmt(g.reports)} reports · ≈ ${fmt(g.people)} people</div><div class="f13">${g.keys.map(k => `<a href="#signals/${k}">${esc(sigName(k))}</a>`).join(' · ')}</div></div>`).join('') || '<p class="f13 mute">None</p>'}
      <p class="f12 w6 mute" style="margin:14px 0 4px">Same reports name 2 drugs</p>${ser2.map(g => `<div class="dgrp"><div class="f13">${g.keys.map(k => `<a href="#signals/${k}">${esc(sigName(k))} · ${cap(drugOf(k))}</a>`).join(' · ')} <span class="mute3">· ${fmt(g.reports)} reports</span></div></div>`).join('') || '<p class="f13 mute">None</p>'}</div></div>
    <div class="card"><div class="hd">${q('se-merge', 'company names merged')}<h2>One company · names merged</h2><span class="aside f12 mute3">Share of reports from the top company</span></div>
    <div><div class="body"><table><thead><tr><th>Drug</th><th>Top company</th><th class="num">Before</th><th class="num">Merged</th></tr></thead><tbody>
      ${merged.map(({ d, p }) => `<tr><td class="k">${cap(d)}</td><td class="f13">${esc(tc(p.sender))}</td><td class="num mute">${Math.round(p.rawShare)}%</td><td class="num w6">${Math.round(p.senderShare)}%</td></tr>`).join('') || '<tr><td colspan="4" class="mute3">No change</td></tr>'}</tbody></table></div>
    <div class="body" style="border-top:1px solid var(--line)"><table><thead><tr><th>Side effect</th><th class="num">Before</th><th class="num">Merged</th></tr></thead><tbody>
      ${sigM.map(({ s, p }) => `<tr class="click" onclick="location.hash='#signals/${s.key}'"><td class="k">${esc(nm(s))} <span class="f12 mute3">${cap(s.drug)}</span></td><td class="num mute">${Math.round(p.rawShare)}%</td><td class="num w6">${Math.round(p.senderShare)}%</td></tr>`).join('') || '<tr><td colspan="3" class="mute3">No change</td></tr>'}</tbody></table></div></div></div>
  </div>`;
}

/* ======================= DRUGS ======================= */
function wkBars(d, D) {
  const f = FA.drugs[d], w = f.weekly, mx = Math.max(1, ...w.filter((v, i) => U.visW(FA.weeks[i], D))), bw = 5, gp = 1.6, H = 26;
  const bset = new Set((f.batchWeeks || []).filter(b => b.batch).map(b => b.week));
  let s = `<svg viewBox="0 0 ${w.length * (bw + gp)} ${H}" class="wk13" role="img" aria-label="${cap(d)} reports per week, own scale">`;
  w.forEach((v, i) => { const wk = FA.weeks[i], x = i * (bw + gp);
    if (!U.visW(wk, D)) { s += `<rect x="${x}" y="${H - 2}" width="${bw}" height="2" fill="#EAECF0"/>`; return; }
    const h = v ? Math.max(1.5, v / mx * (H - 2)) : 1; s += `<rect x="${x}" y="${H - h}" width="${bw}" height="${h}" rx="1" fill="${bset.has(wk) ? '#DC6803' : '#1849A9'}"><title>${U.dm(wk)}: ${fmt(v)}${bset.has(wk) ? ' · batch' : ''}</title></rect>`; });
  return s + '</svg>';
}
function render13(sel, V) {
  const D = V.D, fk = fileOn(D), q2 = fk === 'all';
  $('d13').innerHTML = `<div class="card"><div class="hd">${q('d13', 'all 13 drugs')}<h2>All 13 drugs · FAERS</h2>${pastTag('a', V)}<span class="aside f12 mute3">Reports per week, own scale · amber = batch · ${fileLab(fk)}</span></div>
    <div class="body"><table class="t13"><thead><tr><th>Drug</th><th>Per week · Jan–Jun</th><th class="num">Q1</th><th class="num">Q2</th><th>Q2 vs Q1</th><th class="num">Serious</th><th class="num">Health prof.</th><th class="num">One company</th><th>Event to FDA</th></tr></thead><tbody>
    ${DRUGS.map(d => { const f = FA.drugs[d], p = fk ? f[fk] : null, a = f.q1.n, b = f.all.n - f.q1.n, ch = a ? Math.round((b - a) / a * 100) : null;
      const bq2 = (f.batchWeeks || []).some(x => x.batch && x.week >= '2026-03-30');
      return `<tr class="click${d === sel ? ' sel' : ''}" data-d13="${d}"><td class="k">${cap(d)} <span class="f12 mute3">${GLP1.includes(d) ? 'GLP-1' : 'Opioid'}</span></td><td>${fk ? wkBars(d, D) : '<span class="mute3">–</span>'}</td>
        <td class="num">${fk ? fmt(a) : '–'}</td><td class="num">${q2 ? fmt(b) : '–'}</td>
        <td>${q2 && ch != null ? `<span class="${ch >= 25 ? 'tx-amber w6' : ch <= -25 ? 'mute' : ''}">${ch > 0 ? '▲ +' : ch < 0 ? '▼ ' : ''}${ch}%</span>${bq2 ? ' <span class="st amber">Batch</span>' : ''}` : '<span class="mute3">–</span>'}</td>
        <td class="num">${p ? P(ser(p), p.n) + '%' : '–'}</td><td class="num">${p ? P(p.rep.hcp, p.n) + '%' : '–'}</td><td class="num">${p ? Math.round(p.senderShare) + '%' : '–'}</td>
        <td>${p && p.lagMedian != null ? (p.lagMedian > 365 ? `<span class="tx-amber">▲ ${fmt(p.lagMedian)} d</span>` : fmt(p.lagMedian) + ' d') : '–'}</td></tr>`; }).join('')}
    </tbody></table></div></div>`;
}
function drugProfile(d, V) {
  const D = V.D, fk = fileOn(D), f = FA.drugs[d];
  if (!fk) return `<div class="card"><div class="hd"><h3>Report profile</h3></div><p class="f13 mute" style="padding:12px 16px">No FAERS file out by ${dmY(D)}</p></div>`;
  const p = f[fk], ind = f.indication[fk], bl = batchList(D, d), nw = f.newQ2, q2 = fk === 'all';
  const indT = ind.withRow ? ind.top.map(([t, n]) => `<li><span>${esc(t)}</span><b>${P(n, ind.withRow)}%</b></li>`).join('') + `<li class="mute3"><span>Unknown indication</span><b>${P(ind.unknown, ind.withRow)}%</b></li>` : '';
  const nl = rows => rows.length ? `<ol class="tterms">${rows.map(([t, n, s, sh]) => `<li><span>${esc(t)}${sh >= 80 ? ` <span class="f12 tx-amber">▲ ${esc(tc(s))} ${sh}%</span>` : ''}</span><b>${fmt(n)}</b></li>`).join('')}</ol>` : '<p class="f13 mute3" style="padding:4px 16px">None</p>';
  return `<div class="card"><div class="hd">${q('d-profile', 'report profile')}<h3>Report profile · ${cap(d)}</h3>${pastTag('a', V)}<span class="aside f12 mute3">Reports, not patients · ${fileLab(fk)}</span></div>
    <div class="dprof"><div>
      <div class="prof"><span class="pl">Outcome</span>${stack(p.out, p.n, OUT, 'Outcome')}<span class="pn w6">${P(ser(p), p.n)}%</span>
      <span class="pl">Reporter</span>${stack(p.rep, p.n, REP, 'Reporter')}<span class="pn w6">${P(p.rep.hcp, p.n)}%</span></div>
      <div class="proflg">${legd(OUT)}${legd(REP)}</div>
      <div class="kvl" style="margin-top:12px"><span>Reports</span><b>${fmt(p.n)}</b><span>People, estimate</span><b>≈ ${fmt(p.people)}</b><span>One company</span><b>${Math.round(p.senderShare)}% · ${esc(tc(p.sender))}</b><span>Occurred in US</span><b>${Math.round(p.us)}%</b>
        <span>Event to FDA · median</span><b>${p.lagMedian == null ? '–' : (p.lagMedian > 365 ? '<span class="tx-amber">▲ Old events · </span>' : '') + fmt(p.lagMedian) + ' d'} <span class="f12 mute3">${Math.round(p.lagFilled)}% dated</span></b></div></div>
    <div><p class="f12 w6 mute" style="margin:0 0 4px">Used for · share of reports</p><ol class="tterms">${indT}</ol>
      <p class="f12 w6 mute" style="margin:12px 0 4px">Spike weeks</p>${bl.length ? bl.map(b => `<div class="f13" style="padding:2px 0">${U.dm(b.week)} · ${fmt(b.n)} reports · ${b.x}× ${b.batch ? `<span class="st amber">▲ Batch · ${esc(tc(b.sender))} ${b.share}%</span>` : `<span class="mute3">${esc(tc(b.sender))} ${b.share}%</span>`}</div>`).join('') : '<p class="f13 mute3">None</p>'}</div></div></div>
  ${q2 ? `<div class="card"><div class="hd">${q('d-new', 'new in Q2')}<h3>New in Q2 file · ${cap(d)}</h3><span class="aside f12 mute3">≥ 5 Q2 reports · 0 in Q1</span></div>
    <div class="cols" style="gap:0"><div style="border-right:1px solid var(--line)"><p class="f12 w6 mute" style="padding:10px 16px 0">Clinical · ${nw.clinical.count}</p>${nl(nw.clinical.top)}</div><div><p class="f12 w6 mute" style="padding:10px 16px 0">Product or use error · ${nw.product.count}</p>${nl(nw.product.top)}</div></div></div>` : ''}`;
}
window.renderDrug = function (d) {
  const V = view(ASOF), D = V.D;
  $('dlist').innerHTML = DRUGS.map(x => `<option value="${cap(x)}">`).join('');
  $('dchips').innerHTML = DRUGS.map(x => `<button class="btn sm" data-d="${x}" aria-pressed="${x === d}">${cap(x)}</button>`).join('');
  $('dq').value = d ? cap(d) : '';
  render13(d, V);
  const ans = $('dans'); if (!d || !DRUGS.includes(d)) { ans.innerHTML = ''; return; }
  const rs = V.R.filter(r => r.drug === d).map(r => RBYID[r.id] || { id: r.id, cls: r.cls, short: r.short, why: r.reasonCat }), ss = V.S.filter(s => s.drug === d);
  ans.innerHTML = `${V.past ? `<div class="pastnote">▲ Past view · ${dmY(D)} · recalls exact · side effects ${fileLab(fileOn(D))}</div>` : ''}
   <div class="card"><div class="hd"><h2>${cap(d)}</h2><span class="f13 mute">${GLP1.includes(d) ? 'GLP-1' : 'Opioid'} · formulary</span><span class="aside">${rs.some(r => r.cls === 1) ? '<span class="st red">● Class I recall</span>' : rs.length ? `<span class="st amber">▲ ${rs.length} recalls</span>` : '<span class="st green">✓ No recall</span>'}<span class="st plain">${ss.length} not on label</span><a class="btn sm" href="${dmSearch(d)}" target="_blank" rel="noopener">Labels ↗</a></span></div>
    <div class="cols" style="gap:0"><div style="border-right:1px solid var(--line)"><table><thead><tr><th>Recall · open${V.past ? ' then' : ''}</th><th>Class</th><th>Problem</th></tr></thead><tbody>${rs.map(r => `<tr class="click" onclick="location.hash='#recalls/${r.id}'"><td class="k">${esc(r.short)}</td><td>${stc(r.cls)}</td><td class="f13">${esc(r.why)}</td></tr>`).join('') || '<tr><td colspan="3" class="mute3">None</td></tr>'}</tbody></table></div>
    <div><table><thead><tr><th>Side effect</th><th class="num">≥ N×</th><th class="num">Reports</th><th class="num">≈ People</th></tr></thead><tbody>${ss.map(s => { const p = profOf(s.key, D); return `<tr class="click" onclick="location.hash='#signals/${s.key}'"><td class="k">${esc(nm(s))}${cautionWhy(s).includes('Possible duplicates') ? ' <span class="f12 tx-amber">▲ duplicates</span>' : ''}</td><td class="num">≥ ${s.x}×</td><td class="num">${fmt(s.n)}</td><td class="num">${p ? fmt(Math.min(p.people, s.n)) : '–'}</td></tr>`; }).join('') || '<tr><td colspan="4" class="mute3">None found</td></tr>'}</tbody></table></div></div></div>
   ${drugProfile(d, V)}${drugOverTime(d)}`;
  wireDrugOverTime(d);
};

/* ======================= REPORT ======================= */
window.renderReport = function () {
  const V = view(ASOF), D = V.D, ids = [...V.R.map(r => r.id), ...V.S.map(s => s.key)];
  const dec = id => (DECIDED[id] && DECIDED[id].day <= D) || (CASE_DONE_ISO[id] && CASE_DONE_ISO[id] <= D);
  const one = V.S.filter(s => { const p = profOf(s.key, D); return p && p.senderShare >= 50; }).length;
  const dup = V.S.filter(s => cautionWhy(s).includes('Possible duplicates')).length;
  $('rep-r').innerHTML = `<span>Open · 13 drugs</span><b>${V.all}</b><span>On formulary</span><b>${V.R.length}</b>${[1, 2, 3].map(c => `<span>${stc(c)}</span><b>${V.R.filter(r => r.cls === c).length}</b>`).join('')}<span>Decided</span><b>${V.R.filter(r => dec(r.id)).length} / ${V.R.length}</b><span>Past due</span><b>0</b>`;
  $('rep-s').innerHTML = `<span>For review</span><b>${V.S.length}</b><span>FDA action</span><b>${V.S.filter(s => acted(s.key, D)).length}</b><span>One company ≥ 50%</span><b>${one}</b><span>Possible duplicates</span><b>${dup}</b><span>Few reports</span><b>${V.S.filter(s => s.few).length}</b><span>To committee</span><b>${V.S.filter(s => DECIDED[s.key] && DECIDED[s.key].day <= D && DECIDED[s.key].d === 'To committee').length}</b><span>FAERS data</span><b>${fileLab(fileOn(D))}</b>`;
  const m = V.R.filter(r => r.cls === 1).map(r => [(RBYID[r.id] ? RBYID[r.id].short + ' · ' + RBYID[r.id].why : r.short), stc(1), `<a href="${fdaRecall(r.id)}" target="_blank" rel="noopener">${r.id} ↗</a>`]);
  const nai = V.S.find(s => s.key === NAION);
  if (nai && acted(NAION, D)) { const p = profOf(NAION, D); m.push([nm(nai) + ' · semaglutide · ' + fmt(nai.n) + ' reports, ≈ ' + fmt(Math.min(p.people, nai.n)) + ' people', '<span class="st amber">▲ FDA action</span>', `<a href="${FDA_ACTED[NAION].src}" target="_blank" rel="noopener">FDA action ↗</a> · <a href="#signals/${NAION}">FAERS ${fileLab(fileOn(D))} reports</a> · <a href="https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=semaglutide" target="_blank" rel="noopener">${nai.labels} labels searched ↗</a>`]); }
  m.push(['FAERS: signal, not causation', '<span class="st plain">Standard line</span>', 'Reports, not patients · no rates · <a href="https://www.fda.gov/drugs/surveillance/fdas-adverse-event-reporting-system-faers" target="_blank" rel="noopener">About FAERS ↗</a>']);
  $('minutes').innerHTML = m.map(x => `<tr><td class="k">${esc(x[0])}</td><td>${x[1]}</td><td class="f13">${x[2]}</td></tr>`).join('');
};

/* ---------- wiring ---------- */
['signals', 'drug', 'report'].forEach(n => { if (!DATE_SCREENS.includes(n)) DATE_SCREENS.push(n); });
document.addEventListener('click', e => {
  const v = e.target.closest('[data-sview]'); if (v) { SV = v.dataset.sview; store2.set('sview', SV); route(); return; }
  const r = e.target.closest('[data-d13]'); if (r) { location.hash = '#drug/' + r.dataset.d13; }
});

/* ---------- help ---------- */
const H = (k, g, t, s, l) => { HELP[k] = { g, t, s, l }; };
H('se-trends', 'Screens', 'Side-effect trends', 'FAERS figures for the 13 drugs, as of the chosen date.',
  `<p>Switch the Side effects screen to <b>Trends</b> (top right). Every figure counts <b>reports</b> sent to the FDA (FAERS), not patients, so there are no rates.</p>
   <p>A FAERS file counts only from the day it came out: before 28 Apr 2026 there is no data; from 28 Apr the Q1 2026 file; from 30 Jul the Q1 and Q2 files. The tag ≈ marks past views: a case later updated in the Q2 file is counted in Q2.</p>
   <ul><li><b>People, estimate</b>: reports with the same age, sex and country (and event date when given) are counted once. A report with a gap counts as one person.</li>
   <li><b>Serious outcome</b>: the report has any outcome code (death, hospital, life-threat, disability, birth defect, intervention, other serious).</li>
   <li><b>Batch weeks</b>: a week with over 3× the drug's usual volume where one company sent at least 80% of reports, and that share is 1.3× its usual share or the week is 5× the usual volume.</li></ul>`);
H('se-serious', 'Screens', 'How bad, by drug', 'Share of reports by worst outcome, per drug and per class.',
  `<p>Each bar splits a drug's reports by the worst outcome on the report: death, hospital or life-threat, other serious, or none stated. Click a drug to open its page.</p>
   <p><b>Death reported, cause unknown</b>: the outcome is what the reporter wrote. It is not a finding that the drug caused the death. Opioid deaths are often overdose or many drugs together.</p>
   <p>Classes differ in patients, illness and who reports, so the class rows are a profile, not a "safer class" claim.</p>`);
H('se-reporter', 'Screens', 'Who reports, by drug', 'Share of reports from health professionals, consumers and lawyers.',
  `<p>From the reporter field: doctor, pharmacist or other health professional; consumer; lawyer; or not stated (common for company reports).</p>
   <p>A high lawyer or consumer share often means <b>stimulated reporting</b>: lawsuits or news raise reports without more harm. Dulaglutide has 26% lawyer reports.</p>`);
H('se-batch', 'Screens', 'Spike weeks, who sent them', 'Weeks with unusual volume, and whether one company sent most of them.',
  `<p>A spike week has over 3× the drug's median weekly reports and at least 50 reports. It is marked <b>Batch</b> when one company sent at least 80% of that week and either that is 1.3× its usual share or the week is 5× the usual volume (a maker that always sends most reports). A batch is usually a company clearing a backlog, not new harm.</p>
   <p>Known batches: semaglutide 20 and 27 Apr (Novo Nordisk), liraglutide 16 Feb (Novo Nordisk), fentanyl 8 Jun (Mylan, 244 reports of one reaction).</p>`);
H('se-dups', 'Screens', 'Possible duplicates', 'Side effects that may come from a few people reported many times.',
  `<p>Two signs: the estimated people count is half the reports or less, or this side effect shares at least half its reports with another one on the list (one case series listing several reactions).</p>
   <p>Shared reports across two drugs (for example semaglutide and dulaglutide cyclic vomiting) are reports that name both drugs: read them as one finding, but they are not counted as duplicates.</p>
   <p>Example: tramadol polyarthritis, inflammatory marker and electric shock sensation are the same 10 reports, about 3 people. Read them as one finding.</p>
   <p>The people estimate is a heuristic: blanks can merge strangers, and a typo can split one person.</p>`);
H('se-merge', 'Screens', 'One company, names merged', 'Company names are merged before the top-company share is worked out.',
  `<p>FAERS stores the sender name as typed, so one company can appear twice ("ELI LILLY AND CO", "ELI LILLY AND COMPANY"; "NOVO NORDISK", "NOVO NORDISK A/S"). Names are merged by dropping legal words (Inc, LLC, A/S, Company, Pharmaceuticals). This raised the semaglutide NAION top-company share from 68% to 96%.</p>
   <p>For a brand drug a 90% share is normal (the maker reports). It matters when a side effect's share is far above the drug's usual share.</p>`);
H('se-profile', 'Screens', 'How bad, who reports', 'Outcome and reporter mix for this side effect, next to the drug overall.',
  `<p>Top bar of each pair: reports for this side effect. Lower bar: all reports for the drug, as a baseline. A side effect that is much more serious, or reported mostly by one group, than the drug overall is worth a closer look.</p>`);
H('d13', 'Screens', 'All 13 drugs', 'One row per drug: weekly reports, Q1 vs Q2, seriousness, reporters.',
  `<p>Each small chart uses its own scale (tirzepatide has 38,259 reports, exenatide 17). Amber weeks are batches from one company. The scale covers the weeks known on the chosen date, so it changes once, when the Q2 file comes out (30 Jul). <b>Q2 vs Q1</b> compares the two FAERS files; a batch can make a drug look like it is rising.</p>
   <p><b>Event to FDA</b>: median days from the event to the FDA receiving the report, where the event date is given. Over a year (▲) means the reports describe the past, not this quarter.</p>`);
H('d-profile', 'Screens', 'Report profile', 'For one drug: outcome, reporter, top company, what it was used for, spike weeks.',
  `<p><b>Used for</b> comes from the indication on the report for this drug. "Unknown indication" is common. A side effect that matches the illness treated (for example diabetic decompensation on a diabetes drug) may be the disease, not the drug.</p>`);
H('d-new', 'Screens', 'New in Q2 file', 'Reactions with 5 or more Q2 reports and none in Q1.',
  `<p>Split into clinical reactions and product or use errors (keyword groups). A ▲ marks a term where one company sent 80% or more of the reports, often a batch.</p>`);
H('pv-caveats', 'FAQ', 'Reading FAERS numbers', 'Short labels used on screen and what each means.',
  `<table class="aib-x"><thead><tr><th>Label</th><th>Meaning</th></tr></thead><tbody>
   <tr><td>Reports, not patients</td><td>FAERS counts reports sent to the FDA. No count of people taking the drug, so no rate.</td></tr>
   <tr><td>Vs other drugs, not risk</td><td>"≥ N×" compares with all other FAERS reports. Not proof the drug caused it.</td></tr>
   <tr><td>Received, not happened</td><td>Dates are when the FDA got the report. Batches and news raise counts.</td></tr>
   <tr><td>Possible duplicates</td><td>Same age, sex, country, event date. Estimate only.</td></tr>
   <tr><td>Batch · one company</td><td>One company sent most reports that week.</td></tr>
   <tr><td>Death reported, cause unknown</td><td>Outcome on the report, not assessed as drug-caused.</td></tr>
   <tr><td>FAERS: signal, not causation</td><td>Standard line for committee minutes.</td></tr></tbody></table>`);
if (window.HELP_ORDER) { const O = window.HELP_ORDER, at = O.indexOf('signals'); ['se-trends', 'se-profile', 'se-dups', 'se-merge', 'se-serious', 'se-reporter', 'se-batch'].forEach((k, i) => { if (!O.includes(k)) O.splice(at + 1 + i, 0, k); }); ['d13', 'd-profile', 'd-new'].forEach(k => { if (!O.includes(k)) O.splice(O.indexOf('lookup') + 1, 0, k); }); if (!O.includes('pv-caveats')) O.push('pv-caveats'); }
route();
})();
