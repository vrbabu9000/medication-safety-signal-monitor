import { describe, expect, test } from "vitest";
import { buildLedger, calibrate, FLAT_RATE, causeOf, readable, dedupeJobs, type DatasetInfo, type JobRecord, seconds, summarize, wroteSomething } from "./ledger";

const D: DatasetInfo[] = [
  { name: "raw_dailymed_spl_index", rid: "r-idx", stage: "raw", transform: "raw_dailymed_spl.compute", sources: ["Drug labels (DailyMed)"], exact_30d_cs_9nov: 500 },
  { name: "raw_dailymed_spl_xml", rid: "r-xml", stage: "raw", transform: "raw_dailymed_spl.compute", sources: ["Drug labels (DailyMed)"], exact_30d_cs_9nov: 500 },
  { name: "clean_label_versions", rid: "c-lv", stage: "clean", transform: "clean_labels.compute_label_versions", sources: ["Drug labels (DailyMed)"], exact_30d_cs_9nov: 60 },
  { name: "monitoring_run_log", rid: "m-rl", stage: "monitoring", transform: "monitoring_run_log.compute", sources: ["Drug labels (DailyMed)"], exact_30d_cs_9nov: null },
];
const job = (id: string, build: string, start: string, s: number, outputs: string[]): JobRecord => ({
  jobRid: id,
  buildRid: build,
  status: "SUCCEEDED",
  started: start,
  finished: new Date(Date.parse(start) + s * 1000).toISOString(),
  outputs,
});
const END = "2026-11-10T00:00:00Z";

