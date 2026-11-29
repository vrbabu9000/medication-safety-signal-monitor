// Design E in the app (A046): the live data bridge. The React parent loads every data file design E needs with the
// signed-in OSDK client, read-only; any file that cannot be loaded live falls back to its snapshot, and says so.
//   data.js          RECALLS, SIGNALS   <- Ontology (MssmRecall, MssmSignal) + hand-written glosses from the snapshot
//   loads.js         LOADS              <- compute ledger (job receipts, A035) ; GRAPH stays the snapshot's (code lineage)
//   asof.js, timeline.js, faers.js, recall_codes.js <- dataset app_design_e_payload when its RID is set, else snapshot
// Round 5 (R1): the bundle is sent to a sandboxed frame by postMessage (host.ts), one file at a time as each read ends
// (onFile), so design E can render on its snapshot at once and swap to live data as it arrives (QA Q5-06).
import { MssmRecall, MssmSignal } from "@mssm-morning-run/sdk";
import type { Client } from "@osdk/client";
import { Datasets } from "@osdk/foundry";
import type { Recall, Signal } from "@/cases/data";
import { loadLedger } from "@/cost/data";
import { FLAT_RATE } from "@/cost/ledger";
import { parseCsv } from "@/faers/rules";
import { track } from "@/run/queryLog";
import { designFromOntology, glossesFrom, type RawRecall, type RawSignal, signalKey } from "./designData";
import { buildLoads, extendGraph, type Graph } from "./loads";
import { PAYLOAD, PAYLOAD_KEYS, parsePayload, type PayloadRow } from "./payload";
import { DATA_FILES, DATA_FILE_NAMES, type DataFile, fetchSnapshot } from "./snapshot";

/** loading = a live read is still running (design E shows the snapshot meanwhile). */
export type SourceMode = "live" | "snapshot" | "loading";
export type FileSource = {
  file: DataFile;
  label: string;
  mode: SourceMode;
  /** ISO time of the live read. */
  at?: string;
  /** ISO day the snapshot file was made. */
  snapshotDate?: string;
  /** Why a file is a snapshot, or what the live read noticed (e.g. new recalls with no hand-written name). */
  note?: string;
};

export type Bundle = {
  sources: FileSource[];
  /** window global -> JSON text. Only for live files; snapshot files are loaded as scripts by design E itself. */
  globals: Record<string, string>;
  /** Live objects for the practice decisions (keyed like design E: recall id, signal key). */
  recalls: Map<string, Recall>;
  signals: Map<string, Signal>;
  /** Simple counts for the parent page and the checks. */
  counts: Record<string, number>;
};

const TIMEOUT_MS = { ontology: 30_000, ledger: 60_000, payload: 60_000 };

export function withTimeout<T>(p: Promise<T>, ms: number, what: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error(`${what}: no answer in ${Math.round(ms / 1000)} s`)), ms);
    p.then(
      (v) => {
        clearTimeout(t);
        resolve(v);
      },
      (e: unknown) => {
        clearTimeout(t);
        reject(e instanceof Error ? e : new Error(String(e)));
      },
    );
  });
}

async function fetchAllPages<T>(name: string, page: (token?: string) => Promise<{ data: T[]; nextPageToken?: string }>): Promise<T[]> {
  const out: T[] = [];
  let token: string | undefined;
  do {
    const r = await track(name, () => page(token), (x) => x.data.length);
    out.push(...r.data);
    token = r.nextPageToken;
  } while (token);
  return out;
}

/** The same filters as the 26 Nov pull (DesignData.tsx): active recalls on formulary products; top-3 ranked signals. */
export async function loadOntology(client: Client): Promise<{ recalls: Recall[]; signals: Signal[] }> {
  const [recalls, signals] = await Promise.all([
    fetchAllPages("design E · recalls", (t) =>
      client(MssmRecall).where({ isActive: true, nMatchedProducts: { $gt: 0 } }).fetchPage({ $pageSize: 500, $nextPageToken: t }),
    ),
    fetchAllPages("design E · signals", (t) =>
      client(MssmSignal).where({ isRanked: true, rankInBucket: { $lte: 3 } }).fetchPage({ $pageSize: 500, $nextPageToken: t }),
    ),
  ]);
  return { recalls, signals };
}

