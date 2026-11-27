// A035 ledger spike S1: can the app read Foundry's own load receipts for our datasets? Read-only.
// For 3 datasets: (1) dataset transactions (created/closed time, status) and (2) dataset jobs -> Orchestration job
// details (started/finished time, status, build). Needs scopes api:use-datasets-read + api:use-orchestration-read.
// Dev route only: /ledger-spike. Writes nothing.
import { Datasets, Orchestration } from "@osdk/foundry";
import { useOsdkClient } from "@osdk/react";
import React, { useEffect, useState } from "react";

const TEST = [
  { name: "raw_dailymed_spl_xml (daily, L1 aborts)", rid: "ri.foundry.main.dataset.72097730-4717-4853-a711-4be8e27efb13" },
  { name: "raw_openfda_enforcement (weekly)", rid: "ri.foundry.main.dataset.467890f6-bd3a-4088-b3ce-b6645498e65d" },
  { name: "clean_faers_cases_current (quarterly)", rid: "ri.foundry.main.dataset.cf4d8b32-006e-42ab-8a4b-8b02b5a9fe56" },
];

type Out = Record<string, unknown>;
const secs = (a?: string, b?: string) => (a && b ? Math.round((Date.parse(b) - Date.parse(a)) / 1000) : null);

function LedgerSpike(): React.ReactElement {
  const client = useOsdkClient();
  const [out, setOut] = useState<Out>({ status: "loading…" });

  useEffect(() => {
    void (async () => {
      const result: Out = {};
      for (const d of TEST) {
        const r: Out = {};
        try {
          const tx = await Datasets.Datasets.transactions(client, d.rid, { pageSize: 100, preview: true });
          r.transactions = tx.data.map((t) => ({ type: t.transactionType, status: t.status, created: t.createdTime, closed: t.closedTime, s: secs(t.createdTime, t.closedTime) }));
        } catch (e) {
          r.transactions_error = String(e);
        }
        try {
          const jobs = await Datasets.Datasets.jobs(client, d.rid, { orderBy: [{ sortType: "BY_STARTED_TIME", sortDirection: "DESCENDING" }] }, { pageSize: 100, preview: true });
          const rids = jobs.data.map((j) => ({ jobRid: j.jobRid }));
          r.job_count = rids.length;
          if (rids.length) {
            const batch = await Orchestration.Jobs.getBatch(client, rids, { preview: true });
            r.jobs = Object.values(batch.data).map((j) => ({ status: j.jobStatus, started: j.startedTime, finished: j.finishedTime, s: secs(j.startedTime, j.finishedTime), build: j.buildRid, outputs: j.outputs.length }));
          }
        } catch (e) {
          r.jobs_error = String(e);
        }
        result[d.name] = r;
      }
      setOut(result);
    })();
  }, [client]);

  return <pre id="ledger-spike">{JSON.stringify(out, null, 1)}</pre>;
}

export default LedgerSpike;
