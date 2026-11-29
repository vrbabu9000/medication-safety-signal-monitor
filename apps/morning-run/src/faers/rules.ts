// FAERS drug analytics (F-A1 datasets, D069): pure rules, no Foundry calls here (see data.ts).
// Input = rows of ontology_faers_drug_weekly and ontology_faers_drug_profile, read as CSV.
// A report count is a signal for review, not proof that the drug caused anything.

export type Row = Record<string, string>;

/** RFC 4180 CSV: quoted fields, doubled quotes, commas and newlines inside quotes. First line = header. */
export function parseCsv(text: string): Row[] {
  const out: string[][] = [];
  let row: string[] = [];
  let f = "";
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') {
        f += '"';
        i++;
      } else if (c === '"') {
        q = false;
      } else {
        f += c;
      }
    } else if (c === '"') {
      q = true;
    } else if (c === ",") {
      row.push(f);
      f = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") {
        i++;
      }
      row.push(f);
      out.push(row);
      row = [];
      f = "";
    } else {
      f += c;
    }
  }
  if (f !== "" || row.length) {
    row.push(f);
    out.push(row);
  }
  const [head, ...rest] = out.filter((r) => r.length > 1 || r[0] !== "");
  return head ? rest.map((r) => Object.fromEntries(head.map((h, k) => [h, r[k] ?? ""]))) : [];
}

const num = (v: string | undefined): number | null => (v == null || v === "" ? null : Number(v));
const bool = (v: string | undefined): boolean => v === "true" || v === "True";

export type Week = { week: string; reports: number; x: number | null; topSender: string; topPct: number | null; usualPct: number | null; spike: boolean; batch: boolean };
export type Profile = {
  reports: number;
  people: number;
  serious: { death: number; hospital: number; other: number; none: number };
  reporters: { hcp: number; consumer: number; lawyer: number; notStated: number };
  topSender: string;
  topSenderPct: number | null;
  lagMedianDays: number | null;
  usPct: number | null;
  indications: { withRow: number; unknown: number; top: [string, number][] };
};
export type Drug = { drug: string; rxcui: string; medianWeek: number; weeks: Week[]; q1: Profile | null; all: Profile | null };

/** R20: one bad ind_top_json cell gives an empty list for that row, not a full-screen error. */
export function parseTop(json: string | undefined | null): [string, number][] {
  if (!json) {
    return [];
  }
  try {
    const v: unknown = JSON.parse(json);
    return Array.isArray(v) ? (v.filter((x) => Array.isArray(x) && typeof x[0] === "string" && typeof x[1] === "number") as [string, number][]) : [];
  } catch {
    return [];
  }
}

/** "–" for a missing percent (R20: never "null%"). */
export const pctText = (v: number | null | undefined): string => (v == null ? "–" : `${v}%`);

export function profileOf(r: Row): Profile {
  return {
    reports: num(r.reports) ?? 0,
    people: num(r.people) ?? 0,
    serious: { death: num(r.serious_death) ?? 0, hospital: num(r.serious_hospital) ?? 0, other: num(r.serious_other) ?? 0, none: num(r.serious_none) ?? 0 },
    reporters: { hcp: num(r.rep_hcp) ?? 0, consumer: num(r.rep_consumer) ?? 0, lawyer: num(r.rep_lawyer) ?? 0, notStated: num(r.rep_not_stated) ?? 0 },
    topSender: r.top_sender ?? "",
    topSenderPct: num(r.top_sender_pct),
    lagMedianDays: num(r.lag_median_days),
    usPct: num(r.us_pct),
    indications: { withRow: num(r.ind_with_row) ?? 0, unknown: num(r.ind_unknown) ?? 0, top: parseTop(r.ind_top_json) },
  };
}

/** One object per drug, weeks in date order, most reports first. */
export function buildDrugs(weekly: Row[], profile: Row[]): Drug[] {
  const by = new Map<string, Drug>();
  for (const r of weekly) {
    const d = by.get(r.drug) ?? { drug: r.drug, rxcui: r.ingredient_rxcui, medianWeek: num(r.median_week) ?? 0, weeks: [], q1: null, all: null };
    d.weeks.push({
      week: (r.week ?? "").slice(0, 10),
      reports: num(r.reports) ?? 0,
      x: num(r.x_median),
      topSender: r.top_sender ?? "",
      topPct: num(r.top_sender_pct),
      usualPct: num(r.usual_pct),
      spike: bool(r.is_spike),
      batch: bool(r.is_batch),
    });
    by.set(r.drug, d);
  }
  for (const r of profile) {
    const d = by.get(r.drug);
    if (d && (r.window === "q1" || r.window === "all")) {
      d[r.window] = profileOf(r);
    }
  }
  const drugs = [...by.values()];
  drugs.forEach((d) => d.weeks.sort((a, b) => a.week.localeCompare(b.week)));
  return drugs.sort((a, b) => (b.all?.reports ?? 0) - (a.all?.reports ?? 0));
}

export const pct = (n: number, d: number): number => (d ? Math.round((100 * n) / d) : 0);
export const seriousPct = (p: Profile): number => pct(p.serious.death + p.serious.hospital + p.serious.other, p.reports);

/** Q1 2026 file = weeks before 30 Mar (that week mixes both files, so it counts as Q2 here). */
export const Q1_END_WEEK = "2026-03-30";
export const weeksIn = (d: Drug, win: "q1" | "all"): Week[] => (win === "q1" ? d.weeks.filter((w) => w.week < Q1_END_WEEK) : d.weeks);

/** One generated insight line per drug (D062: labels and numbers, no prose), for the weeks in the chosen files. */
export function insight(d: Drug, win: "q1" | "all" = "all"): string {
  const ws = weeksIn(d, win);
  const batches = ws.filter((w) => w.batch);
  const spikes = ws.filter((w) => w.spike && !w.batch);
  if (batches.length) {
    const top = batches.reduce((a, b) => (b.reports > a.reports ? b : a));
    return `▲ ${batches.length} batch week${batches.length > 1 ? "s" : ""} · ${top.topSender} ${pctText(top.topPct)}`;
  }
  if (spikes.length) {
    return `${spikes.length} spike week${spikes.length > 1 ? "s" : ""} · mixed senders`;
  }
  return "No spike weeks";
}