export async function loadPayloadRows(client: Client, rid: string): Promise<PayloadRow[]> {
  const res = await track("design E · payload dataset", () => Datasets.Datasets.readTable(client, rid, { format: "CSV", columns: [...PAYLOAD.columns] }));
  if (!res.ok) {
    throw new Error(`readTable ${PAYLOAD.name}: HTTP ${res.status}`);
  }
  return parseCsv(await res.text()) as unknown as PayloadRow[];
}

const errText = (e: unknown): string => (e instanceof Error ? e.message : String(e)).slice(0, 160);

/** One finished read: the files it settled (live or snapshot), their live globals, and every source as it now stands. */
export type FileUpdate = {
  files: DataFile[];
  globals: Record<string, string>;
  sources: FileSource[];
  /** The live objects behind data.js (filled once the Ontology read ends), for the practice checks. */
  recalls?: Map<string, Recall>;
  signals?: Map<string, Signal>;
};

/** Build the bundle. `base` = URL folder of the served design E copy; `snapDates` = file -> ISO day (from the sync).
 *  `onFile` is called as each read ends (also with the first, all-"loading" state, files = []). */
export async function loadBundle(
  client: Client,
  base: string,
  snapDates: Partial<Record<DataFile, string>>,
  onFile?: (u: FileUpdate) => void,
): Promise<Bundle> {
  const now = () => new Date().toISOString();
  const src = new Map<DataFile, FileSource>(
    DATA_FILE_NAMES.map((f) => [f, { file: f, label: DATA_FILES[f].label, mode: "loading", snapshotDate: snapDates[f] }]),
  );
  const live = (f: DataFile, note?: string) => src.set(f, { ...src.get(f)!, mode: "live", at: now(), note });
  const snap = (f: DataFile, note: string) => src.set(f, { ...src.get(f)!, mode: "snapshot", note });
  const globals: Record<string, string> = {};
  const recalls = new Map<string, Recall>();
  const signals = new Map<string, Signal>();
  const emit = (files: DataFile[]) => {
    if (!onFile) {
      return;
    }
    const g: Record<string, string> = {};
    files.forEach((f) => [...DATA_FILES[f].globals, ...(f === "loads.js" ? ["MSSM_RATE"] : [])].forEach((k) => k in globals && (g[k] = globals[k])));
    try {
      onFile({ files, globals: g, sources: DATA_FILE_NAMES.map((f) => src.get(f)!), recalls, signals });
    } catch {
      // a listener error must not stop the reads
    }
  };
  if (!PAYLOAD.rid) {
    Object.values(PAYLOAD_KEYS).forEach((f) => snap(f, `${PAYLOAD.name} not built yet`));
  }
  emit([]);
  const counts: Record<string, number> = {};

  const ontologyTask = (async () => {
    try {
      const [snapData, o] = await Promise.all([
        fetchSnapshot(base, "data.js"),
        withTimeout(loadOntology(client), TIMEOUT_MS.ontology, "Ontology"),
      ]);
      const d = designFromOntology(o.recalls as unknown as RawRecall[], o.signals as unknown as RawSignal[], glossesFrom(snapData));
      const ok = { recalls: new Set(d.RECALLS.map((r) => r.id)), signals: new Set(d.SIGNALS.map((x) => x.key)) };
      globals.RECALLS = JSON.stringify(d.RECALLS);
      globals.SIGNALS = JSON.stringify(d.SIGNALS);
      o.recalls.forEach((r) => ok.recalls.has(String(r.recallNumber)) && recalls.set(String(r.recallNumber), r));
      o.signals.forEach((s) => {
        const k = signalKey(String(s.ingredientName ?? ""), String(s.pt ?? ""));
        if (ok.signals.has(k)) {
          signals.set(k, s);
        }
      });
      counts.recalls = d.RECALLS.length;
      counts.signals = d.SIGNALS.length;
      const notes = [
        d.missingGloss.length ? `${d.missingGloss.length} new rows, plain names` : "",
        d.dropped.length ? `${d.dropped.length} rows dropped, bad id` : "",
      ].filter(Boolean);
      live("data.js", notes.length ? notes.join(" · ") : undefined);
    } catch (e) {
      snap("data.js", `Ontology read failed: ${errText(e)}`);
    }
    emit(["data.js"]);
  })();

  const ledgerTask = (async () => {
    try {
      const [snapLoads, ledger] = await Promise.all([
        fetchSnapshot(base, "loads.js"),
        withTimeout(loadLedger(client), TIMEOUT_MS.ledger, "Ledger"),
      ]);
      if (!ledger.rows.length) {
        throw new Error("ledger came back empty");
      }
      const loads = buildLoads(ledger.rows);
      globals.LOADS = JSON.stringify(loads);
      globals.GRAPH = JSON.stringify(extendGraph(snapLoads.GRAPH as Graph));
      globals.MSSM_RATE = JSON.stringify(FLAT_RATE.rate);
      counts.loads = loads.length;
      counts.loadsComputeS = loads.reduce((a, l) => a + l.cs, 0);
      live("loads.js", ledger.issues.length ? `${ledger.issues.length} read issues · graph from code` : "Graph from code");
    } catch (e) {
      snap("loads.js", `Ledger read failed: ${errText(e)}`);
    }
    emit(["loads.js"]);
  })();

  const payloadTask = (async () => {
    const files = Object.values(PAYLOAD_KEYS);
    if (!PAYLOAD.rid) {
      return; // already marked snapshot above
    }
    try {
      const snaps: Record<string, unknown> = {};
      const [rows] = await Promise.all([
        withTimeout(loadPayloadRows(client, PAYLOAD.rid), TIMEOUT_MS.payload, "Payload dataset"),
        ...Object.entries(PAYLOAD_KEYS).map(async ([k, f]) => {
          snaps[k] = (await fetchSnapshot(base, f))[k];
        }),
      ]);
      const { entries, problems } = parsePayload(rows, snaps);
      for (const e of entries) {
        globals[e.global] = JSON.stringify(e.value);
        live(e.file, e.builtFrom ? `Built from ${e.builtFrom}` : undefined);
      }
      const got = new Set(entries.map((e) => e.file));
      files.filter((f) => !got.has(f)).forEach((f) => snap(f, problems.find((p) => PAYLOAD_KEYS[p.split(":")[0]] === f) ?? "Key missing in payload"));
    } catch (e) {
      files.forEach((f) => snap(f, `Payload read failed: ${errText(e)}`));
    }
    emit(files);
  })();

  await Promise.all([ontologyTask, ledgerTask, payloadTask]);
  return { sources: DATA_FILE_NAMES.map((f) => src.get(f)!), globals, recalls, signals, counts };
}

