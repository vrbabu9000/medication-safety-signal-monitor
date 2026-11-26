// Under the hood (D056): Cost · Left out · Health on one view. For the boss, Etter and auditors; the officer opens Health only.
// Honest limits are on screen: live cost per load is not available (Resource Management is daily and lags; no public usage API, A025).
import React from "react";
import type { Run } from "./data";
import { useQueryLog } from "./queryLog";

const FOUNDRY = "https://kestrel.usw-16.palantirfoundry.com";
const RM = `${FOUNDRY}/workspace/resource-management/ri.resource-policy-manager.global.resource-management-enrollment.cb54e184-1de4-478b-a1d6-ade8bb6f7f31/analysis?aggregateBy=granularResource`;
const RUN_LOG = `${FOUNDRY}/workspace/dataset/preview/ri.foundry.main.dataset.e9f2d0ae-d341-4f6f-8276-7b460dbc7ea5/master`;

// Measured in Resource Management, 30 days to 2026-11-18 (M4 walk-through). Static here, with the date, until the daily export lands.
const MONTH = [
  { what: "Pipelines (all transforms)", cs: 9140 },
  { what: "Ontology queries (old Workshop screen: 3,950)", cs: 4950 },
  { what: "Ontology indexing (copying data into objects)", cs: 3910 },
  { what: "LLMs, Contour, data health, other", cs: 5020 },
];
const PER_CHANGE = [
  { what: "New FAERS quarter", cs: "≈ 1,340" },
  { what: "New DailyMed label", cs: "≈ 1,275" },
  { what: "Recall update", cs: "≈ 480" },
  { what: "No-change rebuild of ontology objects (R1, O7)", cs: "jobs abort, 0 re-index" },
];
// Local counts, 2 FAERS quarters (screen-layout v2); not in the Ontology, so shown as recorded numbers with their rule.
const FAERS_LEFT = [
  { what: "Older report versions and FDA-deleted cases", n: "819,683 report rows → 792,346 cases", rule: "D022" },
  { what: "Reports listing 30+ drugs, out of the main count", n: "8,018 cases", rule: "D023 v2" },
  { what: "Same report filed again (duplicates folded)", n: "1,530 cases", rule: "D023" },
];
const BUCKET_WORDS: Record<string, string> = {
  clinical: "Clinical reaction (the only bucket ranked)",
  abuse_overdose: "Not clinical: abuse or overdose (D016)",
  administrative: "Not clinical: administrative (D016)",
  efficacy: "Not clinical: drug did not work (D016)",
  litigation_style: "Not clinical: legal-style wording (D016)",
  pregnancy_neonatal: "Not clinical: pregnancy or newborn exposure (D016)",
  product_use_error: "Not clinical: product or use error (D016)",
  social_legal: "Not clinical: social or legal (D016)",
};

