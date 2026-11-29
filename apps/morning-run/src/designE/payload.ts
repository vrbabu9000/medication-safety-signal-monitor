// Design E in the app (A046): the Foundry dataset that carries design E's pre-shaped data files.
// Contract (built by the pipeline side, not here): columns key, json, rows_hint, built_from.
//   key  = the window global ("FA", "TL", "ASOF_DATA", "RCODES"); json = that exact object as JSON text.
// rid null = not built in Foundry yet: the app uses the snapshot file and says so on the source chip.
import type { DataFile } from "./snapshot";

export const PAYLOAD = {
  name: "app_design_e_payload",
  rid: null as string | null, // set to the dataset RID once it is built in Foundry
  columns: ["key", "json", "rows_hint", "built_from"],
} as const;

/** Which data file each payload key replaces. */
export const PAYLOAD_KEYS: Record<string, DataFile> = {
  FA: "faers.js",
  TL: "timeline.js",
  ASOF_DATA: "asof.js",
  RCODES: "recall_codes.js",
};

export type PayloadRow = { key: string; json: string; rows_hint?: string; built_from?: string };
export type PayloadEntry = { file: DataFile; global: string; value: unknown; builtFrom?: string };

/** An id map like RCODES: every value is an object with `lots` (string) and `ndc` (array). An empty map counts. */
export function isRcodes(v: unknown): boolean {
  if (!v || typeof v !== "object" || Array.isArray(v)) {
    return false;
  }
  const vals = Object.values(v as Record<string, unknown>);
  return vals.length > 0
    ? vals.every((x) => !!x && typeof x === "object" && "lots" in x && Array.isArray((x as { ndc?: unknown }).ndc))
    : false;
}

/** Same top-level shape as the snapshot: same type and every snapshot key present (objects), or both arrays. */
export function sameShape(live: unknown, snap: unknown): boolean {
  if (Array.isArray(snap)) {
    return Array.isArray(live);
  }
  if (snap && typeof snap === "object") {
    if (!live || typeof live !== "object" || Array.isArray(live)) {
      return false;
    }
    // R14: RCODES is keyed by recall id, so its keys change with the data: compare it by the shape of its values.
    if (isRcodes(snap)) {
      return isRcodes(live) || Object.keys(live as object).length === 0;
    }
    return Object.keys(snap).every((k) => k in (live as object));
  }
  return typeof live === typeof snap;
}

/** Parse payload rows. Unknown keys are ignored; bad JSON or a changed shape is reported, never used. */
export function parsePayload(rows: PayloadRow[], snapshot: Record<string, unknown>): { entries: PayloadEntry[]; problems: string[] } {
  const entries: PayloadEntry[] = [];
  const problems: string[] = [];
  for (const r of rows) {
    const file = PAYLOAD_KEYS[r.key];
    if (!file) {
      continue;
    }
    let value: unknown;
    try {
      value = JSON.parse(r.json);
    } catch (e) {
      problems.push(`${r.key}: bad JSON (${String(e).slice(0, 80)})`);
      continue;
    }
    if (r.key in snapshot && !sameShape(value, snapshot[r.key])) {
      problems.push(`${r.key}: shape differs from the snapshot`);
      continue;
    }
    entries.push({ file, global: r.key, value, builtFrom: r.built_from || undefined });
  }
  return { entries, problems };
}