describe("compute ledger rules (A035)", () => {
  test("seconds = finish − start, 0 while running", () => {
    expect(seconds(job("j", "b", "2026-11-04T10:00:00Z", 117, []))).toBe(117);
    expect(seconds({ started: "2026-11-04T10:00:00Z" })).toBe(0);
  });

  test("a job listed under two datasets becomes one load with both outputs", () => {
    const a = job("j1", "b1", "2026-11-04T10:00:00Z", 100, ["r-idx"]);
    const b = { ...a, outputs: ["r-xml"] };
    const out = dedupeJobs([a, b]);
    expect(out).toHaveLength(1);
    expect(out[0].outputs.sort()).toEqual(["r-idx", "r-xml"]);
  });

  test("rate = exact 30-day compute ÷ job seconds in the window; later jobs are not used", () => {
    const jobs = [
      job("j1", "b1", "2026-11-04T10:00:00Z", 100, ["r-idx", "r-xml"]),
      job("j2", "b2", "2026-11-05T10:00:00Z", 300, ["r-idx", "r-xml"]),
      job("j3", "b3", "2026-11-12T10:00:00Z", 999, ["r-idx", "r-xml"]), // after the window
      job("j4", "b4", "2026-11-04T11:00:00Z", 20, ["c-lv"]),
    ];
    const { rates, defaultRate } = calibrate(jobs, D, END);
    const dm = rates.find((r) => r.transform === "raw_dailymed_spl.compute");
    expect(dm).toMatchObject({ exactCs: 1000, jobSeconds: 400, jobs: 2, rate: 2.5 });
    expect(rates.find((r) => r.transform === "clean_labels.compute_label_versions")?.rate).toBe(3);
    expect(defaultRate).toBe(2.75); // median of 2.5 and 3
  });

  test("no transaction during the job = wrote nothing (the L1 / R1 no-change run)", () => {
    const j = job("j", "b", "2026-11-10T00:56:04Z", 62, ["r-xml"]);
    expect(wroteSomething(j, [{ datasetRid: "r-xml", created: "2026-11-10T00:52:40Z", status: "COMMITTED" }])).toBe(false);
    expect(wroteSomething(j, [{ datasetRid: "r-xml", created: "2026-11-10T00:56:05Z", status: "COMMITTED" }])).toBe(true);
    expect(wroteSomething(j, [{ datasetRid: "r-xml", created: "2026-11-10T00:56:05Z", status: "ABORTED" }])).toBe(false);
    // when Foundry names the job's own transaction, that wins over the time match
    const k = { ...j, outputTxRids: ["tx-1"] };
    expect(wroteSomething(k, [{ rid: "tx-1", datasetRid: "r-xml", created: "2026-11-01T00:00:00Z", status: "COMMITTED" }])).toBe(true);
    expect(wroteSomething(k, [{ rid: "tx-1", datasetRid: "r-xml", created: "2026-11-10T00:56:05Z", status: "ABORTED" }])).toBe(false);
  });

  test("cause: a build that pulled a source names it; otherwise it is a rebuild by hand", () => {
    const by = new Map(D.map((d) => [d.rid as string, d]));
    const pull = job("p", "b1", "2026-11-04T10:00:00Z", 100, ["r-xml"]);
    const down = job("c", "b1", "2026-11-04T10:02:00Z", 20, ["c-lv"]);
    expect(causeOf(down, [pull, down], by)).toBe("New pull: Drug labels (DailyMed)");
    expect(causeOf(down, [down], by)).toBe("Rebuild by hand (feeds from Drug labels (DailyMed))");
  });

  test("D070 default: one flat rate for every job (1.53 from the Transforms-only read)", () => {
    const jobs = [job("j1", "b1", "2026-11-04T10:00:00Z", 100, ["r-idx", "r-xml"]), job("j3", "b2", "2026-11-04T10:05:00Z", 30, ["m-rl"])];
    const { rows, mode } = buildLedger(jobs, [], D, END);
    expect(mode).toBe("flat");
    expect(FLAT_RATE.rate).toBeCloseTo(FLAT_RATE.exactCs / FLAT_RATE.jobSeconds, 2);
    expect(rows.find((r) => r.jobRid === "j1")).toMatchObject({ basis: "flat rate", rate: 1.53, computeS: 153 });
    expect(rows.find((r) => r.jobRid === "j3")).toMatchObject({ basis: "flat rate", rate: 1.53, computeS: 46 });
  });

  test("history mode: calibrated where we can, default rate otherwise; summary adds up", () => {
    const jobs = [
      job("j1", "b1", "2026-11-04T10:00:00Z", 100, ["r-idx", "r-xml"]),
      job("j2", "b1", "2026-11-04T10:03:00Z", 20, ["c-lv"]),
      job("j3", "b2", "2026-11-04T10:05:00Z", 30, ["m-rl"]),
    ];
    const txs = [{ datasetRid: "r-xml", created: "2026-11-04T10:00:30Z", status: "COMMITTED" }];
    const { rows } = buildLedger(jobs, txs, D, END, "perTransform");
    const r1 = rows.find((r) => r.jobRid === "j1")!;
    expect(r1).toMatchObject({ basis: "calibrated", rate: 10, computeS: 1000, wrote: true, cause: "New pull: Drug labels (DailyMed)" });
    const r3 = rows.find((r) => r.jobRid === "j3")!;
    expect(r3.basis).toBe("default rate");
    expect(r3.wrote).toBe(false);
    const s = summarize(rows);
    expect(s.loads).toBe(3);
    expect(s.computeS).toBe(rows.reduce((a, r) => a + r.computeS, 0));
    expect(s.wroteNothing.loads).toBe(2); // j2 and j3 have no transaction
    expect(s.firstDay).toBe("2026-11-04");
  });

  test("R7: a dataset with no RID yet is skipped safely (no receipts, never matches a job)", () => {
    const withTodo: DatasetInfo[] = [...D, { name: "app_design_e_payload", rid: null, stage: "ontology", transform: "app_design_e_payload.compute_design_e_payload", sources: [], exact_30d_cs_9nov: null, todo: "RID not known" }];
    expect(readable(withTodo).map((d) => d.name)).toEqual(D.map((d) => d.name));
    const { rows } = buildLedger([job("j1", "b1", "2026-11-04T10:00:00Z", 10, ["r-idx"])], [], withTodo, END);
    expect(rows).toHaveLength(1);
    expect(rows[0].transform).toBe("raw_dailymed_spl.compute");
  });

  test("R7: registry lists the 28 Nov datasets; unknown RIDs carry a todo", async () => {
    const reg = (await import("./registry.json")).default as { datasets: DatasetInfo[] };
    const by = new Map(reg.datasets.map((d) => [d.name, d]));
    for (const n of ["clean_faers_case_outcomes", "clean_faers_drug_indications", "ontology_faers_drug_weekly", "ontology_faers_drug_profile", "app_design_e_payload"]) {
      const d = by.get(n);
      expect(d, n).toBeDefined();
      expect(d!.rid !== null || !!d!.todo, n).toBe(true);
    }
    expect(by.get("ontology_faers_drug_weekly")!.rid).toBe("ri.foundry.main.dataset.11ec8fdd-62db-4c19-b455-38de744248f6");
    expect(new Set(reg.datasets.map((d) => d.name)).size).toBe(reg.datasets.length);
  });
});
