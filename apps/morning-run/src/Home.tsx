// MSSM Morning Run (D056, D050): two surfaces only. 1 · the officer's guided run · 2 · Under the hood (cost, left out, health).
import { useOsdkClient } from "@osdk/react";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { loadRun, type Run } from "@/run/data";
import { MorningRun } from "@/run/MorningRun";
import { UnderTheHood } from "@/run/UnderTheHood";
import "@/run/run.css";

function freshness(run: Run): string {
  const asOf = run.sources.map((s) => `${String(s.source).split(" ")[0]} ${String(s.asOf ?? "").replace(/^through /, "")}`);
  return asOf.join(" · ");
}

function Home(): React.ReactElement {
  const client = useOsdkClient();
  const [run, setRun] = useState<Run | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<"run" | "hood">("run");
  const [practice, setPractice] = useState(true);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    loadRun(client).then(setRun, (e: unknown) => setError(String(e)));
  }, [client]);

  return (
    <div className="app">
      <header className="top">
        <b>MSSM · Morning Run</b>
        <Link to="/app" className="open-tool">
          Open the tool (design E) →
        </Link>
        <input aria-label="Drug lookup" placeholder="Drug lookup (e.g. semaglutide)" value={filter} onChange={(e) => setFilter(e.target.value)} />
        <label className="toggle">
          <input type="checkbox" checked={practice} onChange={(e) => setPractice(e.target.checked)} /> Practice mode (check, don&apos;t save)
        </label>
        <button className={view === "hood" ? "on" : ""} onClick={() => setView(view === "run" ? "hood" : "run")}>
          {view === "run" ? "Under the hood" : "← Back to the run"}
        </button>
      </header>
      {run && <p className="fresh">Data as of: {freshness(run)}</p>}
      {error && <p className="toast bad">Could not load: {error}</p>}
      {!run && !error && <p className="muted pad">Building today&apos;s run…</p>}
      {run && view === "run" && <MorningRun run={run} practice={practice} filter={filter} />}
      {run && view === "hood" && <UnderTheHood run={run} />}
    </div>
  );
}

export default Home;
