// Design E in the app (A046): TS port of tools/m2_cost/loads_export.py (A037 / W4).
// Groups compute-ledger rows (one per Foundry job) into loads (one Foundry build = one load) = window.LOADS.
// window.GRAPH (pipeline lineage) is read from the code, not from Foundry, so it stays the snapshot's.
import type { LedgerRow } from "@/cost/ledger";

/** transform -> short plain name shown in the tool (same table as loads_export.py). */
export const PLAIN: Record<string, string> = {
  "raw_dailymed_spl.compute": "Labels: pull",
  "raw_faers_quarters.compute": "Side-effect reports: pull",
  "raw_openfda_enforcement.compute": "Recalls: pull",
  "raw_openfda_products.compute_drugsfda": "Products: FDA approvals pull",
  "raw_openfda_products.compute_ndc": "Products: NDC pull",
  "raw_rxnorm.compute": "Drug names: pull",
  "clean_drug_identity.compute_ingredients": "Drug identity: ingredients",
  "clean_drug_identity.compute_identity": "Drug identity: names",
  "clean_drug_identity.compute_product_map": "Drug identity: products",
  "clean_drug_identity.compute_package_map": "Drug identity: packages",
  "clean_faers.compute_faers": "Reports: clean (full)",
  "clean_faers_incremental.compute_state": "Reports: clean (incremental state)",
  "clean_faers_incremental.compute_outputs": "Reports: clean (incremental output)",
  "clean_faers_senders.compute_senders": "Reports: senders",
  "clean_label_product_map.compute": "Labels: match to products",
  "clean_labels.compute_label_versions": "Labels: versions",
  "clean_labels.compute_label_sections": "Labels: safety sections",
  "clean_recalls.compute_recalls_current": "Recalls: clean",
  "clean_recalls.compute_recall_product_match": "Recalls: match to products",
  "ai_label_extraction.compute": "Labels: AI reader",
  "ontology_signals.compute": "Signals: score",
  "ontology_objects.compute_drugs": "Objects: drugs",
  "ontology_objects.compute_products": "Objects: products",
  "ontology_objects.compute_labels": "Objects: labels",
  "ontology_objects.compute_recalls": "Objects: recalls",
  "ontology_objects.compute_triage_seed": "Objects: decisions seed",
  "ontology_changes.compute_changes": "Changes: detect",
  "ontology_changes.compute_source_status": "Changes: source status",
  "monitoring.compute": "Checks",
  "monitoring_run_log.compute": "Run log",
  "(unknown transform)": "Access test (old)",
  // R7 (fix round 5): transforms built 28 Nov
  "clean_faers_outcomes.compute_outcomes": "Reports: outcomes and reasons",
  "ontology_faers_analytics.compute_faers_analytics": "FAERS analytics: weekly, profile",
  "app_design_e_payload.compute_design_e_payload": "App data: design E",
};

const COL: Record<string, number> = { raw: 0, clean: 1, ai: 2, ontology: 3, monitoring: 4 };

/** What each change-aware pipeline really does (loads_export.py TYPE). Everything else = "Full rebuild". */
export const TYPE: Record<string, string> = {
  "raw_dailymed_spl.compute": "Skips if unchanged",
  "ontology_objects.compute_drugs": "Skips if unchanged",
  "ontology_objects.compute_products": "Skips if unchanged",
  "ontology_objects.compute_labels": "Skips if unchanged",
  "ontology_objects.compute_recalls": "Skips if unchanged",
  "ontology_objects.compute_triage_seed": "Skips if unchanged",
  "ai_label_extraction.compute": "Cached",
  "clean_faers_incremental.compute_state": "New data only",
};

export const typeOf = (t: string): string => TYPE[t] ?? "Full rebuild";
export function stageOf(t: string): string {
  const s = t.split(".")[0].split("_")[0];
  if (s === "app") {
    return "ontology"; // app_design_e_payload sits after the ontology step
  }
  return s in COL ? s : "raw";
}

export type LoadRow = Pick<LedgerRow, "buildRid" | "started" | "day" | "transform" | "cause" | "seconds" | "computeS" | "basis" | "wrote" | "status">;

export type Pipe = { t: string; name: string; stage: string; type: string; s: number; cs: number; basis: string; wrote: boolean; ok: boolean };
export type Load = {
  id: string;
  start: string;
  day: string;
  trigger: string;
  new: boolean;
  n: number;
  cs: number;
  s: number;
  wrote: number;
  failed: number;
  pipes: Pipe[];
};

const NEW_PULL = "New pull";

/** R11: a job that is still running or waiting has no result yet; it is not a failure, so it stays out of LOADS. */
export const UNFINISHED = new Set(["RUNNING", "WAITING", "QUEUED", "PENDING"]);
export const isFinished = (status: string): boolean => !UNFINISHED.has(status);

