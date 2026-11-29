// Design E in the app (A046): read the snapshot data files of design E (window.X = {json}; one line per global).
// No eval: each line "window.NAME = <json>;" is parsed with JSON.parse, so a snapshot file can never run code here.

/** The data files design E loads, the globals each one sets, and a short label for the source chip. */
export const DATA_FILES = {
  "data.js": { globals: ["RECALLS", "SIGNALS"], label: "Recalls, side effects" },
  "asof.js": { globals: ["ASOF_DATA"], label: "Past dates" },
  "loads.js": { globals: ["LOADS", "GRAPH"], label: "Loads, cost" },
  "timeline.js": { globals: ["TL"], label: "Timeline" },
  "recall_codes.js": { globals: ["RCODES"], label: "Recall lot codes" },
  "faers.js": { globals: ["FA"], label: "FAERS analytics" },
} as const;

export type DataFile = keyof typeof DATA_FILES;
export const DATA_FILE_NAMES = Object.keys(DATA_FILES) as DataFile[];
export const isDataFile = (f: string): f is DataFile => f in DATA_FILES;

/** Parse "window.NAME = {...};" lines. Comment lines are skipped; anything else throws (the file changed shape). */
export function parseGlobals(text: string): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const line of text.split("\n")) {
    const t = line.trim();
    if (t === "" || t.startsWith("//") || t.startsWith("/*") || t.startsWith("*")) {
      continue;
    }
    const m = /^window\.([A-Za-z_$][\w$]*)\s*=\s*([\s\S]*?);?$/.exec(t);
    if (!m) {
      throw new Error(`Not a "window.NAME = json" line: ${t.slice(0, 60)}`);
    }
    out[m[1]] = JSON.parse(m[2]);
  }
  return out;
}

/** Fetch one snapshot file from the copy of design E served by the app (public/design-e). */
export async function fetchSnapshot(base: string, file: DataFile): Promise<Record<string, unknown>> {
  const res = await fetch(`${base}${file}`);
  if (!res.ok) {
    throw new Error(`${file}: HTTP ${res.status}`);
  }
  return parseGlobals(await res.text());
}
