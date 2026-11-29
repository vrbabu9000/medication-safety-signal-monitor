// A035 compute ledger: pure rules (no Foundry calls here; see data.ts).
// A "load" = one Foundry job. Receipts come from Foundry (Datasets.jobs → Orchestration.Jobs.getBatch, plus dataset
// transactions). Job seconds become compute-seconds with ONE rate for all jobs (D070, 28 Nov 2026): Resource
// Management, Source = Transforms, 10–27 Nov (UTC days) = 1,703 compute-s over 1,110 job-seconds = 1.53.
// The first method (a rate per transform from the 9 Nov all-source read) failed the S4 test (+28%) and is kept
// only as history (mode "perTransform"). Everything here is an estimate, never exact.

export type DatasetInfo = {
  name: string;
  /** null = RID not known yet (registry `todo`): no receipts are read for it, and it never matches a job output. */
  rid: string | null;
  stage: string;
  transform: string | null;
  sources: string[];
  exact_30d_cs_9nov: number | null;
  todo?: string;
};

/** Datasets whose receipts can be read (RID known). */
export const readable = (ds: DatasetInfo[]): (DatasetInfo & { rid: string })[] => ds.filter((d): d is DatasetInfo & { rid: string } => typeof d.rid === "string" && d.rid.length > 0);

export type JobRecord = {
  jobRid: string;
  buildRid: string;
  status: string;
  started: string;
  finished?: string;
  outputs: string[]; // dataset RIDs
  outputTxRids?: string[]; // transactions this job opened (from Orchestration), when Foundry reports them
};

export type TxRecord = { rid?: string; datasetRid: string; created: string; closed?: string; status: string };

/** D070: one rate for all jobs, from a Transforms-only read. Change only after a new read (and log it in A035). */
export const FLAT_RATE = {
  rate: 1.53,
  exactCs: 1703,
  jobSeconds: 1110,
  window: "2026-11-10..2026-11-27 (UTC days)",
  source: "Resource Management → Analysis, Source = Transforms, read 2026-11-28",
} as const;

export type Calibration = { transform: string; exactCs: number; jobSeconds: number; jobs: number; rate: number };

export type LedgerRow = {
  jobRid: string;
  buildRid: string;
  started: string;
  day: string; // UTC day the job finished (Foundry dates usage by finish day)
  transform: string;
  datasets: string[];
  stage: string;
  cause: string;
  seconds: number;
  rate: number;
  computeS: number;
  basis: "flat rate" | "calibrated" | "default rate";
  wrote: boolean; // false = ran but wrote no new dataset version (e.g. L1/R1 "no change")
  status: string;
};

const RAW = "raw";
export const UNKNOWN = "(unknown transform)";

export function seconds(job: Pick<JobRecord, "started" | "finished">): number {
  if (!job.finished) {
    return 0;
  }
  return Math.max(0, Math.round((Date.parse(job.finished) - Date.parse(job.started)) / 1000));
}

/** The same job is listed under each dataset it wrote: keep one record per job, with all its outputs. */
export function dedupeJobs(jobs: JobRecord[]): JobRecord[] {
  const by = new Map<string, JobRecord>();
  for (const j of jobs) {
    const had = by.get(j.jobRid);
    by.set(j.jobRid, had ? { ...had, outputs: [...new Set([...had.outputs, ...j.outputs])] } : { ...j, outputs: [...j.outputs] });
  }
  return [...by.values()];
}

export function transformOf(job: JobRecord, byRid: Map<string, DatasetInfo>): string {
  for (const o of job.outputs) {
    const t = byRid.get(o)?.transform;
    if (t) {
      return t;
    }
  }
  return UNKNOWN;
}