export function buildLoads(rows: LoadRow[]): Load[] {
  const builds = new Map<string, LoadRow[]>();
  for (const r of rows.filter((x) => isFinished(x.status))) {
    const list = builds.get(r.buildRid) ?? [];
    list.push(r);
    builds.set(r.buildRid, list);
  }
  const loads: Load[] = [];
  for (const [b, js0] of builds) {
    const js = [...js0].sort((x, y) => (x.started < y.started ? -1 : x.started > y.started ? 1 : 0));
    const causes = js.filter((r) => r.cause.startsWith(NEW_PULL)).map((r) => r.cause);
    const trigger = causes.length ? causes[0].replace("New pull: ", "") : "Rebuild by hand";
    const pipes = js.map(
      (r): Pipe => ({
        t: r.transform,
        name: PLAIN[r.transform] ?? r.transform,
        stage: stageOf(r.transform),
        type: typeOf(r.transform),
        s: r.seconds,
        cs: r.computeS,
        basis: r.basis,
        wrote: r.wrote,
        ok: r.status === "SUCCEEDED",
      }),
    );
    const sum = (f: (p: Pipe) => number) => pipes.reduce((a, p) => a + f(p), 0);
    loads.push({
      id: (b.split(".").pop() ?? b).slice(0, 8),
      start: js[0].started.slice(0, 16).replace("T", " "),
      day: js[0].day,
      trigger,
      new: causes.length > 0,
      n: pipes.length,
      cs: sum((p) => p.cs),
      s: sum((p) => p.s),
      wrote: pipes.filter((p) => p.wrote).length,
      failed: pipes.filter((p) => !p.ok).length,
      pipes,
    });
  }
  loads.sort((x, y) => (x.start < y.start ? -1 : x.start > y.start ? 1 : 0));
  return loads;
}

// --- R7: lineage for transforms the snapshot GRAPH (loads.js, code lineage) does not list yet ----------------------
export type GraphNode = { t: string; name: string; stage: string; col: number; type: string };
export type Graph = { nodes: GraphNode[]; edges: [string, string][] };

const node = (t: string, col: number): GraphNode => ({ t, name: PLAIN[t] ?? t, stage: stageOf(t), col, type: typeOf(t) });
/** From the @transform inputs in foundry/pipelines (read 28 Nov): clean_faers_outcomes, ontology_faers_analytics, app_design_e_payload. */
export const EXTRA_GRAPH: Graph = {
  nodes: [
    node("clean_faers_outcomes.compute_outcomes", 1),
    node("ontology_faers_analytics.compute_faers_analytics", 3),
    node("app_design_e_payload.compute_design_e_payload", 3),
  ],
  edges: [
    ["raw_faers_quarters.compute", "clean_faers_outcomes.compute_outcomes"],
    ["clean_faers.compute_faers", "clean_faers_outcomes.compute_outcomes"],
    ["clean_drug_identity.compute_identity", "clean_faers_outcomes.compute_outcomes"],
    ["clean_faers.compute_faers", "ontology_faers_analytics.compute_faers_analytics"],
    ["clean_faers_senders.compute_senders", "ontology_faers_analytics.compute_faers_analytics"],
    ["clean_drug_identity.compute_ingredients", "ontology_faers_analytics.compute_faers_analytics"],
    ["clean_faers_outcomes.compute_outcomes", "ontology_faers_analytics.compute_faers_analytics"],
    ["clean_faers.compute_faers", "app_design_e_payload.compute_design_e_payload"],
    ["clean_faers_senders.compute_senders", "app_design_e_payload.compute_design_e_payload"],
    ["clean_faers_outcomes.compute_outcomes", "app_design_e_payload.compute_design_e_payload"],
    ["clean_drug_identity.compute_ingredients", "app_design_e_payload.compute_design_e_payload"],
    ["clean_recalls.compute_recall_product_match", "app_design_e_payload.compute_design_e_payload"],
    ["ontology_signals.compute", "app_design_e_payload.compute_design_e_payload"],
    ["ontology_objects.compute_recalls", "app_design_e_payload.compute_design_e_payload"],
    ["ontology_changes.compute_changes", "app_design_e_payload.compute_design_e_payload"],
    ["raw_faers_quarters.compute", "app_design_e_payload.compute_design_e_payload"],
    ["raw_openfda_enforcement.compute", "app_design_e_payload.compute_design_e_payload"],
  ],
};

/** Snapshot graph + EXTRA_GRAPH, nodes de-duplicated by `t`, edges by pair; an edge needs both ends. */
export function extendGraph(snap: Graph, extra: Graph = EXTRA_GRAPH): Graph {
  const nodes = [...snap.nodes];
  const have = new Set(nodes.map((n) => n.t));
  extra.nodes.forEach((n) => {
    if (!have.has(n.t)) {
      nodes.push(n);
      have.add(n.t);
    }
  });
  const key = (e: [string, string]) => `${e[0]}>${e[1]}`;
  const seen = new Set(snap.edges.map(key));
  const edges = [...snap.edges];
  extra.edges.forEach((e) => {
    if (!seen.has(key(e)) && have.has(e[0]) && have.has(e[1])) {
      edges.push(e);
      seen.add(key(e));
    }
  });
  return { nodes, edges };
}
