import { describe, expect, test } from "vitest";
import { chipText, dayMon, type FileSource, scriptsToLoad, sourceLine } from "./bridge";
import { asofOf, chipFor, frameSrc, localDay, parentUrl, readFrameMsg, screenOf, storeSnapshot } from "./host";
import { isRcodes, parsePayload, sameShape } from "./payload";
import { kindOf, readValidation, shortReason, worstOf } from "./practice";

const ORDER = ["help-guide.js", "data.js", "asof.js", "loads.js", "mssm-inline-1.js", "timeline.js", "recall_codes.js", "faers.js", "mssm-inline-2.js"];
const AT = "2026-11-28T14:02:00";
const src = (file: FileSource["file"], mode: FileSource["mode"], snapshotDate = "2026-11-26"): FileSource => ({
  file,
  label: file,
  mode,
  at: mode === "live" ? AT : undefined,
  snapshotDate,
});
const ALL_SNAP: FileSource[] = (["data.js", "asof.js", "loads.js", "timeline.js", "recall_codes.js", "faers.js"] as const).map((f) => src(f, "snapshot"));

describe("design E bridge (A046)", () => {
  test("snapshot only: every script loads, in design E's order", () => {
    expect(scriptsToLoad(ORDER, ALL_SNAP, {})).toEqual(ORDER);
  });

  test("a live file is not loaded; the rest keep their order", () => {
    const sources = ALL_SNAP.map((s) => (s.file === "data.js" || s.file === "loads.js" ? src(s.file, "live") : s));
    const globals = { RECALLS: "[]", SIGNALS: "[]", LOADS: "[]", GRAPH: "{}" };
    expect(scriptsToLoad(ORDER, sources, globals)).toEqual(ORDER.filter((f) => f !== "data.js" && f !== "loads.js"));
  });

  test("a live file missing one of its globals is still loaded from the snapshot", () => {
    const sources = ALL_SNAP.map((s) => (s.file === "loads.js" ? src(s.file, "live") : s));
    expect(scriptsToLoad(ORDER, sources, { LOADS: "[]" })).toContain("loads.js");
  });

  test("chip text per screen: live, snapshot, mixed (labels + numbers, at most 6 words)", () => {
    const live = ALL_SNAP.map((s) => (s.file === "data.js" || s.file === "loads.js" ? src(s.file, "live") : s));
    expect(chipText(live, "cost")).toMatchObject({ text: "Live · Foundry 14:02", tone: "live" });
    expect(chipText(ALL_SNAP, "recalls")).toMatchObject({ text: "Snapshot · 26 Nov", tone: "snapshot" });
    expect(chipText(live, "overview")).toMatchObject({ text: "Live 2 of 3 files · 14:02", tone: "mixed" });
    for (const s of ["overview", "recalls", "signals", "changes", "cost", "sources", "help", "report", "drug", "timeline"]) {
      for (const past of [false, true]) {
        expect(chipText(live, s, { past }).text.split(" ").filter((w) => w !== "·").length).toBeLessThanOrEqual(6);
      }
    }
    expect(sourceLine(src("faers.js", "snapshot", "2026-11-28"))).toBe("Snapshot · 28 Nov");
    expect(dayMon("2026-11-05")).toBe("5 Nov");
  });

  test("R3 / Q5-08: Changes and Sources are not 'Live' while they read snapshot files or tables", () => {
    const live = ALL_SNAP.map((s) => (s.file === "data.js" || s.file === "loads.js" ? src(s.file, "live") : s));
    expect(chipText(live, "changes").tone).toBe("mixed"); // asof.js is a snapshot
    expect(chipText(live, "sources", { tablesDate: "2026-11-28" })).toMatchObject({ text: "Live 1 of 2 files · 14:02", tone: "mixed" });
    expect(chipText(live, "sources").lines.map((l) => l.label)).toContain("Source table");
    expect(chipText(live, "help")).toMatchObject({ text: "Help · no data", tone: "none" });
  });

  test("past view: the chip follows the history files, not today's live pull", () => {
    const live = ALL_SNAP.map((s) => (s.file === "data.js" || s.file === "loads.js" ? src(s.file, "live") : s));
    expect(chipText(live, "recalls", { past: true })).toMatchObject({ text: "Snapshot · 26 Nov", tone: "snapshot" });
    expect(chipText(live, "overview", { past: true }).tone).toBe("snapshot");
    expect(chipText(live, "cost", { past: true }).tone).toBe("live"); // loads are dated, so past cost is still live
  });

  test("loading: snapshot shown while the live read runs", () => {
    const loading = ALL_SNAP.map((s) => (s.file === "loads.js" ? { ...s, mode: "loading" as const } : s));
    expect(chipText(loading, "cost")).toMatchObject({ text: "Snapshot · loading live", tone: "snapshot" });
    expect(sourceLine({ ...ALL_SNAP[0], mode: "loading" })).toBe("Loading · Foundry");
  });
});

