// A035 compute ledger page (dev route /ledger): every load since the first one, from Foundry's own receipts.
// Read-only. Numbers are estimates: job seconds × one rate (D070, FLAT_RATE in cost/ledger.ts).
import { useOsdkClient } from "@osdk/react";
import React, { useEffect, useState } from "react";
import { loadLedger } from "@/cost/data";
import { FLAT_RATE, summarize } from "@/cost/ledger";

type Result = Awaited<ReturnType<typeof loadLedger>>;
const n = (x: number) => x.toLocaleString("en-US");

function Ledger(): React.ReactElement {
  const client = useOsdkClient();
  const [res, setRes] = useState<Result | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    loadLedger(client).then(setRes, (e) => setErr(String(e)));
  }, [client]);

  if (err) {
    return <pre>error: {err}</pre>;
  }
  if (!res) {
    return <p>Reading load receipts from Foundry…</p>;
  }
  const s = summarize(res.rows);
  return (
    <div style={{ fontFamily: "system-ui", fontSize: 14, padding: 16, maxWidth: 1400 }}>
      <h1 style={{ fontSize: 22 }}>Compute ledger: every load since {s.firstDay}</h1>
      <p>
        {n(s.loads)} loads · ≈ {n(s.computeS)} compute-seconds (estimate: job seconds × {FLAT_RATE.rate}) · {n(s.wroteNothing.loads)} loads wrote nothing (≈{" "}
        {n(s.wroteNothing.computeS)}) · read in {res.ms} ms with {res.calls} calls · rate from {FLAT_RATE.source}, {FLAT_RATE.window}
      </p>
      {res.issues.length > 0 && <pre style={{ color: "#b42318" }}>{JSON.stringify(res.issues, null, 1)}</pre>}
      <h2 style={{ fontSize: 16 }}>By day</h2>
      <table>
        <tbody>
          {s.byDay.map((d) => (
            <tr key={d.day}>
              <td>{d.day}</td>
              <td align="right">{d.loads} loads</td>
              <td align="right">≈ {n(d.computeS)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2 style={{ fontSize: 16 }}>By cause</h2>
      <table>
        <tbody>
          {s.byCause.map((c) => (
            <tr key={c.cause}>
              <td>{c.cause}</td>
              <td align="right">{c.loads} loads</td>
              <td align="right">≈ {n(c.computeS)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2 style={{ fontSize: 16 }}>History only: first calibration (per pipeline, 9 Nov all-source read; failed S4 +28%); default {res.defaultRate}</h2>
      <table>
        <tbody>
          {res.rates.map((r) => (
            <tr key={r.transform}>
              <td>{r.transform}</td>
              <td align="right">{n(r.exactCs)}</td>
              <td align="right">{n(r.jobSeconds)} s</td>
              <td align="right">{r.jobs} jobs</td>
              <td align="right">{r.rate}/s</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2 style={{ fontSize: 16 }}>Every load</h2>
      <table>
        <tbody>
          {res.rows.map((r) => (
            <tr key={r.jobRid}>
              <td>{r.started.slice(0, 16).replace("T", " ")}</td>
              <td>{r.transform}</td>
              <td align="right">{r.seconds} s</td>
              <td align="right">≈ {n(r.computeS)}</td>
              <td>{r.basis}</td>
              <td>{r.wrote ? "wrote" : "wrote nothing"}</td>
              <td>{r.status}</td>
              <td>{r.cause}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <pre id="ledger-json" style={{ display: "none" }}>
        {JSON.stringify({ summary: s, rates: res.rates, defaultRate: res.defaultRate, issues: res.issues, calls: res.calls, ms: res.ms, rows: res.rows })}
      </pre>
    </div>
  );
}

export default Ledger;
