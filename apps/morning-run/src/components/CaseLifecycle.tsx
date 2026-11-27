// C6 (D060 v2, A031): one recall case and one signal case through their whole life, using the C5 data layer.
// Practice run (automatic): validates the two "open" calls only (later steps need a case that exists).
// Save run (button, only after the user's OK): saves the steps for real on TEST- subjects, which every screen
// and report leaves out (realCases). Refuses to run twice.
import { useOsdkClient } from "@osdk/react";
import React, { useCallback, useEffect, useState } from "react";
import {
  assess,
  close,
  committee,
  loadCases,
  loadRxcuiByIngredient,
  loadSteps,
  type Mode,
  openRecallCase,
  openSignalCase,
  type Recall,
  reopen,
  type Signal,
  tick,
} from "@/cases/data";
import { type CaseView, isTestCase, ticksDone } from "@/cases/rules";

const RECALL_KEY = "TEST-C6-RECALL";
const SIGNAL_KEY = "TEST-C6-SIGNAL";
const REASON = "C6 lifecycle test (test case, not a real recall or signal)";

// Fake subjects: only the fields the open wrappers read.
const testRecall = {
  recallNumber: RECALL_KEY,
  classification: "Class I",
  searchIngredient: "fentanyl",
  productDescription: "TEST C6 recall case (not a real FDA recall)",
  reportDate: "TEST-v1",
} as unknown as Recall;
const testSignal = {
  signalKey: SIGNAL_KEY,
  ingredientName: "fentanyl",
  ingredientRxcui: undefined,
  pt: "TEST C6 signal (not a real signal)",
  evaluationId: "TEST-v1",
} as unknown as Signal;

const PLAN = [
  "Recall · open (Class I, due in 1 day)",
  "Recall · assess: affects us → in progress",
  "Recall · tick pulled",
  "Recall · tick notified",
  "Recall · tick replaced",
  "Recall · tick returned",
  "Recall · close",
  "Signal · open (strong signal, due in 30 days)",
  "Signal · assess: to committee → waiting on committee",
  "Signal · committee outcome: staff alert → watching",
  "Signal · re-open: data version TEST-v1 → TEST-v2",
  "Signal · close",
];

type Row = { step: string; ok: boolean; ms: number; detail: string };

function CaseLifecycle(): React.ReactElement {
  const client = useOsdkClient();
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, setBusy] = useState(false);

  const run = useCallback(
    async (m: Mode) => {
      setBusy(true);
      setRows([]);
      const step = async <T,>(name: string, fn: () => Promise<T>, show: (r: T) => string = () => "ok"): Promise<T | undefined> => {
        const t0 = performance.now();
        try {
          const r = await fn();
          setRows((l) => [...l, { step: name, ok: true, ms: Math.round(performance.now() - t0), detail: show(r) }]);
          return r;
        } catch (e) {
          setRows((l) => [...l, { step: name, ok: false, ms: Math.round(performance.now() - t0), detail: String(e) }]);
          throw e;
        }
      };
      const result = (x: unknown) => (x as { result?: string })?.result ?? "saved";
      const fresh = async (key: string): Promise<CaseView> => {
        const c = (await loadCases(client)).find((x) => x.subjectKey === key && x.state !== "closed");
        if (!c) {throw new Error(`No open case found for ${key} after saving`);}
        return c;
      };
      try {
        const all = await step("load cases", () => loadCases(client), (r) => `${r.length} cases, ${r.filter(isTestCase).length} test`);
        if (!m.practice && (all ?? []).some(isTestCase)) {throw new Error("Test cases already exist: the save run was done before. Not running twice.");}
        const rx = (await loadRxcuiByIngredient(client)) ?? new Map<string, string>();
        const sig = { ...testSignal, ingredientRxcui: rx.get("fentanyl") } as unknown as Signal;

        // Recall life
        await step(PLAN[0], () => openRecallCase(client, testRecall, rx, REASON, all ?? [], m), result);
        if (m.practice) {
          await step(PLAN[7], () => openSignalCase(client, sig, REASON, all ?? [], m), result);
          setRows((l) => [...l, { step: "Other 10 steps", ok: true, ms: 0, detail: "need a saved case: checked in the save run" }]);
          return;
        }
        let c = await fresh(RECALL_KEY);
        await step(PLAN[1], () => assess(client, c, "affects_us", REASON, "TEST-v1", m), result);
        for (const [i, s] of (["pulled", "notified", "replaced", "returned"] as const).entries()) {
          c = await fresh(RECALL_KEY);
          await step(PLAN[2 + i], () => tick(client, c, s, REASON, m), result);
        }
        c = await fresh(RECALL_KEY);
        await step("Recall · check 4 ticks kept", async () => ticksDone(c), (n) => `${n} of 4`);
        await step(PLAN[6], () => close(client, c, REASON, m), result);

        // Signal life
        await step(PLAN[7], () => openSignalCase(client, sig, REASON, all ?? [], m), result);
        let s = await fresh(SIGNAL_KEY);
        await step(PLAN[8], () => assess(client, s, "to_committee", REASON, "TEST-v1", m), result);
        s = await fresh(SIGNAL_KEY);
        await step(PLAN[9], () => committee(client, s, "staff_alert", "watching", REASON, m), result);
        s = await fresh(SIGNAL_KEY);
        await step(PLAN[10], () => reopen(client, s, "TEST-v2", "C6 test: evidence changed", m), result);
        s = await fresh(SIGNAL_KEY);
        await step(PLAN[11], () => close(client, s, REASON, m), result);

        // Read back
        const cases = (await loadCases(client)).filter(isTestCase);
        for (const k of cases) {
          await step(`Read back ${k.subjectKey}`, () => loadSteps(client, k.caseId), (st) =>
            `state ${k.state} · ${st.length} steps: ${st.map((x) => x.decision).join(" → ")} · closed ${k.closedAt ?? "-"} · ticks ${ticksDone(k)}`,
          );
        }
      } catch {
        // the failing step is already in the table
      } finally {
        setBusy(false);
      }
    },
    [client],
  );

  useEffect(() => {
    void run({ practice: true });
  }, [run]);

  return (
    <div style={{ padding: 16, fontFamily: "system-ui" }}>
      <h2>C6 case lifecycle test</h2>
      <p>Practice run on load (nothing saved). The save button writes TEST- cases to Foundry; screens and reports leave them out.</p>
      <ol>{PLAN.map((p) => <li key={p}>{p}</li>)}</ol>
      <button disabled={busy} onClick={() => void run({ practice: false })}>
        Save the test lifecycle (writes to Foundry)
      </button>
      <table>
        <tbody>
          {rows.map((q, i) => (
            <tr key={i}>
              <td>{q.ok ? "✅" : "❌"}</td>
              <td>{q.step}</td>
              <td>{q.ms} ms</td>
              <td style={{ maxWidth: 700, wordBreak: "break-word" }}>{q.detail}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default CaseLifecycle;