describe("sandboxed frame messages (R1)", () => {
  test("only well-formed frame messages pass", () => {
    expect(readFrameMsg({ mssm: 1, type: "hello" })).toEqual({ type: "hello" });
    expect(readFrameMsg({ type: "hello" })).toBeNull();
    expect(readFrameMsg({ mssm: 1, type: "eval", code: "x" })).toBeNull();
    expect(readFrameMsg({ mssm: 1, type: "store", key: "E.read", value: "[]" })).toEqual({ type: "store", key: "E.read", value: "[]" });
    expect(readFrameMsg({ mssm: 1, type: "store", key: "E.read", value: null })).not.toBeNull();
    // the OSDK token keys and anything outside E.* are refused
    expect(readFrameMsg({ mssm: 1, type: "store", key: "@osdk/oauth : refresh_token", value: "x" })).toBeNull();
    expect(readFrameMsg({ mssm: 1, type: "store", key: "E.big", value: "x".repeat(20_001) })).toBeNull();
    expect(readFrameMsg({ mssm: 1, type: "decide", reqId: 3, id: "D-0788-2026", decision: "Affects stock" })).not.toBeNull();
    expect(readFrameMsg({ mssm: 1, type: "decide", reqId: 3, id: "semaglutide-optic-ischaemic-neuropathy", decision: "Watch" })).not.toBeNull();
    expect(readFrameMsg({ mssm: 1, type: "decide", reqId: 3, id: "D-0788-2026'); x", decision: "Affects stock" })).toBeNull();
    expect(readFrameMsg({ mssm: 1, type: "decide", reqId: 3, id: "D-0788-2026", decision: "Save for real" })).toBeNull();
    expect(readFrameMsg({ mssm: 1, type: "decide", reqId: 1.5, id: "D-0788-2026", decision: "Watch" })).toBeNull();
    expect(readFrameMsg({ mssm: 1, type: "nav", search: "?asof=2026-07-15", hash: "#recalls" })).not.toBeNull();
  });

  test("Q5-04: ?asof and #screen pass through to the frame and back to the parent URL, validated", () => {
    expect(frameSrc("/design-e/", "?asof=2026-07-15", "#recalls/D-0788-2026")).toBe("/design-e/index.html?asof=2026-07-15#recalls/D-0788-2026");
    expect(frameSrc("/design-e/", "?asof=<x>", "#\"><img>")).toBe("/design-e/index.html");
    expect(parentUrl("/app", { search: "?asof=2026-11-25", hash: "#cost" })).toBe("/app?asof=2026-11-25#cost");
    expect(parentUrl("/app", { search: "", hash: "" })).toBe("/app");
    expect(asofOf("?asof=2026-1-1")).toBeNull();
    expect(screenOf("#help/faq-times")).toBe("help");
    expect(screenOf("")).toBe("overview");
  });

  test("chip for a nav: past = asof before today", () => {
    const live = ALL_SNAP.map((s) => (s.file === "data.js" ? src(s.file, "live") : s));
    expect(chipFor(live, { search: "?asof=2026-11-01", hash: "#recalls" }, "2026-11-28").tone).toBe("snapshot");
    expect(chipFor(live, { search: "", hash: "#recalls" }, "2026-11-28").tone).toBe("mixed");
  });

  test("store snapshot keeps E.* keys only", () => {
    const m = new Map([["E.read", "[1]"], ["@osdk/oauth/token", "secret"], ["E.decided", "{}"]]);
    const st = { length: m.size, key: (i: number) => [...m.keys()][i] ?? null, getItem: (k: string) => m.get(k) ?? null };
    expect(storeSnapshot(st)).toEqual({ "E.read": "[1]", "E.decided": "{}" });
  });

  test("local day", () => {
    expect(localDay(new Date(2026, 10, 28, 23, 59))).toBe("2026-11-28");
  });
});