export function median(xs: number[]): number {
  if (!xs.length) {
    return 0;
  }
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/**
 * Rate per transform = exact 30-day compute of its outputs (Resource Management, 9 Nov) ÷ the seconds of its jobs that
 * finished before the window end. Only transforms with both numbers get a rate; the rest use the median rate.
 */
export function calibrate(jobs: JobRecord[], datasets: DatasetInfo[], windowEnd: string): { rates: Calibration[]; defaultRate: number } {
  const byRid = new Map(readable(datasets).map((d) => [d.rid, d]));
  const exact = new Map<string, number>();
  for (const d of datasets) {
    if (d.transform && d.exact_30d_cs_9nov) {
      exact.set(d.transform, (exact.get(d.transform) ?? 0) + d.exact_30d_cs_9nov);
    }
  }
  const secs = new Map<string, { s: number; n: number }>();
  const end = Date.parse(windowEnd);
  for (const j of jobs) {
    if (!j.finished || Date.parse(j.finished) >= end) {
      continue;
    }
    const t = transformOf(j, byRid);
    const cur = secs.get(t) ?? { s: 0, n: 0 };
    secs.set(t, { s: cur.s + seconds(j), n: cur.n + 1 });
  }
  const rates: Calibration[] = [];
  for (const [t, e] of exact) {
    const s = secs.get(t);
    if (s && s.s > 0) {
      rates.push({ transform: t, exactCs: Math.round(e), jobSeconds: s.s, jobs: s.n, rate: Math.round((e / s.s) * 100) / 100 });
    }
  }
  rates.sort((a, b) => a.transform.localeCompare(b.transform));
  return { rates, defaultRate: Math.round(median(rates.map((r) => r.rate)) * 100) / 100 };
}

/** Did any of the job's outputs get a committed transaction while the job ran (plus a small grace)? */
export function wroteSomething(job: JobRecord, txs: TxRecord[], graceS = 10): boolean {
  if (job.outputTxRids?.length) {
    const ids = new Set(job.outputTxRids);
    return txs.some((t) => t.rid !== undefined && ids.has(t.rid) && t.status === "COMMITTED");
  }
  const start = Date.parse(job.started) - graceS * 1000;
  const end = (job.finished ? Date.parse(job.finished) : Date.now()) + graceS * 1000;
  return txs.some((t) => job.outputs.includes(t.datasetRid) && t.status === "COMMITTED" && Date.parse(t.created) >= start && Date.parse(t.created) <= end);
}

/** Cause of a load: the public sources pulled in the same build; otherwise it was a rebuild started by hand. */
export function causeOf(job: JobRecord, buildJobs: JobRecord[], byRid: Map<string, DatasetInfo>): string {
  const pulled = new Set<string>();
  for (const b of buildJobs) {
    for (const o of b.outputs) {
      const d = byRid.get(o);
      if (d?.stage === RAW) {
        d.sources.forEach((s) => pulled.add(s));
      }
    }
  }
  if (pulled.size) {
    return `New pull: ${[...pulled].sort().join(", ")}`;
  }
  const own = job.outputs.map((o) => byRid.get(o)).find(Boolean);
  return own ? `Rebuild by hand (feeds from ${own.sources.join(", ")})` : "Rebuild by hand";
}

export type LedgerMode = "flat" | "perTransform";

export function buildLedger(
  jobsIn: JobRecord[],
  txs: TxRecord[],
  datasets: DatasetInfo[],
  windowEnd: string,
  mode: LedgerMode = "flat",
): {
  rows: LedgerRow[];
  rates: Calibration[];
  defaultRate: number;
  mode: LedgerMode;
} {
  const jobs = dedupeJobs(jobsIn);
  const byRid = new Map(readable(datasets).map((d) => [d.rid, d]));
  const { rates, defaultRate } = calibrate(jobs, datasets, windowEnd);
  const rateOf = new Map(rates.map((r) => [r.transform, r.rate]));
  const byBuild = new Map<string, JobRecord[]>();
  for (const j of jobs) {
    byBuild.set(j.buildRid, [...(byBuild.get(j.buildRid) ?? []), j]);
  }
  const rows = jobs.map((j): LedgerRow => {
    const t = transformOf(j, byRid);
    const cal = mode === "perTransform" ? rateOf.get(t) : undefined;
    const rate = mode === "flat" ? FLAT_RATE.rate : (cal ?? defaultRate);
    const s = seconds(j);
    const names = j.outputs.map((o) => byRid.get(o)?.name ?? o);
    const first = j.outputs.map((o) => byRid.get(o)).find(Boolean);
    return {
      jobRid: j.jobRid,
      buildRid: j.buildRid,
      started: j.started,
      day: (j.finished ?? j.started).slice(0, 10),
      transform: t,
      datasets: names,
      stage: first?.stage ?? "?",
      cause: causeOf(j, byBuild.get(j.buildRid) ?? [j], byRid),
      seconds: s,
      rate,
      computeS: Math.round(s * rate),
      basis: mode === "flat" ? "flat rate" : cal === undefined ? "default rate" : "calibrated",
      wrote: wroteSomething(j, txs),
      status: j.status,
    };
  });
  rows.sort((a, b) => b.started.localeCompare(a.started));
  return { rows, rates, defaultRate, mode };
}

export type Summary = {
  loads: number;
  computeS: number;
  wroteNothing: { loads: number; computeS: number };
  byDay: { day: string; loads: number; computeS: number }[];
  byCause: { cause: string; loads: number; computeS: number }[];
  firstDay: string | null;
  lastDay: string | null;
};

function roll<K extends string>(rows: LedgerRow[], key: (r: LedgerRow) => K) {
  const m = new Map<K, { loads: number; computeS: number }>();
  for (const r of rows) {
    const k = key(r);
    const c = m.get(k) ?? { loads: 0, computeS: 0 };
    m.set(k, { loads: c.loads + 1, computeS: c.computeS + r.computeS });
  }
  return m;
}

export function summarize(rows: LedgerRow[]): Summary {
  const days = [...roll(rows, (r) => r.day)].map(([day, v]) => ({ day, ...v })).sort((a, b) => a.day.localeCompare(b.day));
  const causes = [...roll(rows, (r) => (r.cause.startsWith("New pull") ? r.cause : "Rebuild by hand"))]
    .map(([cause, v]) => ({ cause, ...v }))
    .sort((a, b) => b.computeS - a.computeS);
  const none = rows.filter((r) => !r.wrote);
  return {
    loads: rows.length,
    computeS: rows.reduce((a, r) => a + r.computeS, 0),
    wroteNothing: { loads: none.length, computeS: none.reduce((a, r) => a + r.computeS, 0) },
    byDay: days,
    byCause: causes,
    firstDay: days[0]?.day ?? null,
    lastDay: days[days.length - 1]?.day ?? null,
  };
}
