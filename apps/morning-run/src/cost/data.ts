// A035 compute ledger: read Foundry's own load receipts (read-only) for every dataset in registry.json.
// Scopes: api:use-datasets-read, api:use-orchestration-read (Developer Console → Platform SDK, saved 2026-11-26).
import type { Client } from "@osdk/client";
import { Datasets, Orchestration } from "@osdk/foundry";
import registry from "./registry.json";
import { buildLedger, type DatasetInfo, type JobRecord, readable, type TxRecord } from "./ledger";

export const DATASETS: DatasetInfo[] = registry.datasets as DatasetInfo[];
export const WINDOW_END = registry.exact_window_end_utc;
/** R7: datasets with no RID yet are listed (with a todo) but skipped here. */
export const SKIPPED = DATASETS.filter((d) => !d.rid).map((d) => d.name);

async function pool<T, R>(items: T[], n: number, fn: (t: T) => Promise<R>): Promise<R[]> {
  const out: R[] = [];
  let i = 0;
  const work = async () => {
    while (i < items.length) {
      const k = i++;
      out[k] = await fn(items[k]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, work));
  return out;
}

export type LoadIssue = { dataset: string; step: string; error: string };

export async function loadReceipts(client: Client): Promise<{ jobs: JobRecord[]; txs: TxRecord[]; issues: LoadIssue[]; calls: number }> {
  const issues: LoadIssue[] = [];
  let calls = 0;
  const jobRids = new Set<string>();
  const txs: TxRecord[] = [];
  await pool(readable(DATASETS), 4, async (d) => {
    try {
      let token: string | undefined;
      do {
        calls++;
        const page = await Datasets.Datasets.jobs(
          client,
          d.rid,
          { orderBy: [{ sortType: "BY_STARTED_TIME", sortDirection: "DESCENDING" }] },
          { pageSize: 100, pageToken: token, preview: true },
        );
        page.data.forEach((j) => jobRids.add(j.jobRid));
        token = page.nextPageToken;
      } while (token);
    } catch (e) {
      issues.push({ dataset: d.name, step: "jobs", error: String(e) });
    }
    try {
      let token: string | undefined;
      do {
        calls++;
        const page = await Datasets.Datasets.transactions(client, d.rid, { pageSize: 100, pageToken: token, preview: true });
        page.data.forEach((t) => txs.push({ rid: t.rid, datasetRid: d.rid, created: t.createdTime, closed: t.closedTime, status: t.status }));
        token = page.nextPageToken;
      } while (token);
    } catch (e) {
      issues.push({ dataset: d.name, step: "transactions", error: String(e) });
    }
  });
  const ids = [...jobRids];
  const jobs: JobRecord[] = [];
  for (let k = 0; k < ids.length; k += 500) {
    calls++;
    const batch = await Orchestration.Jobs.getBatch(
      client,
      ids.slice(k, k + 500).map((jobRid) => ({ jobRid })),
      { preview: true },
    );
    for (const j of Object.values(batch.data)) {
      jobs.push({
        jobRid: j.rid,
        buildRid: j.buildRid,
        status: j.jobStatus,
        started: j.startedTime,
        finished: j.finishedTime,
        outputs: j.outputs.flatMap((o) => (o.type === "datasetJobOutput" ? [o.datasetRid] : [])),
        outputTxRids: j.outputs.flatMap((o) => (o.type === "datasetJobOutput" && o.outputTransactionRid ? [o.outputTransactionRid] : [])),
      });
    }
  }
  return { jobs, txs, issues, calls };
}

export async function loadLedger(client: Client) {
  const t0 = performance.now();
  const { jobs, txs, issues, calls } = await loadReceipts(client);
  return { ...buildLedger(jobs, txs, DATASETS, WINDOW_END), issues, calls, ms: Math.round(performance.now() - t0) };
}