describe("payload dataset contract (key, json, rows_hint, built_from)", () => {
  const snap = { FA: { weeks: [], drugs: {} }, TL: { unit: "month", periods: [] } };
  test("good rows map to their files; unknown keys are ignored", () => {
    const { entries, problems } = parsePayload(
      [
        { key: "FA", json: '{"weeks":["2026-01-05"],"drugs":{},"extra":1}', built_from: "ontology_faers_drug_weekly" },
        { key: "OTHER", json: "{}" },
      ],
      snap,
    );
    expect(problems).toEqual([]);
    expect(entries.map((e) => [e.file, e.global, e.builtFrom])).toEqual([["faers.js", "FA", "ontology_faers_drug_weekly"]]);
  });
  test("bad JSON or a changed shape is refused (the snapshot is used)", () => {
    const { entries, problems } = parsePayload(
      [
        { key: "FA", json: "{not json" },
        { key: "TL", json: '{"unit":"month"}' },
      ],
      snap,
    );
    expect(entries).toEqual([]);
    expect(problems).toHaveLength(2);
    expect(sameShape([], [1])).toBe(true);
    expect(sameShape({}, [1])).toBe(false);
  });
  test("R14: RCODES is checked by the shape of its values, not by how many recalls are open", () => {
    const snapR = { "D-1-2020": { lots: "a", ndc: [] }, "D-2-2020": { lots: "b", ndc: ["x"] } };
    expect(sameShape({ "D-9-2026": { lots: "c", ndc: [] } }, snapR)).toBe(true); // 1 key, different ids
    expect(sameShape({}, snapR)).toBe(true); // no open recalls
    expect(sameShape({ "D-9-2026": { lots: "c" } }, snapR)).toBe(false); // ndc missing
    expect(isRcodes({ weeks: [], drugs: {} })).toBe(false);
  });
});

describe("practice decisions (validate only)", () => {
  test("button text -> kind", () => {
    expect(kindOf("Affects stock")).toBe("recall");
    expect(kindOf("Can't tell yet")).toBe("recall");
    expect(kindOf("To committee")).toBe("signal");
    expect(kindOf("Delete")).toBeNull();
  });
  test("validation responses", () => {
    expect(readValidation({ result: "VALID", submissionCriteria: [], parameters: {} }, "open case")).toEqual({ ok: true, step: "open case", label: "Valid" });
    expect(
      readValidation({ result: "INVALID", submissionCriteria: [{ result: "INVALID", configuredFailureMessage: "Case is already closed" }], parameters: {} }, "record assessment"),
    ).toEqual({ ok: false, step: "record assessment", label: "Invalid", reason: "Case is already closed" });
    expect(readValidation({ result: "INVALID", parameters: { state: { result: "INVALID", required: true } } }, "open case").reason).toBe("Parameter state invalid");
    expect(shortReason("one two three four five six seven")).toBe("one two three four five six…");
  });
  test("R21: assess then close shows the worst of the two checks", () => {
    const ok = { ok: true, step: "record assessment" as const, label: "Valid" };
    const bad = { ok: false, step: "close case" as const, label: "Invalid", reason: "Case is already closed" };
    expect(worstOf([ok, bad])).toEqual(bad);
    expect(worstOf([ok])).toEqual(ok);
  });
});
