// Design E in the app, round 5 (R1): the parent side of the sandboxed frame.
// The frame (public/design-e/index.html, sandbox WITHOUT allow-same-origin, CSP connect-src 'none') cannot read this
// origin's localStorage (where the OSDK token lives) or call Foundry. It talks to the parent only by postMessage:
//   frame -> parent   hello · store {key, value} · nav {search, hash} · decide {reqId, id, decision}
//   parent -> frame   init {today, store, files, sources, practice} · file {files, globals, sources, practice}
//                     chip {text, tone, lines} · decided {reqId, id, result}
// Every message is {mssm: 1, type, ...}. The parent checks event.source === the iframe's window and
// event.origin === "null" (the frame's opaque origin), and validates every field. It posts with targetOrigin "*",
// because an opaque origin cannot be named as a target; what it sends is public data (no token, no PHI).
// Only the parent calls Foundry, and only read-only plus validate-only Actions (practice.ts).
import type { Client } from "@osdk/client";
import type { Recall, Signal } from "@/cases/data";
import { type Bundle, type Chip, chipText, type FileSource, type FileUpdate, loadBundle } from "./bridge";
import { type PracticeContext, practiceDecision, type PracticeResult, RECALL_DECISIONS, SIGNAL_DECISIONS } from "./practice";
import type { DataFile } from "./snapshot";

export const MSG = 1;
export const STORE_KEY = /^E\.[A-Za-z0-9_.-]{1,40}$/;
export const STORE_MAX = 20_000;
export const RECALL_ID = /^[A-Z]-\d{4}-\d{4}$/;
export const SIGNAL_ID = /^[a-z0-9-]{1,120}$/;
export const ASOF = /^\d{4}-\d{2}-\d{2}$/;
export const HASH = /^#[a-z0-9\-/]*$/i;
const DECISIONS = new Set([...Object.keys(RECALL_DECISIONS), ...Object.keys(SIGNAL_DECISIONS)]);

export type FrameMsg =
  | { type: "hello" }
  | { type: "store"; key: string; value: string | null }
  | { type: "nav"; search: string; hash: string }
  | { type: "decide"; reqId: number; id: string; decision: string };

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

/** Validate one message from the frame. Anything unexpected = null (ignored). */
export function readFrameMsg(data: unknown): FrameMsg | null {
  if (!isObj(data) || data.mssm !== MSG || typeof data.type !== "string") {
    return null;
  }
  switch (data.type) {
    case "hello":
      return { type: "hello" };
    case "store": {
      const { key, value } = data;
      if (typeof key !== "string" || !STORE_KEY.test(key)) {
        return null;
      }
      if (value !== null && (typeof value !== "string" || value.length > STORE_MAX)) {
        return null;
      }
      return { type: "store", key, value };
    }
    case "nav": {
      const { search, hash } = data;
      if (typeof search !== "string" || typeof hash !== "string" || search.length > 64 || hash.length > 200) {
        return null;
      }
      return { type: "nav", search, hash };
    }
    case "decide": {
      const { reqId, id, decision } = data;
      if (typeof reqId !== "number" || !Number.isInteger(reqId) || reqId < 0 || reqId > 1e9) {
        return null;
      }
      if (typeof id !== "string" || !(RECALL_ID.test(id) || SIGNAL_ID.test(id))) {
        return null;
      }
      if (typeof decision !== "string" || !DECISIONS.has(decision)) {
        return null;
      }
      return { type: "decide", reqId, id, decision };
    }
    default:
      return null;
  }
}

/** ?asof=YYYY-MM-DD from a search string, or null. */
export function asofOf(search: string): string | null {
  const v = new URLSearchParams(search).get("asof");
  return v && ASOF.test(v) ? v : null;
}

/** A hash safe to put in a URL ("" when not). */
export const safeHash = (h: string): string => (h && HASH.test(h) ? h : "");

/** The frame's src: design E + the parent's ?asof and #screen (Q5-04). */
export function frameSrc(base: string, search: string, hash: string): string {
  const a = asofOf(search);
  return `${base}index.html${a ? `?asof=${a}` : ""}${safeHash(hash)}`;
}

/** The parent's own URL for a frame nav: same path, validated ?asof and #hash. */
export function parentUrl(pathname: string, nav: { search: string; hash: string }): string {
  const a = asofOf(nav.search);
  return `${pathname}${a ? `?asof=${a}` : ""}${safeHash(nav.hash)}`;
}

/** Screen name from a hash ("#recalls/D-0788-2026" -> "recalls"). */
export const screenOf = (hash: string): string => (safeHash(hash).replace("#", "") || "overview").split("/")[0];

