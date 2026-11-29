/* Design E · Help entry "AI label reader: before → after" (A042 slice 1).
   Reads window.AI_EXAMPLES (analytics-review/ai_examples.js: real label text, real AI terms for prompts p1/p2,
   real screen verdicts; the text around each term is found by a script, not the model's own quote).
   Load after help-guide.js and ai_examples.js, before index.html's main script merges HELP_GUIDE. */
(function () {
  'use strict';
  const G = window.HELP_GUIDE, EX = window.AI_EXAMPLES;
  if (!G || !EX) return;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const BY = { ai_term_exact: 'AI term · same words', synonym_high: 'Synonym table · strong', synonym_medium: 'Synonym table · possible',
    text_exact: 'Word search', text: 'Word search', none: 'No match', not_on_label: 'No match' };
  const by = k => BY[k] || esc(String(k || '–').replace(/_/g, ' '));
  const mark = (span, term) => { const i = span.toLowerCase().indexOf(term.toLowerCase());
    return i < 0 ? esc(span) : esc(span.slice(0, i)) + '<mark>' + esc(span.slice(i, i + term.length)) + '</mark>' + esc(span.slice(i + term.length)); };
  const drugCap = d => d.charAt(0).toUpperCase() + d.slice(1);

  const card = (e, n) => {
    const terms = (e.after && e.after.terms) || [];
    const p1 = (e.promptBefore && e.promptBefore.terms) || [];
    const scr = e.screenEffect || [];
    const drop = (e.droppedOrRejected || []).filter(d => d.item);
    return `<section class="aib">
      <div class="aib-h"><b>Example ${n} · ${esc(drugCap(e.drug))} · ${esc(e.sectionName)}</b><span class="mute3 f12">Label v${esc(e.version)} · ${esc(e.labelEffective || '')}</span></div>
      <div class="aib-g">
        <div><p class="aib-k">1 · Before: label text</p><blockquote>${esc(e.before.excerpt)}</blockquote><p class="f12 mute3">${esc(e.sectionChars)} characters in the section · excerpt</p></div>
        <div><p class="aib-k">2 · After: terms the AI listed</p>
          ${terms.length ? `<ul class="aib-t">${terms.map(t => `<li><span class="chipx">${esc(t.term)}</span><span class="f12 ${t.grounding === 'exact' ? 'tx-green' : 'tx-amber'}">${t.grounding === 'exact' ? '✓ found in text' : '▲ ' + esc(t.grounding)}</span>${t.textSpan ? `<span class="aib-s">${mark(t.textSpan, t.term)}</span>` : ''}</li>`).join('')}</ul>`
                       : '<p class="f13 mute">No per-term output saved for this label.</p>'}
          ${p1.length ? `<p class="aib-k" style="margin-top:12px">Earlier prompt (p1) listed</p><ul class="aib-p1">${p1.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
        </div>
      </div>
      ${drop.length ? `<p class="aib-k">3 · Dropped or changed</p><ul class="aib-d">${drop.map(d => `<li><b>${esc(d.item)}</b> · ${esc(d.why)}</li>`).join('')}</ul>` : ''}
      ${scr.length ? `<p class="aib-k">4 · Effect on screen</p><table class="aib-x"><thead><tr><th>FAERS reaction</th><th>On screen</th><th>Decided by</th><th class="num">Reports</th></tr></thead><tbody>${scr.map(s => `<tr><td>${esc(s.faersTerm)}</td><td>${esc(s.onScreen)}</td><td>${by(s.matchedBy)}</td><td class="num">${s.reports == null ? '–' : esc(s.reports)}</td></tr>`).join('')}</tbody></table>` : ''}
      ${e.verdictNote ? `<p class="f13 aib-n">${esc(e.verdictNote)}</p>` : ''}
    </section>`;
  };

  G['ai-reader'] = {
    g: 'Sources', t: 'AI label reader: before → after',
    s: 'What the AI reads, what it returns, and what changes on screen.',
    l: `<h3>How it works, in 5 steps</h3>
      <ol class="aib-steps">
        <li><b>Label section text.</b> Short sections of each current label (boxed warning, contraindications, warnings) come from DailyMed.</li>
        <li><b>AI reader lists side-effect terms.</b> Model: Claude Sonnet 5.5 through AIP, prompt p2. One call per section; answers are cached.</li>
        <li><b>Code check.</b> Every term must appear in the section text, word for word. A term that is not found is rejected.</li>
        <li><b>Match to FAERS reactions.</b> Each FAERS reaction is checked against the label by plain word search, the AI terms, and a synonym table (for example "Ileus paralytic" ↔ "paralytic ileus").</li>
        <li><b>Verdict.</b> Found by any route → on label. Found by none → <b>not on label</b>, shown on the Side effects screen.</li>
      </ol>
      <div class="aib-honest"><b>What the AI changes today</b><p>In the saved runs, every term the AI returned (37 of 37) also appears word for word in its section, so plain word search finds the same terms. Verdicts that differ from plain word search come from the synonym table, not the AI. The AI's value so far is a tidy term list for the reviewer and a base for long sections; this is measured, not assumed (A042, B7).</p></div>
      <h3>Four real examples</h3>
      <p class="f13 mute">Label text, AI terms and screen verdicts are real (saved run output, 4 Nov). The words shown around each term are found by a script in the real label; the model's own quote is kept in Foundry.</p>
      ${EX.map((e, i) => card(e, i + 1)).join('')}`,
  };
  G['asof'] = {
    g: 'Screens', t: 'As-of date (top bar)',
    s: 'One date for the whole tool: drag back to see what was true on that day.',
    l: `<h3>What it does</h3>
      <p>The blue date field at the top right ("VIEW DATE · Thu 26 Nov 2026 ▾") sets one date for the whole tool. Click it to open the picker, or use <b>‹ ›</b> to step one day. Every screen but Help redraws to that day in a few milliseconds. The field turns amber ("PAST VIEW") and a <b>↺ Today</b> button appears. A one-time hint points to it on first visit.</p>
      <h3>How to change it</h3>
      <ul><li><b>Drag</b> the slider (the last 12 months).</li><li><b>Type or pick</b> any date back to 2019 (recalls go back that far).</li>
      <li><b>Step</b> one day or one week.</li><li><b>Jump</b>: yesterday, 10 days, 2 months, 6 months, 1 year, or an event (last load, FAERS file out, FDA NAION action).</li></ul>
      <p>The date is kept in the address (<code>?asof=2026-07-15</code>), so a past view can be shared as a link.</p>
      <h3>What each tag means</h3>
      <table class="aib-x"><thead><tr><th>Tag</th><th>Meaning</th><th>Example</th></tr></thead><tbody>
      <tr><td><span class="tg">Exact</span></td><td>Rebuilt from source dates</td><td>Recalls open on 15 Jul 2026: 21 on the formulary, 100 for the 13 drugs</td></tr>
      <tr><td><span class="tg a">≈ Approx</span></td><td>Uses the FAERS files published by that day, but today's labels</td><td>On 15 Jul 2026 only the Q1 file was out (28 Apr), so 32 side effects, not 36</td></tr>
      <tr><td><span class="tg t">Today only</span></td><td>No history kept, so it is hidden in a past view</td><td>One-company share of reports</td></tr></tbody></table>
      <h3>Rules</h3>
      <ul><li>A recall counts as open on a day if the FDA reported it on or before that day and it had not ended.</li>
      <li>A FAERS quarter counts only from the day its file came out (Q1 2026: 28 Apr; Q2 2026: 30 Jul; taken from the file times, an estimate). Before that the chart shows a hatched gap with the release date.</li>
      <li>Charts draw only what was known by the date; the axes stay fixed so bars do not jump.</li>
      <li>Two recalls marked "Completed" have no end date; they count as closed (so 30 Jun 2025 shows 8 open, or 10 if they were still open).</li></ul>`,
  };
  if (window.HELP_GUIDE_NAMES) window.HELP_GUIDE_NAMES['asof'] = 'As-of date (top bar)';
  if (window.HELP_GUIDE_NAMES) window.HELP_GUIDE_NAMES['ai-reader'] = 'AI label reader: before → after';
  const O = window.HELP_ORDER;
  if (O && !O.includes('asof')) O.splice(O.indexOf('topbar') + 1, 0, 'asof');
  if (O && !O.includes('ai-reader')) O.splice(O.indexOf('sources') + 1, 0, 'ai-reader');
  // B7: honest wording on the two entries that overclaimed
  const fix = (k, a, b) => { if (G[k] && G[k].l && G[k].l.includes(a)) G[k].l = G[k].l.replace(a, b); };
  fix('label-check', 'some are also read by an AI reader that looks for the same meaning in other words.',
      'some short sections are also read by an AI reader that lists side-effect terms; a synonym table catches the same reaction written another way. See <a href="#help/ai-reader">AI label reader: before → after</a>.');
  fix('faq-ai', 'One AI step reads label text to check whether a reaction is mentioned in other words.',
      'One AI step reads short label sections and lists the side-effect terms they name; a code check keeps only terms found word for word. Today every AI term is also found by plain word search (<a href="#help/ai-reader">examples</a>).');
})();
