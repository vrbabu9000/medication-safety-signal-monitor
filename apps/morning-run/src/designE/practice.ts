// Design E in the app (A046): design E's decision buttons -> the MSSM Case Actions, PRACTICE ONLY.
// Every call goes through src/cases/data.ts with { practice: true } = $validateOnly: Foundry checks the edit, saves nothing.
// There is deliberately no "save" path here.
import type { Client } from "@osdk/client";
import { assessSteps, loadCases, loadRxcuiByIngredient, openRecallCase, openSignalCase, recallVersion, type Recall, type Signal, signalVersion } from "@/cases/data";
import { type CaseView, openCaseFor, realCases } from "@/cases/rules";

/** Design E button text -> case assessment (ASSESSMENTS in cases/rules.ts). */
export const RECALL_DECISIONS: Record<string, string> = { "Affects stock": "affects_us", "No match": "not_us", "Can't tell yet": "cant_tell" };
export const SIGNAL_DECISIONS: Record<string, string> = { "No action": "dismissed", Watch: "watch", "To committee": "to_committee" };

export type PracticeKind = "recall" | "signal";
export const kindOf = (decision: string): PracticeKind | null =>
  decision in RECALL_DECISIONS ? "recall" : decision in SIGNAL_DECISIONS ? "signal" : null;

export type PracticeStep = "open case" | "record assessment" | "close case";
export type PracticeResult = { ok: boolean; step: PracticeStep; label: string; reason?: string };

type Criterion = { result?: string; configuredFailureMessage?: string };
type ParamCheck = { result?: string; required?: boolean };
type ValidateResponse = { result?: string; submissionCriteria?: Criterion[]; parameters?: Record<string, ParamCheck> };

/** Read a $validateOnly response: VALID, or INVALID with the first failing rule or parameter as the reason. */
export function readValidation(r: unknown, step: PracticeStep): PracticeResult {
  const v = (r ?? {}) as ValidateResponse;
  if (v.result === "VALID") {
    return { ok: true, step, label: "Valid" };
  }
  const crit = (v.submissionCriteria ?? []).find((c) => c.result && c.result !== "VALID");
  const param = Object.entries(v.parameters ?? {}).find(([, p]) => p.result && p.result !== "VALID");
  const reason = crit?.configuredFailureMessage ?? (param ? `Parameter ${param[0]} invalid` : (v.result ?? "No result"));
  return { ok: false, step, label: "Invalid", reason };
}

/** Short reason for the screen (copy rule C3: at most 6 words); the full text goes in the title. */
export const shortReason = (reason: string, words = 6): string => {
  const w = reason.trim().split(/\s+/);
  return w.length <= words ? reason.trim() : `${w.slice(0, words).join(" ")}…`;
};

export type PracticeContext = {
  client: Client;
  recalls: Map<string, Recall>;
  signals: Map<string, Signal>;
};

let casesP: Promise<CaseView[]> | null = null;
let rxP: Promise<Map<string, string>> | null = null;

/** Test hook: forget cached reads. */
export const resetPracticeCache = (): void => {
  casesP = null;
  rxP = null;
};

/** R21: assess then close = two validations; show the worst one (the first failure, else the assessment). */
export function worstOf(results: PracticeResult[]): PracticeResult {
  return results.find((r) => !r.ok) ?? results[0];
}

async function assessPractice(ctx: PracticeContext, c: CaseView, assessment: string, reason: string, version: string): Promise<PracticeResult> {
  const { r, closed } = await assessSteps(ctx.client, c, assessment, reason, version, { practice: true });
  const res = [readValidation(r, "record assessment")];
  if (closed !== undefined) {
    res.push(readValidation(closed, "close case"));
  }
  return worstOf(res);
}

/** Validate one design E decision against Foundry. Never applies an edit. */
export async function practiceDecision(ctx: PracticeContext, id: string, decision: string): Promise<PracticeResult> {
  const kind = kindOf(decision);
  if (!kind) {
    return { ok: false, step: "record assessment", label: "Invalid", reason: `Unknown decision ${decision}` };
  }
  const reason = `Design E practice · ${decision} (not saved)`;
  const mode = { practice: true } as const;
  try {
    // R4: the cached reads sit inside the try; a failed read is forgotten so the next click retries.
    casesP ??= loadCases(ctx.client).then(realCases);
    const cases = await casesP;
    if (kind === "recall") {
      const r = ctx.recalls.get(id);
      if (!r) {
        return { ok: false, step: "open case", label: "No live record", reason: `Recall ${id} not in the live Ontology pull` };
      }
      const open = openCaseFor(cases, id);
      if (open) {
        return await assessPractice(ctx, open, RECALL_DECISIONS[decision], reason, recallVersion(r));
      }
      rxP ??= loadRxcuiByIngredient(ctx.client);
      return readValidation(await openRecallCase(ctx.client, r, await rxP, reason, cases, mode), "open case");
    }
    const s = ctx.signals.get(id);
    if (!s) {
      return { ok: false, step: "open case", label: "No live record", reason: `Signal ${id} not in the live Ontology pull` };
    }
    const open = openCaseFor(cases, String(s.signalKey));
    if (open) {
      return await assessPractice(ctx, open, SIGNAL_DECISIONS[decision], reason, signalVersion(s));
    }
    return readValidation(await openSignalCase(ctx.client, s, reason, cases, mode), "open case");
  } catch (e) {
    casesP = null;
    rxP = null;
    return { ok: false, step: "open case", label: "Check failed", reason: String(e instanceof Error ? e.message : e) };
  }
}