// --- pure helpers for the boot (tested) -------------------------------------------------------------------

/** Scripts design E still has to load, in its order: a data file is skipped when every global it sets is live. */
export function scriptsToLoad(order: string[], sources: FileSource[], globals: Record<string, string>): string[] {
  const liveFiles = new Set(sources.filter((s) => s.mode === "live").map((s) => s.file));
  return order.filter((f) => {
    if (!(f in DATA_FILES) || !liveFiles.has(f as DataFile)) {
      return true;
    }
    return !DATA_FILES[f as DataFile].globals.every((g) => g in globals);
  });
}

/** Data files each screen reads (for the chip in the top bar). R3 / Q5-08: every global the screen reads. */
export const SCREEN_FILES: Record<string, DataFile[]> = {
  overview: ["data.js", "asof.js", "loads.js"],
  recalls: ["data.js", "asof.js", "recall_codes.js"],
  signals: ["data.js", "faers.js", "timeline.js", "asof.js"],
  drug: ["data.js", "faers.js", "timeline.js", "asof.js"],
  changes: ["data.js", "asof.js", "loads.js"],
  timeline: ["timeline.js", "asof.js"],
  report: ["data.js", "faers.js", "asof.js"],
  sources: ["loads.js"],
  cost: ["loads.js"],
};
/** In a past view the date-aware numbers come from the history files (and loads, which are dated), not from today's pull. */
export const PAST_FILES: Record<string, DataFile[]> = {
  overview: ["asof.js", "timeline.js"],
  recalls: ["asof.js", "recall_codes.js"],
  signals: ["asof.js", "timeline.js", "faers.js"],
  drug: ["asof.js", "timeline.js", "faers.js"],
  changes: ["asof.js", "loads.js"],
  timeline: ["timeline.js", "asof.js"],
  report: ["asof.js", "timeline.js", "faers.js"],
  sources: ["loads.js"],
  cost: ["loads.js"],
};
/** Screens that also read a table written by hand inside design E (always a snapshot). */
export const SCREEN_TABLES: Record<string, string> = { sources: "Source table" };