/** Local calendar day (the officer's today), YYYY-MM-DD. */
export function localDay(d = new Date()): string {
  const p = (x: number) => String(x).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** The chip for a nav: past view = an ?asof before today. */
export function chipFor(sources: FileSource[], nav: { search: string; hash: string }, today: string, tablesDate?: string): Chip {
  const a = asofOf(nav.search);
  return chipText(sources, screenOf(nav.hash), { past: !!a && a < today, tablesDate });
}

/** E.* keys of a storage, for the frame's own in-memory copy. */
export function storeSnapshot(s: Pick<Storage, "length" | "key" | "getItem">): Record<string, string> {
  const out: Record<string, string> = {};
  for (let i = 0; i < s.length; i++) {
    const k = s.key(i);
    if (k && STORE_KEY.test(k)) {
      const v = s.getItem(k);
      if (v != null && v.length <= STORE_MAX) {
        out[k] = v;
      }
    }
  }
  return out;
}

// --- one bundle per session (R17): leaving and coming back to /app does not read everything again ------------------
export type Manifest = { order: string[]; snap: Partial<Record<DataFile | "tables", string>> };

export type Session = {
  sources: FileSource[];
  globals: Record<string, string>;
  bundle: Bundle | null;
  maps: { recalls: Map<string, Recall>; signals: Map<string, Signal> } | null;
  done: Promise<Bundle | null>;
  tablesDate?: string;
  practice: () => PracticeContext | null;
  listen: (f: (u: FileUpdate) => void) => () => void;
};

let session: Session | null = null;

export function startSession(client: Client, base: string): Session {
  if (session) {
    return session;
  }
  const listeners = new Set<(u: FileUpdate) => void>();
  const s: Session = {
    sources: [],
    globals: {},
    bundle: null,
    maps: null,
    done: Promise.resolve(null),
    practice: () => {
      const data = s.sources.find((x) => x.file === "data.js");
      return s.maps && data?.mode === "live" ? { client, recalls: s.maps.recalls, signals: s.maps.signals } : null;
    },
    listen: (f) => {
      listeners.add(f);
      return () => listeners.delete(f);
    },
  };
  s.done = fetch(`${base}mssm-manifest.json`)
    .then((r) => {
      if (!r.ok) {
        throw new Error(`mssm-manifest.json: HTTP ${r.status} (run npm run sync:design-e)`);
      }
      return r.json() as Promise<Manifest>;
    })
    .then((m) => {
      s.tablesDate = m.snap.tables;
      const snap = Object.fromEntries(Object.entries(m.snap).filter(([k]) => k !== "tables")) as Partial<Record<DataFile, string>>;
      return loadBundle(client, base, snap, (u) => {
        s.sources = u.sources;
        Object.assign(s.globals, u.globals);
        if (u.recalls && u.signals) {
          s.maps = { recalls: u.recalls, signals: u.signals };
        }
        listeners.forEach((f) => f(u));
      });
    })
    .then((b) => {
      s.bundle = b;
      s.sources = b.sources;
      listeners.forEach((f) => f({ files: [], globals: {}, sources: b.sources }));
      return b;
    })
    .catch((e: unknown) => {
      s.sources = s.sources.map((x) => (x.mode === "loading" ? { ...x, mode: "snapshot", note: String(e).slice(0, 160) } : x));
      listeners.forEach((f) => f({ files: [], globals: {}, sources: s.sources }));
      return null;
    });
  session = s;
  return s;
}

/** Test hook. */
export const resetSession = (): void => {
  session = null;
};

/** Wire a frame to the session. Returns the cleanup. */
export function connectFrame(frame: HTMLIFrameElement, s: Session, host: Window = window): () => void {
  const today = localDay();
  let nav = { search: "", hash: "" };
  const post = (m: Record<string, unknown>) => frame.contentWindow?.postMessage({ mssm: MSG, ...m }, "*");
  const practiceOn = () => !!s.practice();
  const sendChip = () => post({ type: "chip", ...chipFor(s.sources, nav, today, s.tablesDate) });

  const onMsg = (e: MessageEvent) => {
    if (e.source !== frame.contentWindow || e.origin !== "null") {
      return;
    }
    const m = readFrameMsg(e.data);
    if (!m) {
      return;
    }
    if (m.type === "hello") {
      post({ type: "init", today, store: storeSnapshot(host.localStorage), files: { ...s.globals }, sources: s.sources, practice: practiceOn() });
      sendChip();
    } else if (m.type === "store") {
      try {
        if (m.value === null) {
          host.localStorage.removeItem(m.key);
        } else {
          host.localStorage.setItem(m.key, m.value);
        }
      } catch {
        // storage full or blocked: the frame keeps its in-memory copy
      }
    } else if (m.type === "nav") {
      nav = { search: m.search, hash: m.hash };
      const url = parentUrl(host.location.pathname, nav);
      if (url !== host.location.pathname + host.location.search + host.location.hash) {
        host.history.replaceState(host.history.state, "", url);
      }
      sendChip();
    } else if (m.type === "decide") {
      const ctx = s.practice();
      const reply = (result: PracticeResult) => post({ type: "decided", reqId: m.reqId, id: m.id, result });
      if (!ctx) {
        reply({ ok: false, step: "open case", label: "Foundry check off", reason: "Snapshot data: no live record to check" });
        return;
      }
      practiceDecision(ctx, m.id, m.decision).then(reply, (err: unknown) =>
        reply({ ok: false, step: "open case", label: "Check failed", reason: String(err).slice(0, 200) }),
      );
    }
  };
  host.addEventListener("message", onMsg);
  const off = s.listen((u) => {
    post({ type: "file", files: u.files, globals: u.globals, sources: u.sources, practice: practiceOn() });
    sendChip();
  });
  return () => {
    host.removeEventListener("message", onMsg);
    off();
  };
}
