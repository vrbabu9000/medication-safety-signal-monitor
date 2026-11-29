import type { Client } from "@osdk/client";
import { beforeEach, describe, expect, test, vi } from "vitest";

// Every Foundry call is mocked: these tests never reach Foundry, and the real module only ever validates.
const m = vi.hoisted(() => ({
  loadCases: vi.fn(),
  openSignalCase: vi.fn(),
  assessSteps: vi.fn(),
}));
vi.mock("@/cases/data", () => ({
  loadCases: m.loadCases,
  openSignalCase: m.openSignalCase,
  assessSteps: m.assessSteps,
  openRecallCase: vi.fn(),
  loadRxcuiByIngredient: vi.fn(),
  recallVersion: () => "v",
  signalVersion: () => "v",
}));
vi.mock("@/cases/rules", () => ({
  realCases: (x: unknown) => x,
  openCaseFor: (cases: { subject: string }[], key: string) => cases.find((c) => c.subject === key),
}));

import { practiceDecision, resetPracticeCache } from "./practice";

const ctx = {
  client: {} as Client,
  recalls: new Map(),
  signals: new Map([["semaglutide-naion", { signalKey: "semaglutide-naion" } as never]]),
};

describe("practice decisions (R4, R21)", () => {
  beforeEach(() => {
    resetPracticeCache();
    vi.clearAllMocks();
  });

  test("R4: a failed case read is not cached; the next click retries", async () => {
    m.loadCases.mockRejectedValueOnce(new Error("401")).mockResolvedValueOnce([]);
    m.openSignalCase.mockResolvedValue({ result: "VALID" });
    const first = await practiceDecision(ctx, "semaglutide-naion", "Watch");
    expect(first).toMatchObject({ ok: false, label: "Check failed" });
    const second = await practiceDecision(ctx, "semaglutide-naion", "Watch");
    expect(second).toMatchObject({ ok: true, step: "open case" });
    expect(m.loadCases).toHaveBeenCalledTimes(2);
  });

  test("R21: an open case that is assessed then closed shows a failing close", async () => {
    m.loadCases.mockResolvedValue([{ subject: "semaglutide-naion" }]);
    m.assessSteps.mockResolvedValue({ r: { result: "VALID" }, closed: { result: "INVALID", submissionCriteria: [{ result: "INVALID", configuredFailureMessage: "Case is already closed" }] } });
    const r = await practiceDecision(ctx, "semaglutide-naion", "No action");
    expect(r).toMatchObject({ ok: false, step: "close case", reason: "Case is already closed" });
    expect(m.assessSteps.mock.calls[0][5]).toEqual({ practice: true }); // validate only
  });
});
