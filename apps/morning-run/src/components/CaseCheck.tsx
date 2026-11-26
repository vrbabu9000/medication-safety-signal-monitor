// C4 check (D060, A031): can the app see the MSSM Case type and its Actions via SDK 0.4.0?
// Writes nothing. Counts cases, then VALIDATES (does not apply) Open MSSM Case for one
// real Class I recall. Kept as evidence, like the T5.0 spike page.
import { MssmCase, MssmRecall, openMssmCase } from "@mssm-morning-run/sdk";
import { useOsdkClient } from "@osdk/react";
import React, { useEffect, useState } from "react";

type Row = { name: string; ms: number; ok: boolean; detail: string };

function CaseCheck(): React.ReactElement {
  const client = useOsdkClient();
  const [log, setLog] = useState<Row[]>([]);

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
      await timed("count MSSM Cases", () => client(MssmCase).aggregate({ $select: { $count: "unordered" } }), (r) => `${r.$count}`);
      const rec = await timed(
        "one Class I recall",
        () => client(MssmRecall).where({ classification: { $eq: "Class I" } }).fetchPage({ $pageSize: 1 }),
        (r) => r.data[0]?.recallNumber ?? "none",
      );
      const r = rec?.data[0];
      if (!r) return;
      await timed(
        "Open MSSM Case (validate only)",
        () =>
          client(openMssmCase).applyAction(
            {
              caseType: "recall",
              recallNumber: r.recallNumber,
              rxcui: "unknown",
              ingredientName: r.searchIngredient ?? undefined,
              title: `C4 check: ${r.recallNumber}`,
              severity: "class_i",
              dataVersion: String(r.reportDate ?? "unknown"),
              dueAt: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
              lastReason: "C4 validate-only check (not saved)",
            },
            { $validateOnly: true },
          ),
        (x) => (x as { result?: string }).result ?? JSON.stringify(x),
      );
    })();
  }, [client]);

  return (
    <div style={{ padding: 16, fontFamily: "system-ui" }}>
      <h2>C4 check: MSSM Case via SDK 0.4.0 (nothing is saved)</h2>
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
    </div>
  );
}

export default CaseCheck;
