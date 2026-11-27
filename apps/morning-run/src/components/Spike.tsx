// T5.0 spike (A025): prove the React + OSDK loop on our Ontology.
// Writes nothing. Counts Signals and Recalls, lists 5 of each, validates (not applies)
// the triage Action, and times every query
// (seed of the "This session" block of the Under-the-hood Cost panel, D056).
import { createMssmTriageDecision, MssmRecall, MssmSignal } from "@mssm-morning-run/sdk";
import { useOsdkClient } from "@osdk/react";
import React, { useEffect, useState } from "react";

type QueryLog = { name: string; ms: number; ok: boolean; detail: string };

function Spike(): React.ReactElement {
  const client = useOsdkClient();
  const [log, setLog] = useState<QueryLog[]>([]);
  const [signals, setSignals] = useState<string[]>([]);
  const [recalls, setRecalls] = useState<string[]>([]);

  useEffect(() => {
    const timed = async <T,>(name: string, fn: () => Promise<T>, show: (r: T) => string) => {
      const t0 = performance.now();
      try {
        const r = await fn();
        setLog((l) => [...l, { name, ms: Math.round(performance.now() - t0), ok: true, detail: show(r) }]);
        return r;
      } catch (e) {
        setLog((l) => [...l, { name, ms: Math.round(performance.now() - t0), ok: false, detail: String(e) }]);
        return undefined;
      }
    };
    void (async () => {
      await timed("count signals", () => client(MssmSignal).aggregate({ $select: { $count: "unordered" } }), (r) => `${r.$count}`);
      await timed("count recalls", () => client(MssmRecall).aggregate({ $select: { $count: "unordered" } }), (r) => `${r.$count}`);
      const s = await timed("5 signals", () => client(MssmSignal).fetchPage({ $pageSize: 5 }), (r) => `${r.data.length} rows`);
      if (s) {setSignals(s.data.map((o) => String(o.$title ?? o.$primaryKey)));}
      // Action check, validate only: nothing is written to the Ontology.
      const first = s?.data[0];
      if (first) {
        await timed(
          "triage Action (validate only)",
          () =>
            client(createMssmTriageDecision).applyAction(
              {
                subjectType: "signal",
                subjectKey: String(first.signalKey),
                evaluationId: String(first.evaluationId),
                decision: "monitoring",
                rationale: "T5.0 spike validate-only check (not saved)",
              },
              { $validateOnly: true },
            ),
          (r) => (r as { result?: string }).result ?? JSON.stringify(r),
        );
      }
      const r = await timed("5 recalls", () => client(MssmRecall).fetchPage({ $pageSize: 5 }), (x) => `${x.data.length} rows`);
      if (r) {setRecalls(r.data.map((o) => String(o.$title ?? o.$primaryKey)));}
      // F4 check: can the same Action record a recall decision? Validate only.
      const rec = r?.data[0];
      if (rec) {
        await timed(
          "recall decision (validate only)",
          () =>
            client(createMssmTriageDecision).applyAction(
              {
                subjectType: "recall",
                subjectKey: String(rec.$primaryKey),
                evaluationId: "recall_review_v1",
                decision: "dismissed",
                rationale: "T5.0 spike validate-only check: not us (not saved)",
              },
              { $validateOnly: true },
            ),
          (x) => (x as { result?: string }).result ?? JSON.stringify(x),
        );
      }
    })();
  }, [client]);

  const total = log.reduce((a, q) => a + q.ms, 0);
  return (
    <div style={{ padding: 16, fontFamily: "system-ui" }}>
      <h2>T5.0 spike — Morning Run on the Ontology</h2>
      <h3>This session (queries made by this page)</h3>
      <table>
        <tbody>
          {log.map((q, i) => (
            <tr key={i}>
              <td>{q.ok ? "✅" : "❌"}</td>
              <td>{q.name}</td>
              <td>{q.ms} ms</td>
              <td>{q.detail}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        {log.length} queries · {total} ms in total
      </p>
      <h3>5 signals</h3>
      <ul>{signals.map((s) => <li key={s}>{s}</li>)}</ul>
      <h3>5 recalls</h3>
      <ul>{recalls.map((s) => <li key={s}>{s}</li>)}</ul>
    </div>
  );
}

export default Spike;
