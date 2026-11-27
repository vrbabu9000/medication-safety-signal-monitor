// C4 + C5 check (D060, A031): the case data layer against live Foundry. Writes nothing:
// reads cases, builds the "no case yet" lists (S2 recalls, S4 signals), home groups (S1), the month report (S7),
// and VALIDATES (practice mode) opening one recall case and one signal case through the data layer.
import { MssmRecall, MssmSignal } from "@mssm-morning-run/sdk";
import { useOsdkClient } from "@osdk/react";
import React, { useEffect, useState } from "react";
import { loadCases, loadRxcuiByIngredient, openRecallCase, openSignalCase, recallVersion, signalVersion } from "@/cases/data";
import { homeGroups, monthReport, realCases, reopenSuggestions, withoutCase } from "@/cases/rules";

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
      const now = new Date();
      const cases = realCases((await timed("load cases (test cases left out)", () => loadCases(client), (r) => `${r.length} cases, ${realCases(r).length} real`)) ?? []);
      const rx = await timed("RxCUI by ingredient", () => loadRxcuiByIngredient(client), (m) => `${m.size} drugs`);
      const recalls =
        (await timed(
          "active recalls on our products",
          async () => (await client(MssmRecall).where({ isActive: true, nMatchedProducts: { $gt: 0 } }).fetchPage({ $pageSize: 500 })).data,
          (r) => `${r.length}`,
        )) ?? [];
      const signals =
        (await timed(
          "strong signals (top 3 per bucket)",
          async () => (await client(MssmSignal).where({ isRanked: true, rankInBucket: { $lte: 3 } }).fetchPage({ $pageSize: 500 })).data,
          (r) => `${r.length}`,
        )) ?? [];
      await timed("S2 recalls with no case yet", async () => withoutCase(recalls, (r) => String(r.recallNumber), cases), (r) => `${r.length} of ${recalls.length}`);
      await timed("S4 signals with no case yet", async () => withoutCase(signals, (s) => String(s.signalKey), cases), (r) => `${r.length} of ${signals.length}`);
      await timed("S1 home groups", async () => homeGroups(cases, now), (g) => Object.entries(g).map(([k, v]) => `${k} ${v.length}`).join(" · "));
      const versions = new Map<string, string>([
        ...recalls.map((r) => [String(r.recallNumber), recallVersion(r)] as [string, string]),
        ...signals.map((s) => [String(s.signalKey), signalVersion(s)] as [string, string]),
      ]);
      await timed("re-open suggestions", async () => reopenSuggestions(cases, (c) => versions.get(c.subjectKey)), (r) => `${r.length}`);
      await timed("S7 month report", async () => monthReport(cases, now.toISOString().slice(0, 7), now), (r) => JSON.stringify(r));
      const classI = recalls.find((r) => r.classification === "Class I") ?? recalls[0];
      if (classI && rx) {
        await timed(`open recall case ${classI.recallNumber} (validate only)`, () => openRecallCase(client, classI, rx, "C5 check (not saved)", cases, { practice: true }), (x) => (x as { result?: string }).result ?? JSON.stringify(x));
      }
      const s = signals[0];
      if (s) {
        await timed(`open signal case ${s.ingredientName} · ${s.pt} (validate only)`, () => openSignalCase(client, s, "C5 check (not saved)", cases, { practice: true }), (x) => (x as { result?: string }).result ?? JSON.stringify(x));
      }
    })();
  }, [client]);

  return (
    <div style={{ padding: 16, fontFamily: "system-ui" }}>
      <h2>Case data layer check (C4 + C5): nothing is saved</h2>
      <table>
        <tbody>
          {log.map((q, i) => (
            <tr key={i}>
              <td>{q.ok ? "✅" : "❌"}</td>
              <td>{q.name}</td>
              <td>{q.ms} ms</td>
              <td style={{ maxWidth: 700, wordBreak: "break-word" }}>{q.detail}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default CaseCheck;
