import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";
import { buildLoads, EXTRA_GRAPH, extendGraph, type Graph, type Load, type LoadRow, PLAIN, stageOf, typeOf } from "./loads";
import { parseGlobals } from "./snapshot";

const repo = (p: string) => fileURLToPath(new URL(`../../../../${p}`, import.meta.url));

describe("loads from the compute ledger (TS port of loads_export.py, A046)", () => {
  test("ledger_2026-11-28.json -> exactly loads.js LOADS", () => {
    const ledger = JSON.parse(fs.readFileSync(repo("tools/m2_cost/ledger_2026-11-28.json"), "utf8")) as { rows: LoadRow[] };
    const snap = parseGlobals(fs.readFileSync(repo("docs/02-design-thinking/site-designs-v2/E-tool/loads.js"), "utf8")) as { LOADS: Load[] };
    const out = buildLoads(ledger.rows);
    expect(out).toEqual(snap.LOADS);
    expect(out.reduce((a, l) => a + l.cs, 0)).toBe(snap.LOADS.reduce((a, l) => a + l.cs, 0));
  });

  test("one build = one load; trigger = first new pull; pipelines in start order", () => {
    const row = (build: string, started: string, transform: string, cause: string, computeS: number): LoadRow => ({
      buildRid: `ri.foundry.main.build.${build}`,
      started,
      day: started.slice(0, 10),
      transform,
      cause,
      seconds: computeS,
      computeS,
      basis: "flat rate",
      wrote: true,
      status: "SUCCEEDED",
    });
    const out = buildLoads([
      row("bbbbbbbb-2", "2026-11-05T09:00:00Z", "clean_recalls.compute_recalls_current", "Rebuild by hand", 5),
      row("bbbbbbbb-2", "2026-11-05T08:59:00Z", "raw_openfda_enforcement.compute", "New pull: FDA recalls (openFDA)", 7),
      row("aaaaaaaa-1", "2026-11-04T10:00:00Z", "ontology_signals.compute", "Rebuild by hand", 3),
    ]);
    expect(out.map((l) => [l.id, l.start, l.trigger, l.new, l.n, l.cs])).toEqual([
      ["aaaaaaaa", "2026-11-04 10:00", "Rebuild by hand", false, 1, 3],
      ["bbbbbbbb", "2026-11-05 08:59", "FDA recalls (openFDA)", true, 2, 12],
    ]);
    expect(out[1].pipes.map((p) => p.name)).toEqual(["Recalls: pull", "Recalls: clean"]);
  });

  test("stage and type", () => {
    expect(stageOf("(unknown transform)")).toBe("raw");
    expect(stageOf("ai_label_extraction.compute")).toBe("ai");
    expect(typeOf("clean_faers_incremental.compute_state")).toBe("New data only");
    expect(typeOf("clean_faers.compute_faers")).toBe("Full rebuild");
  });

  test("R11: running or waiting jobs are left out (no result yet), not counted as failed", () => {
    const r = (status: string, transform: string): LoadRow => ({
      buildRid: "ri.foundry.main.build.cccccccc-3",
      started: "2026-11-28T09:00:00Z",
      day: "2026-11-28",
      transform,
      cause: "Rebuild by hand",
      seconds: 0,
      computeS: 0,
      basis: "flat rate",
      wrote: false,
      status,
    });
    const out = buildLoads([r("SUCCEEDED", "ontology_signals.compute"), r("RUNNING", "monitoring.compute"), r("WAITING", "monitoring_run_log.compute")]);
    expect(out).toHaveLength(1);
    expect(out[0].n).toBe(1);
    expect(out[0].failed).toBe(0);
    expect(buildLoads([r("RUNNING", "monitoring.compute")])).toEqual([]);
    expect(buildLoads([r("FAILED", "monitoring.compute")])[0].failed).toBe(1);
  });

  test("R7: the 28 Nov transforms have plain names and join the lineage graph", () => {
    const snap = parseGlobals(fs.readFileSync(repo("docs/02-design-thinking/site-designs-v2/E-tool/loads.js"), "utf8")) as { GRAPH: Graph };
    const g = extendGraph(snap.GRAPH);
    for (const n of EXTRA_GRAPH.nodes) {
      expect(PLAIN[n.t]).toBeDefined();
      expect(PLAIN[n.t].split(/\s+/).length).toBeLessThanOrEqual(6);
      expect(g.nodes.filter((x) => x.t === n.t)).toHaveLength(1);
    }
    expect(stageOf("app_design_e_payload.compute_design_e_payload")).toBe("ontology");
    // idempotent, and every edge has both ends
    expect(extendGraph(g)).toEqual(g);
    const ts = new Set(g.nodes.map((n) => n.t));
    expect(g.edges.every(([a, b]) => ts.has(a) && ts.has(b))).toBe(true);
    expect(g.edges.length).toBeGreaterThan(snap.GRAPH.edges.length);
  });
});