export function UnderTheHood({ run }: { run: Run }): React.ReactElement {
  const log = useQueryLog();
  const ms = log.reduce((a, q) => a + q.ms, 0);
  const objs = log.reduce((a, q) => a + q.objects, 0);
  const totalSignals = run.leftOut.signalsByBucket.reduce((a, b) => a + b.total, 0);
  const ranked = run.leftOut.signalsByBucket.reduce((a, b) => a + b.ranked, 0);
  return (
    <div className="hood">
      <section>
        <h2>Cost</h2>
        <h3>This session (measured by the app)</h3>
        <p>
          <b>{log.length}</b> calls · <b>{objs.toLocaleString()}</b> objects read · <b>{(ms / 1000).toFixed(1)} s</b> waiting on Foundry
        </p>
        <details>
          <summary>Every call</summary>
          <table>
            <tbody>
              {log.map((q, i) => (
                <tr key={i}>
                  <td>{q.ok ? "✓" : "✗"}</td>
                  <td>{q.name}</td>
                  <td>{q.ms} ms</td>
                  <td>{q.objects} objects</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
        <p className="note">
          Compute-seconds for this load are <b>not shown live</b>: Foundry reports usage per resource per day, a day late, and has no public usage API. The app counts its own calls;
          tomorrow's Resource Management line for this app ÷ the loads counted today gives the measured cost per load (calibration, T5.5).
        </p>
        <h3>Last 30 days (Resource Management, read 18 Nov)</h3>
        <table>
          <tbody>
            {MONTH.map((m) => (
              <tr key={m.what}>
                <td>{m.what}</td>
                <td className="num">{m.cs.toLocaleString()} compute-s</td>
              </tr>
            ))}
          </tbody>
        </table>
        <h3>What one change costs (pipeline)</h3>
        <table>
          <tbody>
            {PER_CHANGE.map((m) => (
              <tr key={m.what}>
                <td>{m.what}</td>
                <td className="num">{m.cs}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          <a href={RM} target="_blank" rel="noreferrer">
            Resource Management ↗
          </a>{" "}
          ·{" "}
          <a href={RUN_LOG} target="_blank" rel="noreferrer">
            Run log: what ran, what changed ↗
          </a>
        </p>
      </section>

      <section>
        <h2>Left out (and why)</h2>
        <p className="note">Every flag traces to its source; every omission traces to its rule.</p>
        <h3>Signals (live)</h3>
        <table>
          <tbody>
            {run.leftOut.signalsByBucket.map((b) => (
              <tr key={b.bucket}>
                <td>{BUCKET_WORDS[b.bucket] ?? b.bucket}</td>
                <td className="num">{b.total.toLocaleString()}</td>
                <td className="num">{b.ranked.toLocaleString()} ranked</td>
              </tr>
            ))}
            <tr>
              <td>
                <b>Shown ranked</b>
              </td>
              <td className="num">{totalSignals.toLocaleString()}</td>
              <td className="num">
                <b>{ranked.toLocaleString()}</b> ranked
              </td>
            </tr>
            <tr>
              <td colSpan={3} className="note">
                {(totalSignals - ranked).toLocaleString()} not ranked: not clinical (D016) · mostly mass reports (D023 v2) · label may already mention it (D043) · one company sent most
                reports (D052). Clinical but not ranked = {(run.leftOut.signalsByBucket.find((b) => b.bucket === "clinical")?.total ?? 0) - ranked}.
              </td>
            </tr>
          </tbody>
        </table>
        <h3>Recalls (live)</h3>
        <table>
          <tbody>
            <tr>
              <td>Active recalls for our ingredients</td>
              <td className="num">{run.leftOut.recallsActive}</td>
            </tr>
            <tr>
              <td>Match a product we hold → in the run</td>
              <td className="num">{run.leftOut.recallsMatched}</td>
            </tr>
            <tr>
              <td>Match none (different NDC) → batch card</td>
              <td className="num">{run.batch.length}</td>
            </tr>
            <tr>
              <td>Couldn't tell (no readable NDC, or Class I) → never batched</td>
              <td className="num">{run.couldntTell.length}</td>
            </tr>
          </tbody>
        </table>
        <h3>FAERS cases (recorded, 2 quarters)</h3>
        <table>
          <tbody>
            {FAERS_LEFT.map((f) => (
              <tr key={f.what}>
                <td>{f.what}</td>
                <td className="num">{f.n}</td>
                <td>{f.rule}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2>Health</h2>
        <table>
          <thead>
            <tr>
              <th>Source</th>
              <th>As of</th>
              <th>Refresh</th>
              <th>Pulled</th>
              <th className="num">Rows</th>
            </tr>
          </thead>
          <tbody>
            {run.sources.map((s) => (
              <tr key={String(s.source)}>
                <td>{s.source}</td>
                <td>{s.asOf}</td>
                <td>{s.refresh}</td>
                <td>{/^\d{4}-/.test(String(s.retrievedAt)) ? String(s.retrievedAt).slice(0, 16).replace("T", " ") : String(s.retrievedAt ?? "")}</td>
                <td className="num">{String(s.rows)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
