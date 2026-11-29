/* Design E · detailed Help guide.
   Merged into index.html's HELP object:  HELP[k] = {...HELP[k], ...HELP_GUIDE[k]}
   For keys that already exist in HELP, this file sets g (group), l (long text) and shots only, so the
   popover title and one-line summary (t, s) stay owned by index.html. New keys also carry t and s.
   Figures read window.HELP_SHOTS (help-shots/shots.js, written by tools/help_shots/shoot.js), so load
   that file first. Every value quoted below was read from the rendered prototype on 27 Nov 2026
   (prototype "today" = Thu 26 Nov 2026, fresh browser state). Re-check after data changes. */
(function () {
  'use strict';
  const SHOTS = (window.HELP_SHOTS && window.HELP_SHOTS.shots) || {};
  const FW = 1440, FH = 900;

  /* ---------- names used for "Related" links (index.html owns the real titles) ---------- */
  const NAME = {
    start: '5-minute demo walkthrough', 'start-map': 'Which screen answers which question', 'start-day': 'A normal morning, a normal month',
    overview: 'Overview', status: 'Status block', kpis: 'Key numbers', grid: 'Formulary grid', highlights: 'Highlights', trend: 'Recall trend',
    rail: 'Left rail and badges', topbar: 'Top bar', qhelp: 'The ? buttons and this guide',
    queue: 'Queue bar', recalls: 'Recalls', 'fda-record': 'FDA record', match: 'Formulary match', checklist: 'Checklist',
    signals: 'Side effects not on label', 'over-time': 'Reports over time', 'label-check': 'Label check', caution: 'Read with care', decision: 'Decision',
    since: 'Changes', reopen: 'Cases to re-open', timeline: 'Changes feed', tl: 'Timeline screen', 'tl-asof': 'As-of date', 'tl-chart': 'Reports and recalls by week',
    'tl-week': 'Selected week', 'tl-spikes': 'Spikes', 'tl-drugs': 'Report rate by drug',
    lookup: 'Drugs', 'add-drug': 'Add drug', 'rep-recalls': 'Report: recalls', 'rep-signals': 'Report: side effects', minutes: 'Lines for the minutes',
    'cost-sum': 'Cost summary', 'ai-cost': 'AI label reader cost', loads: 'Loads', pipes: 'Pipelines, all loads', savings: 'Savings', 'cost-map': 'Pipeline map', 'load-pipes': 'Pipelines in this load',
    sources: 'Sources', audit: 'Decision history',
    'faq-class': 'What is a Class I recall?', 'faq-times': 'What does "≥ 29×" mean?', 'faq-label': 'Why "not on label"?', 'faq-read': 'What clears a badge?',
    'faq-load': 'How often does data load?', 'faq-cost': 'What does a load cost?', 'faq-add': 'Can a drug be added?',
    'g-formulary': 'Formulary', 'g-opioid': 'Opioid · GLP-1', 'g-cs': 'Compute-seconds', 'g-inc': 'Change-aware · full rebuild', 'g-nc': 'NAION',
  };

  /* ---------- helpers ---------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const v = s => `<b class="v">${s}</b>`;                // a value exactly as it shows on screen
  const ui = s => `<span class="hg-ui">${s}</span>`;      // a button or label on screen
  const H = t => `<h3>${t}</h3>`;
  const tip = (t, b) => `<div class="hg-tip"><b>${t}</b><p>${b}</p></div>`;
  const note = (t, b) => `<div class="hg-note"><b>${t}</b><p>${b}</p></div>`;
  const warn = (t, b) => `<div class="hg-warn"><b>${t}</b><p>${b}</p></div>`;
  const ex = (b, t = 'Worked example') => `<div class="hg-ex"><b>${t}</b>${b}</div>`;
  const rel = (...ks) => H('Related') + `<div class="hg-rel">${ks.map(k => `<a href="#help/${esc(k)}">${NAME[k] ? esc(NAME[k]) : '@@' + k + '@@'}</a>`).join('')}</div>`;
  const go = (hash, label, pri) => `<a class="hg-go${pri ? ' pri' : ''}" href="${esc(hash)}">${label}</a>`;
  const tourBtn = `<button class="hg-go pri" type="button" data-act="tour">▶ Start the live tour</button>`;

  /* fig(shot, items, opts): screenshot + numbered callouts + "what each part means".
     items: [[calloutId, title, description], ...]; numbers follow the order of items.
     opts.crop: 'full' | 'auto' (default for subsets) | [x,y,w,h] in the 1440×900 frame.
     opts.parts: false hides the list (walkthrough steps explain in text). */
  function fig(shotId, items, o = {}) {
    const s = SHOTS[shotId];
    const list = items.map(([id, t, d], i) => ({ n: i + 1 + (o.start || 0), id, t, d, c: s && s.callouts.find(c => c.id === id && c.box) }));
    const partsHtml = o.parts === false ? '' : (o.head === '' ? '' : H(o.head || 'What each part means')) +
      `<ol class="hg-parts">${list.map(p => `<li><span class="hg-n">${p.n}</span><div><b>${p.t}</b>${p.d ? `<span class="d">${p.d}</span>` : ''}</div></li>`).join('')}</ol>`;
    if (!s) return `<p class="hg-note"><b>Screenshot</b>Not captured yet. Run <code>node tools/help_shots/shoot.js</code>.</p>` + partsHtml;
    const found = list.filter(p => p.c);
    let crop = o.crop || (o.full ? 'full' : 'auto');
    if (crop === 'full' || !found.length) crop = [0, 0, FW, FH];
    else if (crop === 'auto') {
      let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9;
      found.forEach(p => { const b = p.c.box, L = (p.c.len || 24) + 34;
        let a = b.x, bb = b.y, c = b.x + b.w, d = b.y + b.h;
        if (p.c.side === 'left') a -= L * 1.3; if (p.c.side === 'right') c += L * 1.3; if (p.c.side === 'top') bb -= L * 1.3; if (p.c.side === 'bottom') d += L * 1.3;
        x1 = Math.min(x1, a); y1 = Math.min(y1, bb); x2 = Math.max(x2, c); y2 = Math.max(y2, d); });
      x1 -= 28; y1 -= 28; x2 += 28; y2 += 28;
      let w = x2 - x1, h = y2 - y1;
      const minW = o.minW || 680; if (w < minW) { x1 -= (minW - w) / 2; w = minW; }
      const minH = w * (o.minAr || .34); if (h < minH) { y1 -= (minH - h) / 2; h = minH; }
      if (w > FW * .86) { x1 = 0; w = FW; } if (h > FH * .86) { y1 = 0; h = FH; }
      w = Math.min(w, FW); h = Math.min(h, FH);
      x1 = Math.max(0, Math.min(x1, FW - w)); y1 = Math.max(0, Math.min(y1, FH - h));
      crop = [x1, y1, w, h].map(Math.round);
    }
    const [cx, cy, cw, ch] = crop, P = (val, base) => (val / base * 100).toFixed(3) + '%';
    const rot = { right: 0, bottom: 90, left: 180, top: -90 };
    let ov = '';
    found.forEach(p => {
      const b0 = p.c.box, bxa = Math.max(b0.x, cx + 2), bya = Math.max(b0.y, cy + 2), bxb = Math.min(b0.x + b0.w, cx + cw - 2), byb = Math.min(b0.y + b0.h, cy + ch - 2);
      if (bxb <= bxa || byb <= bya) return;           // target outside this crop
      const b = { x: bxa, y: bya, w: bxb - bxa, h: byb - bya }, pad = p.c.pad == null ? 4 : p.c.pad, side = p.c.side || 'right', len = p.c.len || 24, pos = p.c.pos == null ? .5 : p.c.pos;
      const bx = b.x - cx, by = b.y - cy;
      ov += `<div class="hg-hi" style="left:calc(${P(bx, cw)} - ${pad}px);top:calc(${P(by, ch)} - ${pad}px);width:calc(${P(b.w, cw)} + ${2 * pad}px);height:calc(${P(b.h, ch)} + ${2 * pad}px)"></div>`;
      let ax, ay, ox = 0, oy = 0; const G = len + 15;
      if (side === 'right') { ax = `calc(${P(bx + b.w, cw)} + ${pad + 2}px)`; ay = P(by + b.h * pos, ch); ox = G; }
      if (side === 'left') { ax = `calc(${P(bx, cw)} - ${pad + 2}px)`; ay = P(by + b.h * pos, ch); ox = -G; }
      if (side === 'top') { ax = P(bx + b.w * pos, cw); ay = `calc(${P(by, ch)} - ${pad + 2}px)`; oy = -G; }
      if (side === 'bottom') { ax = P(bx + b.w * pos, cw); ay = `calc(${P(by + b.h, ch)} + ${pad + 2}px)`; oy = G; }
      ov += `<div class="hg-co" style="left:${ax};top:${ay}"><i class="hg-stem" style="width:${len}px;transform:rotate(${rot[side]}deg)"></i><span class="hg-num" style="left:${ox}px;top:${oy}px" aria-hidden="true">${p.n}</span></div>`;
    });
    // round 6 (N-09): no loading="lazy": inside the sandboxed app frame lazy images in cropped figures never load
    const img = `<img src="${esc(s.src)}" alt="${esc(o.alt || ('Screenshot: ' + s.title))}" decoding="async" style="width:${P(FW, cw)};left:${P(-cx, cw)};top:${P(-cy, ch)}">`;
    return `<figure class="hg-fig" style="--ar:${(cw / ch).toFixed(3)}"><div class="hg-stage"><div class="hg-crop" style="aspect-ratio:${cw} / ${ch}">${img}</div><div class="hg-ov">${ov}</div></div>
      <figcaption><span>${esc(o.caption || s.title)}${found.length < list.length ? ' · some parts not on screen' : ''}</span><button type="button" class="hg-zoom" data-act="zoom">Enlarge</button><a href="${esc(s.hash)}">Open this screen →</a></figcaption></figure>` + partsHtml;
  }
  /* multi(shot, [[items, opts], ...]): several crops of one screenshot, numbered on, one parts list. */
  function multi(shotId, groups, o = {}) {
    let n = 0, out = '', all = [];
    groups.forEach(([items, go2]) => { out += fig((go2 && go2.shot) || shotId, items, Object.assign({}, go2 || {}, { start: n, parts: false })); n += items.length; all = all.concat(items); });
    return out + (o.head === '' ? '' : H(o.head || 'What each part means')) + `<ol class="hg-parts">${all.map(([, t, d], i) => `<li><span class="hg-n">${i + 1}</span><div><b>${t}</b>${d ? `<span class="d">${d}</span>` : ''}</div></li>`).join('')}</ol>`;
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelectorAll('.hg-fig.big').forEach(f => f.classList.remove('big')); });
  document.addEventListener('click', e => { const f = e.target.closest('.hg-fig.big'); if (f && !e.target.closest('.hg-stage,figcaption')) f.classList.remove('big'); });

  const step = (title, time, body) => `<li><div class="hg-sh"><b>${title}</b><span class="hg-time">${time}</span></div>${body}</li>`;
  const dl = rows => `<dl>${rows.map(([k, val]) => `<dt>${k}</dt><dd>${val}</dd>`).join('')}</dl>`;

  /* =====================================================================================
     START HERE
     ===================================================================================== */
  const G = {};
  G.start = { g: 'Start here', t: '5-minute demo walkthrough', s: 'Ten steps, in order: the morning queue first, cost and help last.', shots: ['overview', 'chrome', 'recalls', 'recalls-decided', 'signals', 'drug', 'cost-load'],
    l: `<p class="hg-lead">This is the path to take the first time you open the tool, or when you show it to someone. It answers the safety officer's three morning questions in order, then shows what the data costs to run.</p>
    <div class="hg-actions">${tourBtn}${go('#overview', 'Go to Overview')}</div>
    ${note('Before you start', `Today here is ${v('{{today}}')}: the real date inside the app, the 26 Nov 2026 snapshot day in the standalone prototype. Decisions and "read" marks are saved only in this browser (practice only in the app). Numbers marked like ${v('this')} are read from the data when Help opens; a few walkthrough numbers are from the 26 Nov snapshot.`)}
    <ol class="hg-steps">
    ${step('Read the status block on Overview', '0:00 – 0:30', dl([
      ['Click', `${ui('Overview')} in the dark rail on the left. It is also the start screen.`],
      ['You see', `A red block: ${v('2')} ${v('Class I recalls open')}, with one chip per product: ${v('Morphine 2 mg/mL syringe (Simplist) D-0788-2026')} and ${v('Fentanyl 25 mcg/h patch (Alvogen) D-0245-2025')}.`],
      ['It means', 'Two recalled products match drugs on the hospital list, and both are the most serious class. Each needs a stock check today. The block turns green when none is open.']]) +
      fig('overview', [['status', 'Status block'], ['chips', 'One chip per recalled product']], { parts: false, minW: 760 }))}
    ${step('Check the red badges in the rail', '0:30 – 1:00', dl([
      ['Look at', 'The small red numbers on the rail icons.'],
      ['You see', `${v('Overview 4')}, ${v('Recalls 2')}, ${v('Side effects 1')}, ${v('Changes 1')}.`],
      ['It means', 'A badge counts urgent items nobody has opened yet. Overview adds them up (2 + 1 + 1 = 4). Opening an item clears it from the count.']]) +
      fig('chrome', [['badge', 'Recalls badge: 2 urgent recalls not opened'], ['rail', 'The rail: one icon per screen']], { parts: false, crop: [0, 60, 700, 420] }))}
    ${step('Open the Recalls queue', '1:00 – 1:30', dl([
      ['Click', `${ui('Recalls')} in the rail, or the badge.`],
      ['You see', `The queue bar (${v('Unread')}, ${v('Reviewed today')}, ${v('Decided 1 / 25')}) and the list grouped by class: ${v('● Class I · 2 · Due today')}, ${v('▲ Class II · 19 · Due {{due2}}')}, ${v('Class III · 4 · Due {{due3}}')}.`],
      ['It means', 'All 25 active FDA recalls that match a formulary product, most serious first. A red dot marks an unread urgent item.']]) +
      fig('recalls', [['qbar', 'Unread count'], ['group', 'Class I group, due today'], ['unread', 'Red dot = not opened yet']], { parts: false }))}
    ${step('Open recall D-0788-2026 and read the FDA record', '1:30 – 2:30', dl([
      ['Click', `The first row, ${v('Morphine 2 mg/mL syringe (Simplist)')}.`],
      ['You see', `The FDA's own text. Problem: ${v('Labelled morphine, holds hydromorphone (Dilaudid) 0.5 mg/0.5 mL')}. Started ${v('4 Aug 2026')}, reported ${v('26 Aug 2026')}, quantity ${v('625,500 syringes')}, FDA status ${v('Ongoing')}. ${ui('Source ↗')} opens the record on the FDA site.`],
      ['It means', 'Syringes labelled as morphine may hold a different opioid (Dilaudid is hydromorphone). This is a mix-up that could cause serious harm, which is why it is Class I.']]) +
      fig('recalls', [['record', 'FDA record, word for word'], ['source', 'Source link to the FDA'], ['match', 'Which formulary drug it matched']], { parts: false }))}
    ${step('Record a decision', '2:30 – 3:00', dl([
      ['Click', `One of ${ui('Affects stock')}, ${ui('No match')} or ${ui("Can't tell yet")}. For the demo, pick ${ui('Affects stock')}.`],
      ['You see', `The button turns blue, a message ${v('Reviewed · Affects stock')} appears, ${v('Reviewed today')} goes from 0 to 1, and the row shows the decision.`],
      ['It means', 'The decision is saved with a time and a person, so the trail can be checked later. You can change it by clicking another button.']]) +
      fig('recalls-decided', [['pressed', 'The chosen decision'], ['reviewed', 'Reviewed today: 1'], ['toast', 'Confirmation message']], { parts: false, crop: [180, 50, 1260, 850] }))}
    ${step('Go to Side effects not on label', '3:00 – 3:30', dl([
      ['Click', `${ui('Side effects')} in the rail.`],
      ['You see', `Two groups: ${v('▲ FDA action · 1')} on top and ${v('Quarterly review · 35')} below. Each row shows ${v('≥ N×')} and the number of FDA reports.`],
      ['It means', 'These are reactions reported much more often than expected for a drug, and not found on its label. The FDA has already acted on one, so it comes first.']]) +
      fig('signals', [['fdagroup', 'FDA action: read first'], ['quarterly', 'The rest: quarterly review']], { parts: false }))}
    ${step('Open the NAION item', '3:30 – 4:15', dl([
      ['Click', `${v('Eye nerve damage (NAION)')} at the top of the list.`],
      ['You see', `${v('▲ FDA requires label change · 9 Nov')}. ${v('≥ {{naionX}}×')} more than expected, ${v('{{naionN}}')} FDA reports, ${v('{{naionShare}}%')} from one company (usual ${v('{{naionUsual}}%')}, so no ⓘ for that). Label check: ${v('3')} labels searched, ${v('Not found')} by word search, ${v('3 read')} by the AI reader.`],
      ['It means', `Semaglutide is reported with sudden eye-nerve damage at least ${v('{{naionX}}')} times more often than expected. The FDA required a label change on 9 Nov; the newest label the tool holds (3 Nov) is older, so the label does not mention it yet. One company sending most reports is normal for a brand drug and is not a flag here. Read with care: ${v('{{naionCare}}')}.`]]) +
      fig('signals', [['figs', 'How strong, how many'], ['labelcheck', 'Label searched: not found'], ['care', 'Reasons to read with care']], { parts: false }))}
    ${step('Look up one drug', '4:15 – 4:35', dl([
      ['Click', `${ui('Drugs')} in the rail. Morphine opens by default; any chip picks another drug.`],
      ['You see', `${v('● Class I recall')}, ${v('3 not on label')}, 4 recalls and 3 side effects in two tables.`],
      ['It means', 'Everything about one drug on one page. Each row opens the full item.']]) +
      fig('drug', [['head', 'Drug summary'], ['recalls', 'Its recalls'], ['effects', 'Its side effects not on label']], { parts: false }))}
    ${step('See what the data costs', '4:35 – 4:55', dl([
      ['Click', `${ui('Cost')} in the rail, then ${ui('Map')} under ${v('Costliest load')}.`],
      ['You see', `${v('≈ 8,343')} compute-seconds over ${v('75 loads')} since 4 Nov. The costliest load, ${v('4 Nov 12:06')}, used ${v('≈ 401')}: one pipeline, ${v('Side-effect reports: pull')}, 100% of that load.`],
      ['It means', 'Compute-seconds are the computer time the data platform charged. The map shows which step of the data flow ran and how much it cost.']]) +
      fig('cost-load', [['facts', 'Load totals'], ['node', 'The pipeline that ran']], { parts: false }))}
    ${step('Know where help lives', '4:55 – 5:00', dl([
      ['Click', `Any ${ui('?')} next to a heading.`],
      ['You see', `A short note and ${ui('Learn more →')}, which opens the full entry in this guide.`],
      ['It means', 'Every panel explains itself in one or two lines; the guide has the detail, examples and screenshots.']]) +
      fig('chrome', [['q', 'The ? button'], ['learn', 'Learn more → opens this guide']], { parts: false }))}
    </ol>
    ${tip('After the demo', `To start fresh, clear this site's data in the browser (or open a private window). The red badges and decisions come back to the state shown above.`)}
    ${rel('start-map', 'start-day', 'overview', 'recalls', 'signals', 'cost-sum')}` };

  G['start-map'] = { g: 'Start here', t: 'Which screen answers which question', s: 'A map from each question to the screen and panel that answers it.',
    l: `<p class="hg-lead">The tool is built around three questions a hospital pharmacy safety officer asks each morning, plus two a manager asks each month. Each question has one home screen.</p>
    ${H('The morning questions')}
    <table class="hg-tab"><thead><tr><th>Question</th><th>Go to</th><th>Look at</th><th>Today's answer</th></tr></thead><tbody>
      <tr><td>Which drugs have an active recall?</td><td><a href="#recalls">Recalls</a></td><td>Status block on Overview, then the queue</td><td>${v('25')} on the formulary, ${v('2')} Class I</td></tr>
      <tr><td>Which drugs have side effects reported that the label does not mention?</td><td><a href="#signals">Side effects</a></td><td>"FDA action" group first</td><td>${v('36')} items across ${v('12 of 13')} drugs, ${v('1')} with FDA action</td></tr>
      <tr><td>What has changed since yesterday?</td><td><a href="#changes">Changes</a></td><td>"Since last data pull"</td><td>${v('+1')} tramadol label on ${v('10 Nov')}</td></tr>
    </tbody></table>
    ${H('The manager questions')}
    <table class="hg-tab"><thead><tr><th>Question</th><th>Go to</th><th>Look at</th></tr></thead><tbody>
      <tr><td>What do I take to the committee this month?</td><td><a href="#report">Report</a></td><td>"Lines for the minutes" · Print / PDF</td></tr>
      <tr><td>Is the data fresh, and what does it cost?</td><td><a href="#sources">Sources</a> · <a href="#cost">Cost</a></td><td>Overdue tags · Cost summary tiles</td></tr>
      <tr><td>Can I trust a flag?</td><td>The item itself</td><td>FDA record / Label check / Read with care, each with a source link</td></tr>
    </tbody></table>
    ${H('The screens, top to bottom of the rail')}
    <dl class="hg-dl">
      <dt>Overview</dt><dd>Today at a glance. Start here every time.</dd>
      <dt>Recalls</dt><dd>The work queue for recalls. One decision per item.</dd>
      <dt>Side effects</dt><dd>The work queue for side effects not on the label.</dd>
      <dt>Changes</dt><dd>What the newest data pull added, and closed cases that need a second look.</dd>
      <dt>Timeline</dt><dd>Look back to any date: what was open, what was reported, which weeks spiked.</dd>
      <dt>Drugs</dt><dd>Everything about one drug. Also where a drug is added.</dd>
      <dt>Report</dt><dd>Month figures and lines for the committee minutes.</dd>
      <dt>Cost</dt><dd>Computer time used by each data load and each pipeline.</dd>
      <dt>Sources</dt><dd>The public data sources, when each last loaded, and the decision history.</dd>
      <dt>Help</dt><dd>This guide.</dd>
    </dl>
    ${tip('Trust rule', 'Every flag in the tool links back to its source: the FDA recall record, the FDA report counts, or the drug label on DailyMed. If you cannot find the source of a number, that is a bug.')}
    ${rel('start', 'start-day', 'rail', 'qhelp')}` };

  G['start-day'] = { g: 'Start here', t: 'A normal morning, a normal month', s: 'Routines for the safety officer (daily) and the manager (monthly).',
    l: `<p class="hg-lead">Once the demo is done, these are the routines the tool is designed for.</p>
    ${H('Safety officer · every morning · about 10 minutes')}
    <ol>
      <li><b>Overview.</b> Red status block? Open each product chip. Green? Go on.</li>
      <li><b>Follow the badges.</b> Recalls first, then Side effects, then Changes. Each badge drops as you open items.</li>
      <li><b>Decide each Class I recall today.</b> Check shelves for the product, strength, form and lot. Set ${ui('Affects stock')}, ${ui('No match')} or ${ui("Can't tell yet")}.</li>
      <li><b>Class II by its due date</b> (${v('{{due2}}')} here, 7 days), Class III by ${v('{{due3}}')} (30 days).</li>
      <li><b>Side effects with an FDA action:</b> read the label check and the read-with-care flags, then set ${ui('No action')}, ${ui('Watch')} or ${ui('To committee')}.</li>
      <li><b>Glance at the top bar.</b> An amber "Newest data pull" chip means the data is older than its usual cycle.</li>
    </ol>
    ${H('Manager · once a month · about 5 minutes')}
    <ol>
      <li><b>Report.</b> Check ${v('Decided')} against the total and that ${v('Past due')} is ${v('0')}.</li>
      <li><b>Print the minutes</b> with ${ui('Print / PDF')}. Each line carries its source.</li>
      <li><b>Sources.</b> Any source overdue? Today ${v('2 of 4')} are.</li>
      <li><b>Cost.</b> Compare ${v('Last load')} with ${v('Since 4 Nov')}; open the map of any load tagged ${v('▲ Top cost')}.</li>
    </ol>
    ${rel('start', 'start-map', 'queue', 'minutes', 'sources', 'cost-sum')}` };

  /* =====================================================================================
     SCREENS · Overview
     ===================================================================================== */
  G.overview = { g: 'Screens', shots: ['overview'],
    l: `${H('What it is')}<p>The start screen. It answers "is anything urgent today?" in one look, then gives the numbers and the per-drug picture behind it. Nothing on it is typed by hand: every label and number is computed from the data at each load.</p>
    ${multi('overview', [[[
      ['status', 'Status block', `Open Class I recalls on the formulary. Today ${v('2')}, so the block is red with ${v('● Due today')}.`],
      ['chips', 'Product chips', 'One chip per Class I product, with its FDA recall number. Click a chip to open that recall.'],
      ['kpis', 'Key numbers', `Four counts, each a link: ${v('25')} recalls on formulary, ${v('36')} not on label, ${v('0')} reviewed today, data pulled ${v('16 d')} ago.`],
      ['kpi-age', 'Data pulled', `Days since the newest load of new source data. Amber with ${v('▲ 2 sources overdue')} when a source is late.`],
    ], { crop: [60, 0, 1380, 300], caption: 'Overview · top row' }], [[
      ['legend', 'Legend', 'The symbols used in the grid: ● Class I, ▲ Class II, plain Class III, ⓘ read with care.'],
      ['grid', 'Formulary grid', 'One row per drug on the hospital list. A red left edge marks a drug with a Class I recall. Click a row to open the drug.'],
      ['highlights', 'Highlights', 'Short facts found by fixed rules at each load, such as the drug with most recalls. Each tile links to its list.'],
      ['trend', 'Recall trend', 'Formulary recalls by the month the FDA reported them, Dec 2025 – Nov 2026.'],
    ], { crop: [0, 220, 1440, 680], caption: 'Overview · grid and highlights' }]])}
    ${H('Worked example')}${ex(`<p>Read the Fentanyl row from left to right: ${v('● 1 Class I')} recall, top side effect not on label ${v('{{fentTop}}')}, next step ${v('● Check stock · today')}. Translation: one serious recall needs a shelf check today; separately, the side-effect cell is a screening hit to review, not proof of harm. When every row of a drug carries a read-with-care mark, the cell says ${v('No clear item · N to read with care')} and shows no ≥ N× number.</p>`)}
    ${H('What to do next')}<ul><li>Red status block → click each product chip and decide it on Recalls.</li><li>Any red badge in the rail → open that screen.</li><li>Otherwise scan the grid's "Next step" column for the nearest due date.</li></ul>
    ${rel('status', 'kpis', 'grid', 'highlights', 'trend', 'rail')}` };

  G.status = { g: 'Screens', shots: ['overview'],
    l: `${H('What it is')}<p>The single most important answer on the screen: how many of the most serious recalls (Class I) are open for products on the hospital's list.</p>
    ${fig('overview', [['status', 'The block', `Red edge and ${v('● Due today')} while any Class I recall is open; green with ✓ when none is.`], ['chips', 'Product chips', 'Product name as the FDA wrote it, shortened, plus the recall number. Click to open.']], { minW: 760 })}
    ${ex(`<p>Today: ${v('2 Class I recalls open')}. Chip 1: ${v('Morphine 2 mg/mL syringe (Simplist) · D-0788-2026')}, a label mix-up. Chip 2: ${v('Fentanyl 25 mcg/h patch (Alvogen) · D-0245-2025')}, patches may be stuck together in one pouch. Both are due today.</p>`)}
    ${note('How it is built', 'Rule S1: count active Class I recalls that match a formulary product. Deciding a recall does not remove it from the block; the block follows the FDA status. It turns green when the FDA ends the recall or the product leaves the formulary.')}
    ${H('What to do next')}<p>Click each chip, check the shelves, and set a decision. ${go('#recalls/D-0788-2026', 'Open D-0788-2026')}</p>
    ${rel('recalls', 'fda-record', 'decision', 'faq-class')}` };

  G.kpis = { g: 'Screens', shots: ['overview'],
    l: `${H('What it is')}<p>Four numbers that size the work. Each number is a link to the list it counts.</p>
    ${fig('overview', [['kpis', 'Four counts', 'Click any of them to open the list behind it.'], ['kpi-age', 'Data pulled', 'Amber when one or more sources are past their usual cycle.']], { minW: 800 })}
    <dl class="hg-dl">
      <dt>Recalls on formulary</dt><dd>${v('25')} · ${v('of 126 active · US')}. Of all active US drug recalls in the newest FDA pull, 25 match a hospital product.</dd>
      <dt>Not on label · to review</dt><dd>${v('{{sigN}}')} · ${v('Top 3 per drug · {{sigDrugs}} of 13 drugs')}. The list shows the 3 strongest per drug (ranked by the cautious ≥ N×). More pass the screening rule; open a drug to see all. Exenatide: ${v('{{exeN}}')} reports, too few to screen.</dd>
      <dt>Reviewed today</dt><dd>${v('0')} · ${v('Decided 1 / 61')}. Decisions made today, and all decisions out of 61 items (25 recalls + 36 side effects). The one decided item is a marked ${ui('Example')}.</dd>
      <dt>Data pulled</dt><dd>${v('16 d')} · ${v('▲ 2 sources overdue')}. Days since new data was last pulled (10 Nov). See Sources for which ones.</dd>
    </dl>
    ${rel('queue', 'sources', 'faq-overdue', 'faq-example')}` };

  G.grid = { g: 'Screens', shots: ['overview'],
    l: `${H('What it is')}<p>One row per formulary drug: ${v('Opioids · 8 drugs')} then ${v('GLP-1 drugs · 5 drugs')}. It shows each drug's recalls, its top side effect to review (FDA action first, then the strongest row with no read-with-care mark), and the next step.</p>
    ${fig('overview', [['legend', 'Legend', 'Shapes and colours used in the rows.'], ['grid', 'A row with a Class I recall', 'Red left edge. Click the row to open the drug page.']], { minW: 900 })}
    <dl class="hg-dl">
      <dt>Recalls</dt><dd>Count by class, e.g. Morphine ${v('● 1 Class I')} ${v('▲ 2 Class II')} ${v('1 Class III')}.</dd>
      <dt>Top side effect</dt><dd>An FDA action first, with a tag such as ${v('FDA 9 Nov')}; then the strongest row with no read-with-care mark. If every row has a mark: ${v('No clear item · N to read with care')}, with no ≥ N× number.</dd>
      <dt>≥ N×</dt><dd>How many times more often than expected it is reported, at the cautious low end. See <a href="#help/faq-times">What does "≥ 29×" mean?</a></dd>
      <dt>Next step</dt><dd>The earliest due item for the drug (hospital rules, not FDA requirements): Class I → ${v('● Check stock · today')}; FDA action → due 7 days after the FDA date, e.g. ${v('▲ Review overdue · 16 Nov')}; Class II → 7 days; other recall → 30 days; only side effects → ${v('Quarterly review')}; nothing → ${v('✓ None open')}.</dd>
      <dt>ⓘ mark</dt><dd>Read with care. Hover it to see why.</dd>
    </dl>
    ${ex(`<p>Semaglutide: ${v('▲ 5 Class II')} recalls, top side effect ${v('Eye nerve damage (NAION)')} with ${v('FDA 9 Nov')} and an ⓘ (so no ≥ N× is shown), next step ${v('▲ Review overdue · 16 Nov')}. The FDA action was due 7 days after 9 Nov, earlier than the Class II recalls (${v('{{due2}}')}), so review comes first. After a decision on it, the next step becomes the recalls.</p>`)}
    ${rel('lookup', 'caution', 'faq-times', 'g-opioid')}` };

  G.highlights = { g: 'Screens', shots: ['overview'],
    l: `${H('What it is')}<p>Short facts found by fixed rules each time data loads. No one writes them, and no AI writes them either: each tile is one rule. A rule with nothing to show is hidden.</p>
    ${fig('overview', [['highlights', 'Highlight tiles', 'Label, value and one line of detail. Click a tile to open its list.']])}
    <dl class="hg-dl">
      <dt>Most recalls</dt><dd>${v('Semaglutide · 5')} · 5 Class II</dd>
      <dt>FDA action, not on label</dt><dd>${v('1')} · Eye nerve damage (NAION) · 9 Nov</dd>
      <dt>Newest data pull</dt><dd>${v('16 d ago')} · 10 Nov · 2 of 4 sources overdue</dd>
      <dt>Oldest open recall</dt><dd>${v('Nov 2023')} · Oxycodone · D-0094-2024</dd>
      <dt>One company far above usual</dt><dd>${v('{{oneCoN}} / {{sigN}}')} side effects to read with care (share ≥ 80% and ≥ 1.3× the company's usual share)</dd>
      <dt>Opioid / GLP-1 recalls</dt><dd>${v('16 / 9')} · 25 on formulary</dd>
    </dl>
    ${tip('For a manager', 'The tiles are the quickest "anything unusual?" check. Amber values need attention; plain values are context.')}
    ${rel('overview', 'trend', 'caution')}` };

  G.trend = { g: 'Screens', shots: ['overview'],
    l: `${H('What it is')}<p>A bar for each month from Dec 2025 to Nov 2026, counting formulary recalls by the date the FDA reported them. Only recalls that are still active are counted.</p>
    ${fig('overview', [['trend', 'Bars by month', 'Hover a bar for its month and count. The letters below are month initials.']])}
    ${ex(`<p>The tallest bars are January and March 2026 with ${v('4')} each. The line under the chart says ${v('7 earlier, still open')}: seven active recalls were reported before December 2025, such as Oxaydo D-0094-2024 from Nov 2023.</p>`)}
    ${rel('highlights', 'recalls', 'tl')}` };

  G.rail = { g: 'Screens', t: 'Left rail and badges', s: 'The dark bar on the left: one icon per screen, red badges for urgent unread items.', shots: ['chrome'],
    l: `${H('What it is')}<p>The rail is the menu. The red number on an icon (the badge) counts urgent items on that screen that nobody has opened yet.</p>
    ${fig('chrome', [['rail', 'Rail', 'Work screens on top (Overview to Report); Cost, Sources and Help at the bottom. The current screen has a blue left edge.'], ['badge', 'Badge', `Recalls ${v('2')}: the two Class I recalls, unopened.`]], { crop: [0, 0, 640, 900] })}
    ${ex(`<p>Fresh state: ${v('Overview 4')} = ${v('Recalls 2')} + ${v('Side effects 1')} + ${v('Changes 1')}. Open D-0788-2026 and Recalls drops to 1, Overview to 3.</p>`)}
    ${note('What counts as urgent', 'Class I recalls, side effects with an FDA action, and new changes. Class II and III recalls and quarterly-review side effects never raise a badge.')}
    ${rel('faq-read', 'queue', 'topbar')}` };

  G.topbar = { g: 'Screens', t: 'Top bar', s: 'Screen name, its ? button, and three chips: data age, schedule, date.', shots: ['chrome'],
    l: `${H('What it is')}<p>The white bar across the top. It names the screen and shows three status chips that are the same on every screen.</p>
    ${fig('chrome', [['title', 'Screen name', 'The ? next to it explains the whole screen.'], ['age', 'Data age chip', `${v('▲ Newest data pull 10 Nov · 16 d')}. Amber when sources are overdue. Click it to open Sources.`], ['sched', 'Schedule and date', `${v('Schedule: Manual')}: loads are started by hand in this pilot. Then today's date, ${v('Thu 26 Nov 2026')}.`]], { crop: [76, 0, 1364, 300] })}
    ${rel('sources', 'faq-load', 'faq-overdue')}` };

  G.qhelp = { g: 'Screens', t: 'The ? buttons and this guide', s: 'Every heading has a ?; it opens a 1–2 line note with a link to the full entry here.', shots: ['chrome', 'help'],
    l: `${H('What it is')}<p>Screens show labels and numbers only. Explanations live in two places: the small ${ui('?')} popover, and this guide.</p>
    ${fig('chrome', [['q', 'The ? button', 'Sits right after a heading. Click it (or press Enter on it).'], ['pop', 'Popover', 'Title and one or two lines. Click anywhere else or press Esc to close.'], ['learn', 'Learn more →', 'Opens the matching entry in this guide.']])}
    ${fig('help', [['search', 'Search', 'Finds words in titles and full text.'], ['nav', 'Topics', 'Grouped: Start here, Screens, Cost, Sources, FAQ, Glossary.'], ['article', 'Entry', 'What it is, each part, an example, what to do next, related entries.']], { head: 'The Help screen', crop: 'full' })}
    ${rel('start', 'start-map', 'faq-reset')}` };

  /* =====================================================================================
     SCREENS · Recalls
     ===================================================================================== */
  G.queue = { g: 'Screens', shots: ['recalls'],
    l: `${H('What it is')}<p>The strip above each work list (Recalls and Side effects). It shows how much of the queue is left.</p>
    ${fig('recalls', [['qbar', 'Unread', 'Urgent items not opened yet. Same number as the rail badge.'], ['filter', 'Class filter (Recalls only)', `${v('All · 25')}, ${v('Class I · 2')}, ${v('Class II · 19')}, ${v('Class III · 4')}.`]], { crop: [76, 56, 1364, 260] })}
    <dl class="hg-dl"><dt>Unread</dt><dd>Red when above 0.</dd><dt>Reviewed today</dt><dd>Items given a decision today.</dd><dt>Decided</dt><dd>Items with any decision, out of the list total, with a progress bar. Recalls start at ${v('1 / 25')} (one closed example).</dd><dt>Mark all read</dt><dd>Clears the unread dots and badges for this list without opening each item. Use it only when you have seen them elsewhere.</dd></dl>
    ${rel('recalls', 'signals', 'rail', 'decision')}` };

  G.recalls = { g: 'Screens', shots: ['recalls'],
    l: `${H('What it is')}<p>The work queue for recalls. It lists every active FDA recall that matches a product on the hospital list: ${v('25')} today. The list is on the left, the open item on the right.</p>
    ${multi('recalls', [[[
      ['qbar', 'Queue bar', 'Unread, reviewed today, decided.'],
      ['group', 'Group header', `Class, count and due date: ${v('● Class I · 2 · Due today')}.`],
      ['selrow', 'Open item', 'Blue background and left edge. Product, class, state and the problem in plain words.'],
      ['unread', 'Unread dot', 'Red dot and bold name: urgent and not opened yet.'],
    ], { crop: [0, 50, 640, 300], caption: 'Recalls · the list' }], [[
      ['filter', 'Class filter', 'Show one class at a time.'],
      ['dhead', 'Item header', 'Class, due date and case state (Open, Decided, Closed).'],
      ['record', 'FDA record', 'The recall in the FDA\'s own words.'],
      ['source', 'Source ↗', 'Opens this recall in the FDA\'s public database.'],
      ['match', 'Formulary match', 'Which hospital drug it matched and what to confirm by hand.'],
      ['decide', 'Decision buttons', 'Affects stock · No match · Can\'t tell yet.'],
      ['checklist', 'Checklist', 'Four steps for a recall that affects stock.'],
    ], { caption: 'Recalls · the open item' }]])}
    ${H('Worked example')}${ex(`<p>${v('D-0788-2026')} · Fresenius Kabi USA, LLC. Problem: ${v('Labelled morphine, holds hydromorphone (Dilaudid) 0.5 mg/0.5 mL')}. Reason (FDA text): a label mix-up, a syringe labelled Morphine 2 mg/1 mL that contains Dilaudid 0.5 mg/0.5 mL. ${v('625,500 syringes')}, started ${v('4 Aug 2026')}, ${v('Ongoing')}. Match: ${v('1 product · Morphine · Opioid')}. The officer checks the shelves for Simplist 2 mg/mL morphine syringes, finds them, sets ${ui('Affects stock')}, and works the checklist.</p>`)}
    ${H('What to do next')}<ol><li>Open every Class I item today.</li><li>Confirm strength, form and lot against stock.</li><li>Set a decision. If it affects stock, work the checklist.</li><li>Class II by ${v('{{due2}}')}, Class III by ${v('{{due3}}')}.</li></ol>
    ${warn('Not a stock system', 'The tool matches by drug names and product codes. It cannot see shelves or lot numbers, so "1 product" means "a product of this kind is on the formulary", not "it is in stock".')}
    ${rel('fda-record', 'match', 'decision', 'checklist', 'queue', 'faq-class', 'faq-stock')}` };

  G['fda-record'] = { g: 'Screens', shots: ['recalls'],
    l: `${H('What it is')}<p>The recall as the FDA published it. Problem is a short plain-words version; the other fields are copied from the FDA record.</p>
    ${fig('recalls', [['record', 'Fields', 'Problem, Product, Reason, Started, Reported, Quantity, FDA status.'], ['source', 'Source ↗', 'The FDA record for this recall number on api.fda.gov.']])}
    <dl class="hg-dl"><dt>Problem</dt><dd>Plain-words summary, e.g. ${v('Labelled morphine, holds hydromorphone (Dilaudid) 0.5 mg/0.5 mL')}.</dd><dt>Product</dt><dd>The full FDA product text, including product codes (NDC).</dd><dt>Reason</dt><dd>The FDA's reason text, unchanged.</dd><dt>Started / Reported</dt><dd>When the company started the recall (${v('4 Aug 2026')}) and when the FDA published it (${v('26 Aug 2026')}).</dd><dt>Quantity</dt><dd>Units recalled nationwide (${v('625,500 syringes')}), not hospital stock.</dd><dt>FDA status</dt><dd>${v('Ongoing')} until the FDA ends it.</dd></dl>
    ${rel('recalls', 'match', 'g-openfda', 'g-ndc')}` };

  G.match = { g: 'Screens', shots: ['recalls'],
    l: `${H('What it is')}<p>Why this recall is on the list: the recalled product matched a formulary drug through product codes and drug names.</p>
    ${fig('recalls', [['match', 'Match box', `${v('1 product · Morphine · Opioid')} and the reminder ${v('Confirm strength, form, lot')}.`], ['decide', 'Decision', 'Record what the shelf check found.']])}
    ${note('How matching works', 'The FDA record lists product codes (NDC). Drug names come from RxNorm. A recall is matched when its codes or names point to a formulary drug. Strength, form and lot are not matched; a person confirms them.')}
    ${rel('decision', 'g-rxnorm', 'g-ndc', 'faq-stock')}` };

  G.checklist = { g: 'Screens', shots: ['recalls'],
    l: `${H('What it is')}<p>Four steps for a recall that affects stock: ${ui('Pulled')} (taken off the shelves), ${ui('Units told')} (wards informed), ${ui('Replaced')} (alternative supplied), ${ui('Returned')} (sent back). Each shows a date when done. The case closes when all four are done.</p>
    ${fig('recalls', [['checklist', 'Four steps', 'Grey "Not done" until completed; green with a date when done.']])}
    ${ex(`<p>${v('D-0094-2024')} (Oxaydo 7.5 mg, Class III) is a closed ${ui('Example')}: all four steps done on ${v('25 Nov')}. It shows as ${v('✓ Closed')} in the list.</p>`)}
    ${rel('decision', 'audit', 'reopen')}` };

  G.decision = { g: 'Screens', shots: ['recalls-decided'],
    l: `${H('What it is')}<p>The one action you take on each item. It marks the item as reviewed today and is stored with time and person.</p>
    <dl class="hg-dl"><dt>Recalls</dt><dd>${ui('Affects stock')} · ${ui('No match')} (the product is not stocked) · ${ui("Can't tell yet")} (check pending).</dd><dt>Side effects</dt><dd>${ui('No action')} · ${ui('Watch')} (look again next quarter) · ${ui('To committee')} (raise at the next meeting).</dd></dl>
    ${fig('recalls-decided', [['pressed', 'Chosen button', 'Filled blue.'], ['case', 'Case state', `${v('Decided: Affects stock')}.`], ['rowstate', 'Row in the list', 'Shows the decision instead of "Open".'], ['reviewed', 'Reviewed today', 'Goes up by one.'], ['toast', 'Message', `${v('Reviewed · Affects stock')}, shown for 5 seconds.`]], { crop: 'full' })}
    ${tip('Changing your mind', 'Click another button. In the full design a new entry is added to the history and the old one is kept; nothing is edited in place.')}
    ${rel('audit', 'queue', 'checklist', 'faq-undo')}` };

  /* =====================================================================================
     SCREENS · Side effects
     ===================================================================================== */
  G.signals = { g: 'Screens', shots: ['signals', 'signals-care'],
    l: `${H('What it is')}<p>The work queue for side effects not on the label. Each item is a reaction that FDA reports link to a drug far more often than expected, and that was not found on the drug's current label. ${v('{{sigN}}')} items today. The list shows the 3 strongest per drug (ranked by the cautious ≥ N×). More pass the screening rule; open a drug to see all.</p>
    ${warn('Early warning, not proof', 'A high number means "reported together often", not "the drug caused it". Patients, doctors and companies send reports for many reasons.')}
    ${multi('signals', [[[
      ['fdagroup', 'FDA action group', `${v('1 · Past due 16 Nov')}. Items the FDA has already acted on, due 7 days after the FDA date (hospital rule). Read these first.`],
      ['row', 'Row', 'Reaction in plain words, drug, ≥ N× and report count. "Read with care" when a flag applies.'],
      ['quarterly', 'Quarterly review group', `The rest, for the quarterly review, due 30 days after the view date.`],
    ], { crop: [0, 50, 640, 280], caption: 'Side effects · the list' }], [[
      ['tag', 'FDA tag', `${v('▲ FDA requires label change · 9 Nov')}. Required, not yet in the label; the current label (3 Nov) is older.`],
      ['figs', 'Key figures', '≥ N×, FDA reports, top company share, report period.'],
      ['overtime', 'Over time', 'Reports per month and how the ≥ N× number moved at each quarter end.'],
      ['labelcheck', 'Label check', 'How many labels were searched and whether the reaction was found.'],
      ['care', 'Read with care', 'Six checks that can make a big number misleading.'],
      ['decide', 'Decision', 'No action · Watch · To committee.'],
    ], { caption: 'Side effects · NAION open' }]])}
    ${H('Worked example')}${ex(`<p>${v('Eye nerve damage (NAION)')} on semaglutide: ${v('≥ {{naionX}}×')} more than expected, ${v('{{naionN}}')} FDA reports in Jan–Jun 2026, ${v('{{naionShare}}%')} from one company (usual ${v('{{naionUsual}}%')}). At end Q1 2026 it was ${v('198 · ≥ 50×')}; at end Q2 ${v('394 · ≥ 24×')}. The ratio fell because semaglutide's total rose (company batch in April), not because NAION reports fell. Publicity since 2024 raises reports too (stimulated reporting): count and ratio are both inflated or diluted by reporting, not by harm. All ${v('3')} labels searched; ${v('Not found')} by word search and by the AI reader. On ${v('9 Nov')} the FDA required a safety label change for all GLP-1 drugs; it is not in the label yet, and the current label (3 Nov) is older. Only semaglutide passes the screening rule here. A sensible decision: ${ui('To committee')}, so the formulary note can be updated before the new label arrives.</p>`)}
    ${H('What to do next')}<ol><li>Open the FDA action item(s) first.</li><li>Read the label check and the read-with-care flags.</li><li>Set a decision by the due date in the list (FDA action: FDA date + 7 days).</li></ol>
    ${rel('over-time', 'label-check', 'caution', 'decision', 'faq-times', 'faq-proof', 'g-nc')}` };

  G['over-time'] = { g: 'Screens', shots: ['signals'],
    l: `${H('What it is')}<p>How many FDA reports arrived each month, for one drug (Drugs screen) or one side effect (Side effects screen). For a side effect it also shows the ≥ N× number at each quarter end.</p>
    ${fig('signals', [['overtime', 'Over time', 'Bars per month (by the date the FDA received the report) and a small table on the right.']], { minW: 820 })}
    ${ex(`<p>NAION on semaglutide: ${v('36')} reports in Jan, ${v('77')} Feb, ${v('85')} Mar, ${v('58')} Apr, ${v('40')} May, ${v('98')} Jun. ${v('Last month vs before ▲ +66%')}: June is 66% above the average of earlier months. Quarter ends: ${v('End Q1 2026 · 198 · ≥ 50×')}, ${v('End Q2 2026 · 394 · ≥ 24×')}.</p>`)}
    ${note('Why counts and ratio move apart', 'The ≥ N× ratio compares this drug with all reports. When many more reports arrive for the drug (for example a company batch), the expected count rises and the ratio can drop even as the count rises. That is a reporting effect, not weaker evidence.')}
    ${rel('signals', 'tl-drugs', 'faq-times')}` };

  G['label-check'] = { g: 'Screens', shots: ['signals'],
    l: `${H('What it is')}<p>Proof that the reaction is not on the label. Every current label of the drug is searched by words, and some are also read by an AI reader that looks for the same meaning in other words.</p>
    ${fig('signals', [['labelcheck', 'Three boxes', `${v('3')} labels searched · ${v('Not found')} by word search · ${v('3 read')} by the AI reader. ${ui('Labels ↗')} opens them on DailyMed.`]], { minW: 900 })}
    ${note('Reading the AI box', `${v('3 read')} means the AI reader read 3 labels and did not find the reaction either. ${v('Not run')} means only the word search was used.`)}
    ${rel('faq-label', 'faq-ai', 'g-dailymed', 'ai-cost')}` };

  G.caution = { g: 'Screens', shots: ['signals-care'],
    l: `${H('What it is')}<p>Six checks that can make a big ≥ N× number misleading. Each shows ✓ (fine) or ▲ (careful). In lists the flag shows as "Read with care" or an ⓘ mark. The card and the ⓘ use the same rule list.</p>
    <dl class="hg-dl"><dt>One company</dt><dd>▲ when one company sent at least 80% of the reports and that is at least 1.3× its usual share of the drug's reports (or at least 50% for a generic drug whose top company sends under 30%). Brand makers send most reports for their own drug, so a high share alone is normal.</dd><dt>Report count</dt><dd>▲ Few when there are few reports, so the number may move a lot.</dd><dt>Illness or reason for use</dt><dd>▲ when the reaction may be the illness behind the use (for example a cancer behind the pain, a reviewer's mark), when the term is also the reason for use on at least 3 reports and at least 10% as many reports as the side effect has, or for a baby's condition after exposure in pregnancy.</dd><dt>Lawyer reports</dt><dd>▲ when half or more come from lawyers: usually litigation.</dd><dt>Duplicates</dt><dd>▲ when few people may be behind many reports.</dd><dt>Old events</dt><dd>▲ when the median event happened over a year before the report and at least half the reports are dated: often claim or litigation backlogs, not new harm.</dd></dl>
    <p>On the Overview the top side effect per drug is an FDA action first, then the strongest row without these marks. No marked row is shown with a ≥ N× number there.</p>
    ${fig('signals-care', [['row', 'Row in the list', `${v('Feeling full very early')} · Dulaglutide · Read with care.`], ['figs', 'Top company share', `${v('85%')}.`], ['care', 'Read with care', `How many of the six checks fire.`], ['company', 'The flag', `One company, with its usual share.`]], { crop: 'full' })}
    ${ex(`<p>${v('≥ 27×')} sounds strong, but it rests on ${v('39')} reports, most from lawyers, about events years before the report. Treat it as "worth watching", not "new harm". Across the list, ${v('{{oneCoN}} / {{sigN}}')} items carry the one-company flag under the relative rule.</p>`)}
    ${rel('signals', 'faq-proof', 'highlights', 'tl-spikes')}` };

  /* =====================================================================================
     SCREENS · Changes, Timeline, Drugs, Report
     ===================================================================================== */
  G.since = { g: 'Screens', shots: ['changes'],
    l: `${H('What it is')}<p>The Changes screen answers "what is new since the last data pull?" and "does any closed case need a second look?"</p>
    ${fig('changes', [['since', 'Since last data pull', `Compared with the load before: ${v('New labels · Tramadol hydrochloride +1')}, ${v('New recalls 0')}, ${v('Changed side-effect results 0')}.`], ['reopen', 'Cases to re-open', `${v('✓ 0')} today.`], ['timeline', 'Timeline', 'Each data pull and FDA event, newest first.']], { crop: [76, 56, 1364, 440] })}
    ${H('What to do next')}<p>A new label can move a side effect to "on label". A new recall appears on Recalls with a badge. With all zeros, nothing else to do.</p>
    ${rel('reopen', 'timeline', 'tl', 'sources')}` };

  G.reopen = { g: 'Screens', shots: ['changes'],
    l: `${H('What it is')}<p>Closed or decided cases whose facts changed after the decision. Three triggers: ${v('Recall changed class')}, ${v('More reports since decision')}, ${v('Label updated')}. Today all are ${v('0')}.</p>
    ${fig('changes', [['reopen', 'Three counters', 'Each would link to the cases it counts.']], { minW: 760 })}
    ${ex('<p>If the FDA moved a Class II recall you marked "No match" up to Class I, it would appear here so you can check again.</p>', 'Example (hypothetical)')}
    ${rel('since', 'decision', 'audit')}` };

  G.timeline = { g: 'Screens', shots: ['changes'],
    l: `${H('What it is')}<p>On the Changes screen: every change in the 30 days up to the as-of date, newest first. Recalls reported and ended (13 drugs; formulary ones link to the queue), label versions (DailyMed), FDA actions, and data loads. Filter with All · Recalls · Labels · Loads.</p>
    ${fig('changes', [['timeline', 'Feed', 'Date, what changed, and a tag: Recall reported, ✓ Recall ended, Label version, ▲ FDA action or Load.']], { minW: 900 })}
    ${ex(`<ul><li>${v('10 Nov')} Drug labels · 1 pipelines · ≈ 135 compute-s · Load</li><li>${v('9 Nov')} FDA requires label change · ▲ FDA action</li><li>${v('30 Oct')} Liraglutide · Lupin label · v11 · Label version</li></ul><p>Drag the as-of date back and the feed shows the 30 days before that date. Label versions are a floor: only the newest version of each label is stored.</p>`)}
    ${rel('since', 'tl', 'loads')}` };

  G.tl = { g: 'Screens', shots: ['timeline'],
    l: `${H('What it is')}<p>The Timeline screen lets you look back to any date and see what was open and what was being reported then.</p>
    ${fig('timeline', [
      ['asof', 'As-of date and four numbers', `Drag or jump back (10 days, 2 months, 6 months, 1 week). Today: ${v('25')} recalls open (${v('2 Class I · exact')}), ${v('74,580')} FDA reports received to 30 Jun, ${v('36')} side effects above the bar (end Q2 2026, approx), ${v('8')} spikes to date.`],
      ['chart', 'Reports and recalls by week', 'Bars = FDA reports received each week for the 13 drugs. Shapes in the lower lane = recalls by class on their report date.'],
      ['week', 'Selected week', 'Click a bar: reports that week, the top drug and how it compares with its usual week.'],
      ['spikes', 'Spikes', 'Weeks where one drug got more than 3× its usual reports.'],
      ['drugs', 'Report rate by drug', 'Monthly reports per drug, the latest month against the months before.'],
    ], { crop: 'full' })}
    ${ex(`<p>The biggest spike: ${v('Semaglutide · week of 20 Apr · 7,725 reports · 20.5×')} its usual week. Cause: ${v('One company sent 97% · batch, not new harm')}. This is why a spike in reports is not, by itself, a rise in harm.</p>`)}
    ${note('Limits', 'FDA side-effect reports arrive in quarterly files. The newest file ends 30 Jun 2026, so weeks after that are marked "Not in data yet".')}
    ${rel('tl-asof', 'tl-chart', 'tl-week', 'tl-spikes', 'tl-drugs', 'g-faers')}` };
  G['tl-asof'] = { g: 'Screens', shots: ['timeline'], l: `${H('What it is')}<p>This slider sets the same as-of date as the button in the top bar. The four numbers recompute for that date. Recall counts are exact. Report counts include only FAERS files published by that date (Q1 2026 on 28 Apr, Q2 on 30 Jul, estimates). Side-effect results use those files with today's labels, so they are marked approx.</p>${fig('timeline', [['asof', 'As-of controls and numbers', '']], { minW: 1000 })}${rel('tl', 'tl-chart')}` };
  G['tl-chart'] = { g: 'Screens', shots: ['timeline'], l: `${H('What it is')}<p>Bars: FDA reports received each week for the 13 formulary drugs. Lower lane: recalls by class on their FDA report date. A dashed line marks the as-of date. Hatched weeks have no FDA file yet.</p>${fig('timeline', [['chart', 'Weekly chart', '']], { minW: 1000 })}${rel('tl', 'tl-week')}` };
  G['tl-week'] = { g: 'Screens', shots: ['timeline'], l: `${H('What it is')}<p>One week in detail. Example: week of ${v('29 Jun – 5 Jul')}, ${v('1,374')} reports, top drug ${v('Tirzepatide · 687')}, ${v('0.4×')} its weekly median, ${v('0')} recalls reported. A cause is shown only when a reviewer note exists.</p>${fig('timeline', [['week', 'Selected week', '']])}${rel('tl', 'tl-spikes')}` };
  G['tl-spikes'] = { g: 'Screens', shots: ['timeline'], l: `${H('What it is')}<p>Rule T-S1: a week with at least 50 reports and more than 3× the drug's usual (median) week. ${v('8')} spikes to date. A spike in reports received is not a rise in harm: companies often send reports in batches.</p>${fig('timeline', [['spikes', 'Spikes table', 'Drug, week, reports, × median, cause.']])}${ex(`<p>${v('Liraglutide · 16 Feb · 480 · 16×')} · ${v('No cause noted')}: nobody has explained it yet, so it is worth a look.</p>`)}${rel('tl', 'caution')}` };
  G['tl-drugs'] = { g: 'Screens', shots: ['timeline'], l: `${H('What it is')}<p>Reports per drug per month, and the latest month against the average of the months before. ▲ = at least 25% above, ▼ = at least 25% below, → = within 25%.</p>${fig('timeline', [['drugs', 'Report rate table', '']])}${ex(`<p>${v('Buprenorphine · Jun 575 · ▲ +114%')}: June reports more than doubled against Jan–May. ${v('Liraglutide · ▼ -31%')}: fewer.</p>`)}${rel('tl', 'over-time')}` };

  G.lookup = { g: 'Screens', shots: ['drug'],
    l: `${H('What it is')}<p>Everything about one drug on one page: its recalls, its side effects not on the label, and its reports over time.</p>
    ${fig('drug', [
      ['search', 'Drug name box', 'Type a formulary drug and pick it from the list.'],
      ['chips', 'Drug chips', 'All 13 formulary drugs; the open one is blue.'],
      ['add', '+ Add drug', 'Starts adding a new drug to the formulary.'],
      ['head', 'Drug summary', `${v('Morphine')} · Opioid · formulary · ${v('● Class I recall')} · ${v('3 not on label')} · ${ui('Labels ↗')}.`],
      ['recalls', 'Recalls table', 'Each recall for this drug. Click a row to open it.'],
      ['effects', 'Side effects table', 'Each side effect not on the label, with ≥ N× and report count.'],
    ], { crop: 'full' })}
    ${ex(`<p>Morphine has 4 recalls (1 Class I, 2 Class II, 1 Class III) and 3 side effects: ${v('A bone cancer ≥ 29× · 26')}, ${v('Lack of oxygen, suffocation ≥ 10× · 18')}, ${v('Stomach cancer ≥ 7× · 14')}. The two cancers carry the "illness treated" flag: morphine is often given to people with cancer, so the cancer is likely the reason for the drug, not its effect.</p>`)}
    ${rel('add-drug', 'over-time', 'grid', 'caution')}` };

  G['add-drug'] = { g: 'Screens', shots: ['add-drug'],
    l: `${H('What it is')}<p>Adds a drug to the formulary list (prototype: nothing is saved). Data for the new drug arrives at the next load.</p>
    ${fig('add-drug', [
      ['estimate', 'Cost estimate', `${v('First load ≈ 1,300–2,000')} compute-s, then a small amount per later load. A model, not measured.`],
      ['name', 'Search drug', 'Type 2 or more letters. Names are checked against RxNorm.'],
      ['class', 'Group', 'Opioid, GLP-1 or Other.'],
      ['onlist', 'On formulary', 'The drugs already on the list (13).'],
      ['plan', 'At next load', 'What the next load will pull for the new drug.'],
      ['buttons', 'Add drug', 'Turns on once a name is picked from the list.'],
    ], { crop: 'full' })}
    ${note('What happens at the next load', 'Recalls, labels (with the AI reader) and product codes are pulled for the new drug only. FDA side-effect reports already hold every drug, so only the filter changes.')}
    ${rel('lookup', 'cost-sum', 'g-rxnorm', 'faq-add')}` };

  G['rep-recalls'] = { g: 'Screens', shots: ['report'],
    l: `${H('What it is')}<p>Recall figures for the month, for the committee.</p>${fig('report', [['recalls', 'Recall figures', `${v('Active · US 126')}, ${v('On formulary 25')}, ${v('Class I 2')}, ${v('Class II 19')}, ${v('Class III 4')}, ${v('Decided 1 / 25')}, ${v('Past due 0')}.`]], { minW: 760 })}
    <p>${v('Past due')} counts items still open after their due date. It should be ${v('0')}.</p>${rel('minutes', 'rep-signals', 'recalls')}` };
  G['rep-signals'] = { g: 'Screens', shots: ['report'],
    l: `${H('What it is')}<p>Side-effect figures for the month.</p>${fig('report', [['effects', 'Side-effect figures', `${v('For review 36')}, ${v('FDA action 1')}, ${v('One company far above usual {{oneCoN}}')}, ${v('Past due · FDA action {{pastDueFda}}')}, ${v('Few reports 2')}, ${v('To committee 0')}.`]], { minW: 760 })}
    ${rel('minutes', 'rep-recalls', 'signals', 'caution')}` };
  G.minutes = { g: 'Screens', shots: ['report'],
    l: `${H('What it is')}<p>The Report screen gives month figures and one line per item for the committee minutes, each with the record it rests on.</p>
    ${fig('report', [['recalls', 'Recall figures', ''], ['effects', 'Side-effect figures', ''], ['print', 'Print / PDF', 'Uses the browser\'s print dialog; choose "Save as PDF" for the meeting pack.'], ['minutes', 'Lines for the minutes', 'Item, status and source.']], { crop: 'full' })}
    ${ex(`<ul><li>Morphine 2 mg/mL syringe (Simplist) · ${v('● Class I')} · ${v('D-0788-2026 ↗')}</li><li>Fentanyl 25 mcg/h patch (Alvogen) · ${v('● Class I')} · ${v('D-0245-2025 ↗')}</li><li>Eye nerve damage (NAION) · semaglutide · ${v('▲ FDA action')} · FDA reports Jan–Jun 2026 · 3 labels searched</li></ul>`)}
    ${rel('rep-recalls', 'rep-signals', 'audit', 'start-day')}` };

  /* =====================================================================================
     COST
     ===================================================================================== */
  G['cost-sum'] = { g: 'Cost', shots: ['cost'],
    l: `${H('What it is')}<p>How much computer time the data platform used to load and process the data, counted in compute-seconds. The pilot runs on a tier that shows no dollar price, so cost is shown in compute-seconds; enter a contract rate to see dollars.</p>
    ${multi('cost', [[[
      ['unit', 'Unit and price', `${ui('Show cost as')} switches every number between ${v('compute-s')} and ${v('$')}. ${ui('$ per compute-hour')} sets one rate for every $ on Cost and Add drug. Default ${v('$0.05')} is a ${v('Placeholder')}: the cloud cost of one CPU for an hour, not a Foundry price.`],
      ['last', 'Last load', `${v('≈ 155')} compute-s. Line below: ${v('▲ 1.9× typical')} (typical = median load, ≈ 81) and whether new data came in. Hover a tile for date and detail.`],
      ['total', 'Since 4 Nov', `${v('≈ 8,343')} · line below: pace a month so far (≈ 10,900).`],
      ['top', 'Costliest load', `${v('≈ 401')} · FDA side-effect reports pull · ${v('▲ 5.0× typical')} opens its map.`],
      ['topinc', 'Costliest pipeline', `${v('≈ 1,182')} · Labels: AI reader · 14% of all.`],
      ['nothing', 'Runs with no result', `${v('13 of 121')}: 8 failed, 5 ran with no change; ${v('5%')} of cost.`],
      ['all', 'All project compute', `Exact, 10–27 Nov: ${v('4,953')} in all; pipelines ${v('1,703')} (34%), screen queries 1,441, indexing 1,411, Actions 279, checks 119.`],
      ['ai', 'AI label reader', 'Model, pipeline compute, model tokens, total and cache saving for the AI step.'],
    ], { caption: 'Cost · summary tiles', crop: [60, 50, 1380, 400] }], [[
      ['sort', 'Sort', 'Cost ↓ (default) or Newest.'],
      ['filter', 'Filter', 'All · New data · By hand.'],
      ['toprow', 'Costliest load row', `${v('▲ Top cost')} marks the three costliest loads.`],
      ['meter', 'Cost bar', 'Length = share of the costliest load.'],
      ['map', 'Map icon', 'Opens the pipeline map for that load.'],
    ], { caption: 'Cost · loads', shot: 'cost-loads' }], [[
      ['savings', 'Savings', 'What skipping and caching saved, measured and modelled.'],
      ['pipes', 'Pipelines, all loads', 'Total per pipeline across every load.'],
    ], { caption: 'Cost · savings and pipelines', shot: 'cost-loads' }]])}
    ${note('How the estimate is made', 'Compute-seconds = job seconds × 1.53, one rate for every pipeline. The rate is the platform\'s exact pipeline usage for 10–27 Nov (1,703 compute-s) divided by the job seconds in the same days (1,110). The first estimate used a rate per pipeline and was 28% too high when checked on 28 Nov. Screen use, indexing and Actions are not included here; the All project compute card shows them.')}
    ${rel('loads', 'cost-map', 'pipes', 'savings', 'ai-cost', 'g-cs', 'faq-dollars')}` };

  G['ai-cost'] = { g: 'Cost', shots: ['cost'],
    l: `${H('What it is')}<p>The AI step that reads drug labels is the costliest pipeline, so it has its own panel. It has two costs: platform compute to run the pipeline, and model tokens (the text the AI model reads and writes).</p>
    ${fig('cost', [['ai', 'AI label reader tiles', `Model ${v('Claude Sonnet 5.5')} · pipeline compute ${v('≈ 1,182')} (9 runs, 14% of all) · model tokens ${v('≈ 2,310')} (232k tokens, 3 runs) · total ${v('≈ 3,492')} · cache ${v('−80%')} (58 cached vs 286 fresh).`]], { minW: 1100 })}
    ${note('Cached runs', 'A cached run reuses earlier AI answers for label sections it has already read, and calls the model only for new sections. Fully cached runs use 0 tokens.')}
    ${rel('cost-sum', 'label-check', 'faq-ai', 'g-inc')}` };

  G.loads = { g: 'Cost', shots: ['cost-loads', 'cost-load'],
    l: `${H('What it is')}<p>One row per load. A load is one build on the data platform: one or more pipelines started together. ${v('75')} loads ran ${v('121')} pipeline runs since 4 Nov.</p>
    ${fig('cost-loads', [['sort', 'Sort', ''], ['filter', 'Filter', '"New data" = a source was pulled. "By hand" = a rebuild with no new source data.'], ['toprow', 'A load row', 'Date and time, trigger, pipelines, costliest pipeline, compute-s.'], ['meter', 'Cost bar', ''], ['map', 'Map icon', 'Opens the load drawer with the pipeline map.']], { crop: [60, 395, 880, 280] })}
    ${ex(`<p>Top three loads by cost: ${v('4 Nov 12:06 · 401')} (FDA side-effect reports pulled), ${v('4 Nov 21:41 · 347')} (AI reader rebuilt by hand), ${v('5 Nov 02:31 · 309')} (drug labels pulled). Each is one pipeline. Long jobs cost the most: cost follows job seconds.</p>`)}
    ${rel('cost-map', 'load-pipes', 'pipes', 'g-load')}` };

  G['cost-map'] = { g: 'Cost', shots: ['cost-load'],
    l: `${H('What it is')}<p>A map of every pipeline from raw data to the objects the app reads. In the load drawer, the pipelines that ran in that load are coloured; the darker the colour, the more it cost.</p>
    ${fig('cost-load', [
      ['head', 'Load name', `${v('Load · 4 Nov 21:41')} and its trigger.`],
      ['close', 'Close', 'Or press Esc, or click outside.'],
      ['facts', 'Load totals', `${v('≈ 401')} compute-s · ${v('1')} pipeline run · ${v('1 / 1')} wrote data · costliest ${v('Side-effect reports: pull')} (Full rebuild, 100% of load).`],
      ['scale', 'Colour scale', 'White = not run; light to dark teal = low to high cost in this load; ↻ = change-aware.'],
      ['map', 'Pipeline map', 'Five columns: Raw (pull) → Clean → AI → Ontology (objects the app reads) → Checks. Lines show what feeds what.'],
      ['node', 'A pipeline that ran', 'Name and compute-s. Hover for the full name and type.'],
      ['table', 'Pipelines in this load', 'Seconds, compute-s, share and result.'],
    ], { crop: [380, 0, 1060, 820] })}
    ${ex(`<p>In the costliest load only ${v('Side-effect reports: pull')} ran: ${v('262')} seconds of job time became ${v('≈ 401')} compute-s (262 × 1.53). Every step uses the same rate, so a step costs more only when it runs longer.</p>`)}
    ${rel('loads', 'load-pipes', 'g-pipeline', 'g-ontology')}` };

  G['load-pipes'] = { g: 'Cost', shots: ['cost-load'],
    l: `${H('What it is')}<p>The table under the map. One row per pipeline run in the load.</p>
    ${fig('cost-load', [['table', 'Pipelines in this load', '']], { minW: 1000 })}
    <dl class="hg-dl"><dt>Seconds</dt><dd>Job time.</dd><dt>Compute-s</dt><dd>Estimated platform cost.</dd><dt>Share</dt><dd>Part of this load's total.</dd><dt>Result</dt><dd>${v('✓ Wrote')} = new data saved · ${v('No change')} = ended without writing · ${v('● Failed')} = stopped with an error.</dd></dl>
    ${rel('cost-map', 'pipes', 'g-inc')}` };

  G.pipes = { g: 'Cost', shots: ['cost-loads'],
    l: `${H('What it is')}<p>Total cost per pipeline across every load, with how each one handles change.</p>
    ${fig('cost-loads', [['pipes', 'Pipelines table', 'Name, type, runs, total compute-s.']], { minW: 700 })}
    <dl class="hg-dl"><dt>↻ Skips if unchanged</dt><dd>Stops without writing when its input is the same.</dd><dt>↻ Cached</dt><dd>Reuses earlier AI answers; still rewrites its output.</dd><dt>↻ New data only</dt><dd>Processes only report quarters it has not seen.</dd><dt>Full rebuild</dt><dd>Redoes every row each run.</dd></dl>
    ${ex(`<p>Top three: ${v('Labels: AI reader · Cached · 9 runs · 1,182')}, ${v('Labels: pull · Skips if unchanged · 5 · 843')}, ${v('Signals: score · Full rebuild · 9 · 691')}.</p>`)}
    ${rel('savings', 'g-inc', 'cost-map')}` };

  G.savings = { g: 'Cost', shots: ['cost-loads'],
    l: `${H('What it is')}<p>What change-aware pipelines saved. Two kinds of numbers: measured (from the job records) and modelled (marked ${ui('Model')}).</p>
    ${fig('cost-loads', [['savings', 'Savings', '']], { minW: 700 })}
    <dl class="hg-dl"><dt>Failed runs · no-change runs</dt><dd>${v('8 · 5 · ≈ 432')} (measured).</dd><dt>Change-aware share of runs</dt><dd>${v('47 / 121')} (measured).</dd><dt>Month, rewrite everything</dt><dd>${v('≈ 43,000')} (model).</dd><dt>Month, write only changes</dt><dd>${v('≈ 24,500 · −43%')} (model).</dd></dl>
    ${rel('pipes', 'cost-sum', 'faq-dollars')}` };

  /* =====================================================================================
     SOURCES
     ===================================================================================== */
  G.sources = { g: 'Sources', shots: ['sources'],
    l: `${H('What it is')}<p>The ${v('{{srcN}}')} public data sources, who publishes them, how often they update, and when each was last loaded. No patient records are used.</p>
    <p>Reaction names are MedDRA Preferred Terms as coded by FDA in FAERS. No MedDRA hierarchy or SMQs used. MedDRA® is a registered trademark of ICH. Plain words next to them are by the project, not MedDRA.</p>
    ${fig('sources', [['pull', 'Pull now', `Opens a check: pipelines that would run, estimate in compute-s and $, time. ${v('Practice · not sent')} until the app has write access (A043).`], ['overdue', 'Overdue summary', `${v('▲ 3 of 5 overdue')}.`], ['table', 'Sources table', 'Source, publisher, what it gives, cycle, newest data inside, last loaded, status, and a link to the site.'], ['late', 'An overdue source', `Drug labels: daily cycle, last loaded ${v('10 Nov')}, ${v('▲ Overdue · 16 d')}.`], ['history', 'Decision history', ''], ['example', 'Example tag', 'The rows shown are examples.']], { crop: 'full' })}
    <dl class="hg-dl"><dt>Drug labels</dt><dd>DailyMed (NIH) · daily · last ${v('10 Nov')} · ${v('▲ Overdue · 16 d')}</dd><dt>Recalls</dt><dd>openFDA (FDA) · weekly · last ${v('5 Nov')} · ${v('▲ Overdue · 21 d')}</dd><dt>Drug names</dt><dd>RxNorm (NIH) · monthly · last ${v('5 Nov')} · ${v('✓ Within cycle')}</dd><dt>Side-effect reports</dt><dd>FAERS (FDA) · quarterly · last ${v('4 Nov')} · ${v('✓ Within cycle')} · newest inside Jan–Jun 2026</dd></dl>
    ${rel('audit', 'faq-overdue', 'faq-phi', 'g-faers', 'g-openfda', 'g-dailymed', 'g-rxnorm')}` };

  G.audit = { g: 'Sources', shots: ['sources'],
    l: `${H('What it is')}<p>Every decision with time, person, item, action and the evidence it was based on. Append-only: a decision is never edited; a new one is added.</p>
    ${fig('sources', [['history', 'Decision history', 'Newest first.'], ['example', 'Example tag', 'These rows are examples until real cases exist.']], { minW: 1000 })}
    ${ex(`<p>${v('D-0094-2024')}: ${v('24 Nov 09:05')} Affects stock (Formulary match · 1 product) → ${v('25 Nov 15:40')} Returned · closed (Checklist). Two rows, one story, each with its evidence.</p>`)}
    ${rel('decision', 'checklist', 'faq-undo')}` };

  /* =====================================================================================
     FAQ (existing keys get the group; new ones added)
     ===================================================================================== */
  const faq = (t, body, ...r) => ({ g: 'FAQ', t, s: '', l: body + (r.length ? rel(...r) : '') });
  G['faq-class'] = { g: 'FAQ', l: `<p>The FDA sorts recalls by risk.</p><dl class="hg-dl"><dt>● Class I</dt><dd>A reasonable chance of serious harm or death. Due today. Example: D-0788-2026, morphine syringes that may hold hydromorphone.</dd><dt>▲ Class II</dt><dd>May cause temporary or medically reversible harm; serious harm is unlikely. Due 7 days after the view date here. Example: buprenorphine vials with crystals.</dd><dt>Class III</dt><dd>Unlikely to cause harm. Due 30 days after the view date here. Example: a carton size that does not match the bottle.</dd></dl>${rel('recalls', 'status')}` };
  G['faq-times'] = { g: 'FAQ', l: `<p><b>Reports, not proof.</b> The number says how often a side effect is reported with the drug compared with all other drugs. It does not say the drug caused it: morphine is given for cancer pain, so a bone cancer shows up in its reports (marked ⓘ, ranked down on the Overview).</p><p>A cautious estimate of "how much more often than expected". ${v('≥ 29×')} (morphine, a bone cancer) means: even at the cautious low end, this reaction is reported at least 29 times more often with this drug than expected if drug and reaction were unrelated, based on all FAERS reports received Jan–Jun 2026.</p><p>For specialists: 2^IC025 (BCPNN). The screening rule itself is PRR with Evans criteria (N ≥ 3, PRR ≥ 2, χ² ≥ 4).</p>${warn('Not a risk', 'It is not "29 times more likely to happen". It compares reports, not patients.')}${rel('faq-proof', 'caution', 'signals')}` };
  G['faq-label'] = { g: 'FAQ', l: `<p>The reaction was not found in any current label of the drug, by word search and, where run, by the AI reader. A label update that adds it moves the item to "on label" at the next load.</p><p>Exenatide has ${v('{{exeN}}')} reports in total, too few to screen, so "none" there does not mean clean.</p>${rel('label-check', 'faq-ai')}` };
  G['faq-read'] = { g: 'FAQ', l: `<p>Opening the item: clicking it in a list or on a chip. ${ui('Mark all read')} clears a whole list. Badges count urgent items only: Class I recalls, side effects with an FDA action, and new changes.</p>${rel('rail', 'queue')}` };
  G['faq-load'] = { g: 'FAQ', l: `<p>In this pilot, loads are started by hand, so the chip says ${v('Schedule: Manual')}. Each source has its own cycle (labels daily, recalls weekly, names monthly, side-effect reports quarterly). When a source goes past its cycle, it shows as overdue.</p>${rel('sources', 'topbar')}` };
  G['faq-cost'] = { g: 'FAQ', l: `<p>It depends on what ran. The last load (18 Nov) cost ${v('≈ 155')} compute-s; the costliest (4 Nov 12:06) ${v('≈ 401')}; all 75 loads since 4 Nov ${v('≈ 8,343')}. Indexing, screen queries and Actions add about twice the pipeline cost (All project compute). Open Cost for every load.</p>${rel('cost-sum', 'loads')}` };
  G['faq-add'] = { g: 'FAQ', l: `<p>Yes: Drugs → ${ui('+ Add drug')}. In the prototype nothing is saved. The estimated first load for a new drug is ${v('≈ 1,300–2,000')} compute-s.</p>${rel('add-drug')}` };
  G['faq-proof'] = faq('Does a flag mean the drug caused the side effect?', `<p>No. The FDA side-effect database (FAERS) collects reports that a reaction happened while a person took a drug. A high ≥ N× says the two are reported together unusually often. It is a reason to look closer, not proof of cause. The tool adds "read with care" flags to show when a number is weakest.</p>`, 'caution', 'faq-times', 'g-faers');
  G['faq-red'] = faq('Why is the status block red?', `<p>At least one Class I recall is open for a formulary product. Today: ${v('2')}. It stays red until the FDA ends those recalls or the products leave the formulary. Opening them clears the badges; deciding them does not turn the block green.</p>`, 'status', 'faq-class');
  G['faq-stock'] = faq('Does the tool know what is on the shelves?', `<p>No. It knows the formulary (the approved list) and matches recalls to it by drug names and product codes. Whether a product, strength or lot is in stock is checked by a person. That is what the decision buttons record.</p>`, 'match', 'decision');
  G['faq-undo'] = faq('Can I change a decision?', `<p>Yes. Click a different button. In the full design the new decision is added to the history and the old one stays, so the trail shows both. In the prototype, decisions live only in this browser and the newest one is shown.</p>`, 'decision', 'audit');
  G['faq-overdue'] = faq('What does "overdue" mean?', `<p>A source's last load is older than its usual cycle. Drug labels update daily but were last loaded on 10 Nov, so they are ${v('16 d')} overdue. Overdue data is still shown; it may miss recent changes.</p>`, 'sources', 'topbar');
  G['faq-example'] = faq('What does the dashed "Example" tag mean?', `<p>The value is a made-up example to show how the screen works, not real activity. Examples: the closed case D-0094-2024 and the decision history rows. ${ui('Model')} works the same way for numbers that come from a model, not a measurement.</p>`, 'audit', 'savings');
  G['faq-phi'] = faq('Does it use patient data?', `<p>No. All sources are public: FDA recalls (openFDA), FDA side-effect reports (FAERS, already de-identified by the FDA), drug labels (DailyMed) and drug names (RxNorm). No patient records are loaded.</p>`, 'sources');
  G['faq-ai'] = faq('What does the AI do, and can it be wrong?', `<p>One AI step reads label text to check whether a reaction is mentioned in other words. Its answers are cached and shown next to the plain word search, never alone. It can be wrong, which is why the label check shows both results and links to the label itself. Highlights and screen text are not written by AI; they come from fixed rules.</p>`, 'label-check', 'ai-cost');
  G['faq-dollars'] = faq('Why is cost not in dollars?', `<p>The pilot runs on the platform's Developer Tier, which reports compute-seconds but no price. Type the contract rate into the Cost screen to convert.</p>`, 'cost-sum', 'g-cs');
  G['faq-due'] = faq('Where do due dates come from?', `<p>Hospital rules in this prototype, not FDA requirements: Class I today, Class II 7 days, Class III and the quarterly side-effect review 30 days, counted from the view date. An FDA action is due 7 days after the FDA date. The next step on the Overview is the earliest due item. A real setup would follow the hospital's policy.</p>`, 'recalls', 'faq-class');
  G['faq-spike'] = faq('A drug has a spike of reports. Is something wrong?', `<p>Not necessarily. Companies often send reports in batches. The biggest spike, semaglutide in the week of 20 Apr (${v('7,725')} reports, ${v('20.5×')}), came 97% from one company. Check the "Cause" column on Timeline.</p>`, 'tl-spikes', 'caution');
  G['faq-reset'] = faq('How do I reset the prototype?', `<p>Clear this site's data in the browser, or open the page in a private window. Badges, decisions and the contract rate are stored only in this browser.</p>`, 'start');
  G['faq-tour'] = faq('Is there a guided tour?', `<p>Yes. It walks the 5-minute demo on the real screens, highlighting one part at a time. Use the arrow keys to move and Esc to stop.</p><div class="hg-actions">${tourBtn}</div>`, 'start');

  /* =====================================================================================
     GLOSSARY
     ===================================================================================== */
  const gl = (t, body, ...r) => ({ g: 'Glossary', t, s: '', l: body + (r.length ? rel(...r) : '') });
  G['g-formulary'] = { g: 'Glossary', l: `<p>The hospital's approved drug list. The pilot covers 13 drugs: 8 opioids (fentanyl, morphine, oxycodone, hydrocodone, hydromorphone, methadone, tramadol, buprenorphine) and 5 GLP-1 drugs (semaglutide, liraglutide, dulaglutide, tirzepatide, exenatide).</p>${rel('grid', 'add-drug')}` };
  G['g-opioid'] = { g: 'Glossary', l: `<p>Opioids: strong pain medicines, such as morphine and fentanyl. GLP-1 drugs: diabetes and weight-loss medicines, such as semaglutide (Wegovy, Ozempic) and tirzepatide.</p>` };
  G['g-cs'] = { g: 'Glossary', l: `<p>Seconds of computer time charged by the data platform. Here: job seconds × 1.53 for pipelines. The costliest load used ≈ 401.</p>${rel('cost-sum')}` };
  G['g-inc'] = { g: 'Glossary', l: `<p>Change-aware (↻) pipelines skip, cache or take only new data, so an unchanged day costs less. A full rebuild reprocesses everything every run. ${v('47 / 121')} runs so far were change-aware.</p>${rel('pipes', 'savings')}` };
  G['g-nc'] = { g: 'Glossary', l: `<p>NAION, non-arteritic anterior ischaemic optic neuropathy: sudden loss of blood flow to the optic (eye) nerve, causing vision loss, usually in one eye. On 9 Nov 2026 the FDA required a safety label change for all GLP-1 drugs; labels are not updated yet.</p>${rel('signals')}` };
  G['g-fda'] = gl('FDA', '<p>U.S. Food and Drug Administration. Publishes recalls and collects side-effect reports.</p>', 'g-openfda', 'g-faers');
  G['g-openfda'] = gl('openFDA', '<p>The FDA\'s public data service. The tool reads drug recalls (the "enforcement" data) and product records from it.</p>', 'sources', 'fda-record');
  G['g-faers'] = gl('FAERS', '<p>FDA Adverse Event Reporting System: the FDA\'s database of side-effect reports from doctors, patients and companies. Released quarterly; the newest file here covers Jan–Jun 2026.</p>', 'signals', 'faq-proof');
  G['g-dailymed'] = gl('DailyMed', '<p>The U.S. National Library of Medicine\'s site for official drug labels (package inserts). The label check searches these.</p>', 'label-check');
  G['g-rxnorm'] = gl('RxNorm', '<p>The National Library of Medicine\'s standard list of drug names and their links to products. Used to match recalls to the formulary and to check names when adding a drug.</p>', 'match', 'add-drug');
  G['g-ndc'] = gl('NDC · product code', '<p>National Drug Code: the 10- or 11-digit code on every U.S. drug package. Recall records list them; the tool uses them to match products.</p>', 'match');
  G['g-label'] = gl('Label', '<p>The official prescribing information for a drug, approved by the FDA. "Not on label" means the reaction is not mentioned in it.</p>', 'label-check');
  G['g-recall'] = gl('Recall', '<p>A company removing or correcting a product on the market, reported to and classified by the FDA (Class I, II or III).</p>', 'faq-class');
  G['g-signal'] = gl('Side effect not on label (signal)', '<p>A reaction reported with a drug far more often than expected, and not on its label. Specialists call this a "signal": a reason to investigate, not a finding.</p>', 'signals', 'faq-proof');
  G['g-n'] = gl('≥ N×', '<p>The cautious "times more often than expected" figure. See the FAQ entry.</p>', 'faq-times');
  G['g-load'] = gl('Load', '<p>One build on the data platform: one or more pipelines started together, for example after pulling new recalls.</p>', 'loads');
  G['g-pipeline'] = gl('Pipeline', '<p>One processing step that turns input data into output data, such as "Recalls: pull" or "Labels: AI reader".</p>', 'cost-map', 'pipes');
  G['g-ontology'] = gl('Ontology · objects', '<p>The platform\'s model of the business things the app reads: drugs, recalls, labels, cases, decisions. The "Ontology" column of the pipeline map builds them.</p>', 'cost-map');
  G['g-foundry'] = gl('Foundry · AIP · Developer Tier', '<p>Foundry is the data platform the pilot runs on; AIP is its AI service. Developer Tier is the free tier used here; it shows compute-seconds but no price.</p>', 'faq-dollars');
  G['g-badge'] = gl('Badge · unread', '<p>A red number on the rail counting urgent items not opened yet. Unread items also show a red dot in lists.</p>', 'rail');
  G['g-lot'] = gl('Lot', '<p>A batch number printed on the package. Recalls often name lots; the shelf check confirms whether stock is from an affected lot.</p>', 'match');
  G['g-committee'] = gl('Committee', '<p>The hospital\'s pharmacy and therapeutics (P&amp;T) committee, which decides what is on the formulary. "To committee" raises an item at its next meeting.</p>', 'minutes', 'decision');
  G['g-quarter'] = gl('Quarterly review', '<p>Side effects without an FDA action are reviewed once a quarter, in line with the quarterly FAERS release.</p>', 'signals');

  Object.values(G).forEach(e => { e.l = e.l.replace(/@@([a-z0-9-]+)@@/g, (m, k) => esc((G[k] && G[k].t) || k)); });
  window.HELP_GUIDE = G;
  window.HELP_GROUPS = ['Start here', 'Screens', 'Cost', 'Sources', 'FAQ', 'Glossary'];
  /* nav order inside each group (keys not listed keep their HELP order, after these) */
  window.HELP_ORDER = ['start', 'start-map', 'start-day',
    'overview', 'status', 'kpis', 'grid', 'highlights', 'trend', 'rail', 'topbar', 'qhelp',
    'recalls', 'queue', 'fda-record', 'match', 'decision', 'checklist',
    'signals', 'over-time', 'label-check', 'caution',
    'since', 'reopen', 'timeline', 'tl', 'tl-asof', 'tl-chart', 'tl-week', 'tl-spikes', 'tl-drugs',
    'lookup', 'add-drug', 'minutes', 'rep-recalls', 'rep-signals',
    'cost-sum', 'ai-cost', 'loads', 'cost-map', 'load-pipes', 'pipes', 'savings',
    'sources', 'audit'];
  window.helpGuideFigure = fig;   // exposed for reuse/testing
  window.HELP_GUIDE_NAMES = NAME;
})();
