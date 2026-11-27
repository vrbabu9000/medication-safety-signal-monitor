import { describe, expect, test } from "vitest";
import {
  allowedActions,
  closeWarning,
  dueAt,
  homeGroups,
  isTestCase,
  realCases,
  median,
  monthReport,
  openCaseFor,
  reopenSuggestions,
  severityForRecall,
  stateAfterAssessment,
  tickDates,
  ticksDone,
  withoutCase,
  type CaseView,
} from "./rules";

const base = (over: Partial<CaseView>): CaseView => ({
  caseId: "c1",
  caseType: "recall",
  subjectKey: "D-1",
  title: "t",
  severity: "class_ii",
  state: "assessing",
  ...over,
});
const NOW = new Date("2026-11-26T12:00:00Z");

describe("due dates (our assumption)", () => {
  test("Class I = 1 day, signal = 30 days", () => {
    const opened = new Date("2026-11-01T00:00:00Z");
    expect(dueAt("class_i", opened)).toBe("2026-11-02T00:00:00.000Z");
    expect(dueAt("strong_signal", opened)).toBe("2026-12-01T00:00:00.000Z");
  });
  test("recall class to severity", () => {
    expect(severityForRecall("Class I")).toBe("class_i");
    expect(severityForRecall("Class II")).toBe("class_ii");
    expect(severityForRecall(undefined)).toBe("class_iii");
  });
});

describe("buttons per state", () => {
  test("tick only for recall cases in progress", () => {
    expect(allowedActions({ state: "in_progress", caseType: "recall" })).toContain("tick");
    expect(allowedActions({ state: "in_progress", caseType: "signal" })).not.toContain("tick");
  });
  test("closed cases can only be re-opened", () => {
    expect(allowedActions({ state: "closed", caseType: "recall" })).toEqual(["reopen"]);
  });
  test("assessing cases cannot be re-opened", () => {
    expect(allowedActions({ state: "assessing", caseType: "signal" })).not.toContain("reopen");
  });
});

describe("assessment -> state", () => {
  test("not us and dismissed need a Close after (2 calls)", () => {
    expect(stateAfterAssessment("not_us").thenClose).toBe(true);
    expect(stateAfterAssessment("dismissed").thenClose).toBe(true);
    expect(stateAfterAssessment("affects_us")).toEqual({ state: "in_progress", thenClose: false });
    expect(stateAfterAssessment("to_committee").state).toBe("waiting_committee");
  });
  test("unknown assessment throws", () => {
    expect(() => stateAfterAssessment("maybe")).toThrow();
  });
});

describe("one case per subject", () => {
  const cases = [base({ caseId: "a", subjectKey: "D-1", state: "closed" }), base({ caseId: "b", subjectKey: "D-2", state: "in_progress" })];
  test("closed case does not block a new one", () => {
    expect(openCaseFor(cases, "D-1")).toBeUndefined();
    expect(openCaseFor(cases, "D-2")?.caseId).toBe("b");
  });
  test("new = subjects with no case at all", () => {
    expect(withoutCase(["D-1", "D-2", "D-3"], (x) => x, cases)).toEqual(["D-3"]);
  });
});

describe("checklist tick keeps the other dates", () => {
  test("ticking 'notified' keeps 'pulled'", () => {
    const c = base({ pulledAt: "2026-11-20T09:00:00.000Z" });
    const d = tickDates(c, "notified", NOW);
    expect(d.pulledAt).toBe("2026-11-20T09:00:00.000Z");
    expect(d.notifiedAt).toBe(NOW.toISOString());
    expect(d.replacedAt).toBeUndefined();
    expect(ticksDone(d)).toBe(2);
  });
  test("close nudge for affects-us recall with missing ticks", () => {
    expect(closeWarning(base({ assessment: "affects_us", pulledAt: "x" }))).toMatch(/1 of 4/);
    expect(closeWarning(base({ assessment: "not_us" }))).toBeUndefined();
  });
});

describe("home groups", () => {
  test("overdue beats state; re-opened shown apart; closed hidden", () => {
    const g = homeGroups(
      [
        base({ caseId: "late", state: "in_progress", dueAt: "2026-11-20T00:00:00Z" }),
        base({ caseId: "re", state: "assessing", reopenReason: "new FDA update", dueAt: "2026-12-30T00:00:00Z" }),
        base({ caseId: "w", state: "watching", dueAt: "2026-01-01T00:00:00Z" }),
        base({ caseId: "done", state: "closed" }),
      ],
      NOW,
    );
    expect(g.overdue.map((c) => c.caseId)).toEqual(["late"]);
    expect(g.reopened.map((c) => c.caseId)).toEqual(["re"]);
    expect(g.watching.map((c) => c.caseId)).toEqual(["w"]); // watching is never overdue
    expect(Object.values(g).flat().map((c) => c.caseId)).not.toContain("done");
  });
});

describe("re-open suggestion", () => {
  test("only closed/watching cases whose version moved", () => {
    const cases = [
      base({ caseId: "a", state: "closed", dataVersion: "v1" }),
      base({ caseId: "b", state: "closed", dataVersion: "v2" }),
      base({ caseId: "c", state: "in_progress", dataVersion: "v1" }),
    ];
    const s = reopenSuggestions(cases, () => "v2");
    expect(s.map((x) => x.c.caseId)).toEqual(["a"]);
    expect(s[0]).toMatchObject({ seenVersion: "v1", currentVersion: "v2" });
  });
});

describe("monthly committee report", () => {
  test("counts, median days to close, links back to cases", () => {
    const cases = [
      base({ caseId: "r1", openedAt: "2026-11-02T00:00:00Z", closedAt: "2026-11-04T00:00:00Z", state: "closed", assessment: "affects_us" }),
      base({ caseId: "r2", openedAt: "2026-11-10T00:00:00Z", closedAt: "2026-11-11T00:00:00Z", state: "closed", assessment: "not_us" }),
      base({ caseId: "r3", openedAt: "2026-10-30T00:00:00Z", state: "in_progress", dueAt: "2026-11-06T00:00:00Z" }),
      base({ caseId: "s1", caseType: "signal", openedAt: "2026-11-05T00:00:00Z", assessment: "to_committee", committeeOutcome: "staff_alert", state: "watching" }),
    ];
    const r = monthReport(cases, "2026-11", NOW);
    expect(r.recallsOpened).toBe(2);
    expect(r.recallsAffectingUs).toBe(1);
    expect(r.recallsClosed).toBe(2);
    expect(r.medianDaysToClose).toBe(1.5);
    expect(r.signalsScreened).toBe(1);
    expect(r.signalsToCommittee).toBe(1);
    expect(r.committeeOutcomes).toEqual({ staff_alert: 1 });
    expect(r.overdueNow).toBe(1);
    expect(r.caseIds.sort()).toEqual(["r1", "r2", "s1"]);
  });
  test("median of nothing is undefined", () => {
    expect(median([])).toBeUndefined();
  });
});

describe("test cases are kept out of screens", () => {
  test("TEST- subject keys are test cases", () => {
    expect(isTestCase({ subjectKey: "TEST-C6-RECALL" })).toBe(true);
    expect(realCases([base({ subjectKey: "TEST-C6-RECALL" }), base({ subjectKey: "D-1" })]).map((c) => c.subjectKey)).toEqual(["D-1"]);
  });
});
