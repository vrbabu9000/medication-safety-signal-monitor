/* Design E in the app, round 5 (R1): the frame side. Copied by tools/app/sync_design_e.mjs to
   apps/morning-run/public/design-e/mssm-frame.js, with `window.MSSM_ORDER = [...]` put in front of it.
   The app frames design E with sandbox="allow-scripts …" and NO allow-same-origin, plus a CSP (script-src 'self';
   connect-src 'none'). So this frame has an opaque origin: no access to the app's storage or token, no network calls.
   It talks to the parent only by postMessage ({mssm: 1, type, ...}):
     frame -> parent   hello · store {key, value} · nav {search, hash} · decide {reqId, id, decision}
     parent -> frame   init {today, store, files, sources, practice} · file {files, globals, sources, practice}
                       chip {text, tone, lines} · decided {reqId, id, result}
   Not inside the app (window.parent === window, or no answer in 1.5 s): plain design E on its snapshot files. */
(function () {
  "use strict";
  var ORDER = window.MSSM_ORDER || [];
  var DATA = {
    "data.js": ["RECALLS", "SIGNALS"],
    "asof.js": ["ASOF_DATA"],
    "loads.js": ["LOADS", "GRAPH"],
    "timeline.js": ["TL"],
    "recall_codes.js": ["RCODES"],
    "faers.js": ["FA"],
  };
  var GLOBALS = { RECALLS: 1, SIGNALS: 1, ASOF_DATA: 1, LOADS: 1, GRAPH: 1, TL: 1, RCODES: 1, FA: 1, MSSM_RATE: 1 };
  var DECISIONS = { "Affects stock": 1, "No match": 1, "Can't tell yet": 1, "No action": 1, Watch: 1, "To committee": 1 };
  var FIRST_RENDER_MS = 2500;
  var HELLO_MS = 1500;

  function loadScripts(list, done) {
    if (!list.length) {
      if (done) done();
      return;
    }
    list.forEach(function (s, i) {
      var el = document.createElement("script");
      el.src = s;
      el.async = false; // keep design E's order
      if (i === list.length - 1 && done) {
        el.onload = done;
        el.onerror = done;
      }
      document.body.appendChild(el);
    });
  }

  var inApp = false;
  try {
    inApp = window.parent !== window;
  } catch (e) {
    inApp = true;
  }
  if (!inApp) {
    loadScripts(ORDER);
    return;
  }

  var parentOrigin = new URL(location.href).origin; // the frame's own origin is "null"; its URL's origin is the app's
  var state = { initd: false, started: false, loaded: false, reloading: false, live: {}, sources: [], practice: false, queue: [] };
  var mem = {};

  function post(m) {
    m.mssm = 1;
    window.parent.postMessage(m, parentOrigin);
  }
  function isObj(v) {
    return !!v && typeof v === "object" && !Array.isArray(v);
  }
  function liveFiles() {
    var out = {};
    (state.sources || []).forEach(function (s) {
      if (s && s.mode === "live" && DATA[s.file]) out[s.file] = 1;
    });
    return out;
  }
  function fileIsLive(f) {
    return !!liveFiles()[f] && DATA[f].every(function (g) { return g in state.live; });
  }
  function settled(f) {
    var s = (state.sources || []).filter(function (x) { return x.file === f; })[0];
    return !!s && s.mode !== "loading";
  }
  function mergeGlobals(g) {
    if (!isObj(g)) return [];
    var got = [];
    Object.keys(g).forEach(function (k) {
      if (GLOBALS[k] && typeof g[k] === "string" && g[k].length < 8e6) {
        state.live[k] = g[k];
        got.push(k);
      }
    });
    return got;
  }
  function setSources(src) {
    if (Array.isArray(src)) state.sources = src.filter(isObj);
  }

  /* ---------- storage: an in-memory copy of the app's E.* keys; every write goes back to the parent ---------- */
  var KEY = /^E\.[A-Za-z0-9_.-]{1,40}$/;
  window.MSSM_STORE = {
    get: function (k) {
      return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null;
    },
    set: function (k, v) {
      if (!KEY.test(k)) return;
      if (v == null) delete mem[k];
      else mem[k] = String(v);
      post({ type: "store", key: k, value: v == null ? null : String(v) });
    },
  };

  /* ---------- start design E ---------- */
  function start() {
    if (state.started) return;
    state.started = true;
    Object.keys(state.live).forEach(function (k) {
      try {
        window[k] = JSON.parse(state.live[k]);
      } catch (e) {
        delete state.live[k];
      }
    });
    var list = ORDER.filter(function (f) {
      return !(DATA[f] && fileIsLive(f));
    });
    loadScripts(list, afterLoad);
  }

  function afterLoad() {
    state.loaded = true;
    installChip();
    installPractice();
    var q = state.queue;
    state.queue = [];
    q.forEach(applyLate);
    sendNav();
  }

  /* A file that arrives after design E started: loads swap in place (design E keeps references to the same array /
     object); anything else reloads the frame once (the parent keeps the bundle, so the reload starts live at once). */
  function applyLate(file) {
    if (file === "loads.js" && fileIsLive("loads.js")) {
      try {
        var L = window.LOADS, nl = JSON.parse(state.live.LOADS);
        if (Array.isArray(L) && Array.isArray(nl)) L.splice.apply(L, [0, L.length].concat(nl));
        var G = window.GRAPH, ng = JSON.parse(state.live.GRAPH);
        if (isObj(G) && isObj(ng)) Object.assign(G, ng);
        if (state.live.MSSM_RATE) window.MSSM_RATE = JSON.parse(state.live.MSSM_RATE);
        var refresh = window.MSSM_REFRESH || window.route;
        if (typeof refresh === "function") refresh();
      } catch (e) {
        /* keep the snapshot */
      }
      return;
    }
    if (DATA[file] && fileIsLive(file) && !state.reloading) {
      state.reloading = true;
      location.reload();
    }
  }

  function onFiles(files) {
    if (!Array.isArray(files)) return;
    files.forEach(function (f) {
      if (typeof f !== "string" || !DATA[f]) return;
      if (!state.started) {
        if (f === "data.js") start();
      } else if (!state.loaded) {
        state.queue.push(f);
      } else {
        applyLate(f);
      }
    });
  }

  /* ---------- messages from the parent ---------- */
  window.addEventListener("message", function (e) {
    if (e.source !== window.parent || e.origin !== parentOrigin) return;
    var m = e.data;
    if (!isObj(m) || m.mssm !== 1 || typeof m.type !== "string") return;
    if (m.type === "init" && !state.initd) {
      state.initd = true;
      window.MSSM_APP = true;
      if (typeof m.today === "string" && /^\d{4}-\d{2}-\d{2}$/.test(m.today)) window.MSSM_TODAY = m.today;
      if (isObj(m.store)) {
        Object.keys(m.store).forEach(function (k) {
          if (KEY.test(k) && typeof m.store[k] === "string") mem[k] = m.store[k];
        });
      }
      mergeGlobals(m.files);
      setSources(m.sources);
      state.practice = m.practice === true;
      // First render (QA Q5-06): as soon as the Ontology read has ended (live, or failed = snapshot), else after 2.5 s.
      if (settled("data.js")) start();
      else setTimeout(start, FIRST_RENDER_MS);
    } else if (m.type === "file" && state.initd) {
      mergeGlobals(m.globals);
      setSources(m.sources);
      state.practice = m.practice === true;
      onFiles(m.files);
      decorateSoon();
    } else if (m.type === "chip") {
      setChip(m);
    } else if (m.type === "decided") {
      if (typeof m.id === "string" && isObj(m.result)) {
        results[m.id] = {
          ok: m.result.ok === true,
          label: String(m.result.label || ""),
          step: String(m.result.step || ""),
          reason: m.result.reason == null ? "" : String(m.result.reason),
        };
        decorateSoon();
      }
    }
  });

  // hello until the parent answers; no answer = not inside the app after all -> plain design E (snapshot files).
  var t0 = Date.now();
  (function hello() {
    if (state.initd) return;
    if (Date.now() - t0 > HELLO_MS) {
      state.initd = true;
      state.started = true;
      loadScripts(ORDER);
      return;
    }
    post({ type: "hello" });
    setTimeout(hello, 300);
  })();

  /* ---------- nav: the parent mirrors ?asof and #screen in its own URL ---------- */
  function sendNav() {
    post({ type: "nav", search: location.search.slice(0, 64), hash: location.hash.slice(0, 200) });
  }
  window.addEventListener("hashchange", sendNav);
  window.addEventListener("mssm:nav", sendNav);

  /* ---------- source chip (textContent only) ---------- */
  var CSS =
    "#mssm-src{cursor:pointer}" +
    "#mssm-src.live{border-color:var(--green-line);background:var(--green-fill);color:var(--green)}" +
    "#mssm-src-pop{position:fixed;z-index:61;width:320px;background:var(--ink);color:#fff;border-radius:8px;padding:12px 14px;box-shadow:0 12px 32px rgba(16,24,40,.28);font-size:13px;line-height:19px}" +
    "#mssm-src-pop[hidden]{display:none}" +
    "#mssm-src-pop b{font-weight:600}" +
    "#mssm-src-pop .r{display:flex;justify-content:space-between;gap:8px;padding:3px 0}" +
    "#mssm-src-pop .n{color:#B9C6D4;font-size:12px;line-height:16px;padding:0 0 4px}" +
    ".mssm-prac{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:8px}" +
    ".mssm-prac .tg{margin-left:0}";
  var chip = null, pop = null, lastChip = null;

  function el(tag, cls, text) {
    var x = document.createElement(tag);
    if (cls) x.className = cls;
    if (text != null) x.textContent = text;
    return x;
  }

  function installChip() {
    var style = el("style");
    style.textContent = CSS;
    document.head.appendChild(style);
    chip = el("button", "chip", "Snapshot · loading live");
    chip.type = "button";
    chip.id = "mssm-src";
    chip.title = "Where this screen's numbers come from";
    chip.setAttribute("aria-haspopup", "dialog");
    chip.setAttribute("aria-expanded", "false");
    var right = document.querySelector(".bar .right");
    if (right) right.insertBefore(chip, right.firstChild);
    pop = el("div");
    pop.id = "mssm-src-pop";
    pop.setAttribute("role", "dialog");
    pop.setAttribute("aria-label", "Data sources");
    pop.hidden = true;
    document.body.appendChild(pop);
    chip.addEventListener("click", function (e) {
      e.stopPropagation();
      pop.hidden = !pop.hidden;
      chip.setAttribute("aria-expanded", String(!pop.hidden));
      var r = chip.getBoundingClientRect();
      pop.style.top = r.bottom + 6 + "px";
      pop.style.left = Math.max(8, r.right - 320) + "px";
    });
    document.addEventListener("click", function (e) {
      if (!pop.hidden && !(e.target && e.target.closest && e.target.closest("#mssm-src-pop"))) closePop(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !pop.hidden) closePop(true);
    });
    if (lastChip) setChip(lastChip);
  }
  function closePop(focus) {
    pop.hidden = true;
    chip.setAttribute("aria-expanded", "false");
    if (focus) chip.focus();
  }

  function setChip(m) {
    lastChip = m;
    if (!chip) return;
    var tone = { live: "live", snapshot: "amber", mixed: "", none: "" }[m.tone];
    chip.textContent = String(m.text || "").slice(0, 60);
    chip.className = ("chip " + (tone == null ? "" : tone)).trim();
    pop.textContent = "";
    pop.appendChild(el("b", "", "Data sources · this screen"));
    (Array.isArray(m.lines) ? m.lines : []).slice(0, 12).forEach(function (l) {
      if (!isObj(l)) return;
      var r = el("div", "r");
      r.appendChild(el("span", "", String(l.label || "")));
      r.appendChild(el("span", "", String(l.line || "")));
      pop.appendChild(r);
      if (l.note) pop.appendChild(el("div", "n", String(l.note)));
    });
  }

  /* ---------- practice decisions: validate only, in the parent ---------- */
  var results = {}, queued = false, reqN = 0;

  function shortReason(t) {
    var w = String(t).trim().split(/\s+/);
    return w.length <= 6 ? String(t).trim() : w.slice(0, 6).join(" ") + "…";
  }
  function span(cls, text, title) {
    var s = el("span", cls, text);
    if (title) s.title = title;
    return s;
  }
  function tagNodes(r) {
    var out = [span("tg t", "Practice · not saved in Foundry")];
    if (!state.practice) {
      out.push(span("tg", "Foundry check off · snapshot"));
      return out;
    }
    if (!r) return out;
    if (r.pending) {
      out.push(span("tg", "Foundry check…"));
    } else if (r.ok) {
      out.push(span("st green", "✓ Valid · would " + r.step));
    } else if (r.label === "Check failed") {
      out.push(span("st amber", "Check failed · try again", r.reason));
    } else {
      out.push(span("st amber", "▲ " + r.label + (r.reason ? " · " + shortReason(r.reason) : ""), r.reason));
    }
    return out;
  }
  function decorate() {
    queued = false;
    document.querySelectorAll(".decide").forEach(function (group) {
      var b = group.querySelector("[data-dec]");
      var id = b && b.dataset.dec;
      if (!id) return;
      var tag = group.nextElementSibling;
      if (!tag || !tag.classList.contains("mssm-prac")) {
        tag = el("div", "mssm-prac");
        tag.setAttribute("role", "status");
        group.parentNode.insertBefore(tag, group.nextSibling);
      }
      var nodes = tagNodes(results[id]);
      var sig = nodes.map(function (n) { return n.className + "|" + n.textContent + "|" + (n.title || ""); }).join("/");
      if (tag.getAttribute("data-sig") !== sig) {
        tag.textContent = "";
        nodes.forEach(function (n) { tag.appendChild(n); });
        tag.setAttribute("data-sig", sig);
      }
    });
  }
  function decorateSoon() {
    if (!queued && state.loaded) {
      queued = true;
      requestAnimationFrame(decorate);
    }
  }
  function installPractice() {
    new MutationObserver(decorateSoon).observe(document.body, { childList: true, subtree: true });
    decorate();
    // Registered after design E's own click handler, which keeps its local mark as before.
    document.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-dec]") : null;
      if (!b || b.disabled || !state.practice) return;
      var id = b.dataset.dec || "";
      var decision = (b.textContent || "").trim();
      if (!DECISIONS[decision]) return;
      results[id] = { pending: true };
      decorateSoon();
      post({ type: "decide", reqId: ++reqN, id: id, decision: decision });
    });
  }
})();