const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const dayMon = (iso?: string): string => (iso ? `${Number(iso.slice(8, 10))} ${MON[Number(iso.slice(5, 7)) - 1]}` : "?");
export const hhmm = (iso?: string): string => {
  if (!iso) {
    return "?";
  }
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

export type ChipTone = "live" | "snapshot" | "mixed" | "none";
export type ChipLine = { label: string; line: string; note?: string };
export type Chip = { text: string; tone: ChipTone; lines: ChipLine[] };
export type ChipOpts = { past?: boolean; tablesDate?: string };

/** One line per data file for the chip's panel. */
export const sourceLine = (s: FileSource): string =>
  s.mode === "live" ? `Live · Foundry ${hhmm(s.at)}` : s.mode === "loading" ? "Loading · Foundry" : `Snapshot · ${dayMon(s.snapshotDate)}`;

/** Chip text (copy rules: label + number, at most 6 words), for the files this screen really reads. */
export function chipText(sources: FileSource[], screen: string, o: ChipOpts = {}): Chip {
  if (screen === "help") {
    return { text: "Help · no data", tone: "none", lines: [{ label: "Help", line: "No data read" }] };
  }
  const files = (o.past ? PAST_FILES : SCREEN_FILES)[screen] ?? DATA_FILE_NAMES;
  const on: FileSource[] = sources.filter((s) => files.includes(s.file));
  const table = SCREEN_TABLES[screen];
  const lines: ChipLine[] = on.map((s) => ({ label: s.label, line: sourceLine(s), note: s.note }));
  if (table) {
    lines.push({ label: table, line: `Snapshot · ${o.tablesDate ? dayMon(o.tablesDate) : "in design E"}`, note: "Written by hand in design E" });
  }
  if (o.past) {
    lines.push({ label: "Past view", line: "History files", note: "Dates before today come from the history files" });
  }
  const n = on.length + (table ? 1 : 0);
  const liveOnes = on.filter((s) => s.mode === "live");
  if (on.some((s) => s.mode === "loading") && !liveOnes.length) {
    return { text: "Snapshot · loading live", tone: "snapshot", lines };
  }
  if (n && liveOnes.length === n) {
    const latest = liveOnes.map((s) => s.at ?? "").sort().pop();
    return { text: `Live · Foundry ${hhmm(latest)}`, tone: "live", lines };
  }
  if (liveOnes.length === 0) {
    const dates = on.map((s) => s.snapshotDate ?? "").concat(table && o.tablesDate ? [o.tablesDate] : []).filter(Boolean).sort();
    return { text: `Snapshot · ${dayMon(dates[0])}`, tone: "snapshot", lines };
  }
  return { text: `Live ${liveOnes.length} of ${n} files · ${hhmm(liveOnes[0].at)}`, tone: "mixed", lines };
}
