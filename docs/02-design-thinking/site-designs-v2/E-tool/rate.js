/* Design E · $ rate parsing (fix round 6, N-02). One rule for the Cost rate box:
   a rate is valid only when the whole text is a plain decimal from 0.001 to 1,000 ($ per compute-hour).
   The box commits on blur or Enter only; while typing it validates and warns, and never saves. */
(function () {
  'use strict';
  window.RATE_MIN = 0.001; window.RATE_MAX = 1000;
  // -> {ok:true, v} | {ok:false, empty:true} | {ok:false, msg}
  window.parseRate = function (text) {
    const t = String(text == null ? '' : text).trim().replace(/^\$/, '');
    if (t === '') return { ok: false, empty: true };
    if (!/^\d*\.?\d+$/.test(t)) return { ok: false, msg: '▲ Numbers only, e.g. 0.05' };
    const v = Number(t);
    if (!(v >= window.RATE_MIN && v <= window.RATE_MAX)) return { ok: false, msg: '▲ Type a rate from $0.001 to $1,000' };
    return { ok: true, v };
  };
})();
