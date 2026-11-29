// C5 (D060 v2, A031): Foundry I/O for cases. Reads cases and their steps; wraps the 6 case Actions.
// Practice mode (default) = Foundry validates, saves nothing. Every call is timed in the Under-the-hood query log.
import {
  closeMssmCase,
  MssmCase,
  MssmDrug,
  MssmRecall,
  MssmSignal,
  MssmTriageDecision,
  openMssmCase,
  recordMssmCaseAssessment,
  recordMssmCaseCommitteeOutcome,
  reOpenMssmCase,
  tickMssmCaseChecklistStep,
} from "@mssm-morning-run/sdk";
import type { Client, Osdk } from "@osdk/client";
import { track } from "../run/queryLog";
import {
  type CaseState,
  type CaseType,
  type CaseView,
  type ChecklistStep,
  dueAt,
  openCaseFor,
  type Severity,
  severityForRecall,
  stateAfterAssessment,
  tickDates,
} from "./rules";

export type Recall = Osdk.Instance<MssmRecall>;
export type Signal = Osdk.Instance<MssmSignal>;
export type Step = Osdk.Instance<MssmTriageDecision>;

async function fetchAll<T>(name: string, page: (token?: string) => Promise<{ data: T[]; nextPageToken?: string }>): Promise<T[]> {
  const out: T[] = [];
  let token: string | undefined;
  do {
    const r = await track(name, () => page(token), (x) => x.data.length);
    out.push(...r.data);
    token = r.nextPageToken;
  } while (token);
  return out;
}

const iso = (v: unknown): string | undefined => (v == null || v === "" ? undefined : String(v));

export function toView(o: Osdk.Instance<MssmCase>): CaseView {
  const caseType = (o.caseType ?? "recall") as CaseType;
  return {
    caseId: o.caseId,
    caseType,
    subjectKey: String((caseType === "recall" ? o.recallNumber : o.signalKey) ?? ""),
    title: o.title ?? o.caseId,
    severity: (o.severity ?? "class_iii") as Severity,
    state: (o.state ?? "assessing") as CaseState,
    assessment: o.assessment,
    lastReason: o.lastReason,
    committeeOutcome: o.committeeOutcome,
    dataVersion: o.dataVersion,
    reopenReason: o.reopenReason,
    rxcui: o.rxcui,
    ingredientName: o.ingredientName,
    openedAt: iso(o.openedAt),
    openedBy: o.openedBy,
    dueAt: iso(o.dueAt),
    closedAt: iso(o.closedAt),
    pulledAt: iso(o.pulledAt),
    notifiedAt: iso(o.notifiedAt),
    replacedAt: iso(o.replacedAt),
    returnedAt: iso(o.returnedAt),
  };
}

// --- Reads ---------------------------------------------------------------------------------------------
export async function loadCases(client: Client): Promise<CaseView[]> {
  const rows = await fetchAll("cases", (t) => client(MssmCase).fetchPage({ $pageSize: 500, $nextPageToken: t }));
  return rows.map(toView);
}

/** Step history of one case, oldest first (each is a Triage Decision with subject_type = "case"). */
export async function loadSteps(client: Client, caseId: string): Promise<Step[]> {
  const rows = await fetchAll("case steps", (t) =>
    client(MssmTriageDecision).where({ subjectType: { $eq: "case" }, subjectKey: { $eq: caseId } }).fetchPage({ $pageSize: 200, $nextPageToken: t }),
  );
  return rows.sort((a, b) => String(a.decidedAt).localeCompare(String(b.decidedAt)));
}

/** Ingredient name (lower case) -> RxCUI, from the 13-drug formulary. Recalls carry the ingredient, not the RxCUI. */
export async function loadRxcuiByIngredient(client: Client): Promise<Map<string, string>> {
  const drugs = await fetchAll("drugs", (t) => client(MssmDrug).fetchPage({ $pageSize: 100, $nextPageToken: t }));
  return new Map(drugs.filter((d) => d.ingredientName && d.ingredientRxcui).map((d) => [String(d.ingredientName).toLowerCase(), String(d.ingredientRxcui)]));
}

/** Data version = what she saw. Recall: FDA report date (changes when FDA updates the record). Signal: evaluation id. */
export const recallVersion = (r: Recall): string => String(r.reportDate ?? r.sourceLastUpdated ?? "unknown");
export const signalVersion = (s: Signal): string => String(s.evaluationId ?? "unknown");

// --- Writes (the 6 case Actions) ---------------------------------------------------------------------------
export type Mode = { practice: boolean };
const opts = (m: Mode) => (m.practice ? ({ $validateOnly: true } as const) : ({ $returnEdits: true } as const));
const label = (name: string, m: Mode) => `${name} (${m.practice ? "validate only" : "saved"})`;

export class CaseRuleError extends Error {}

export async function openRecallCase(client: Client, r: Recall, rxcuiByIngredient: Map<string, string>, reason: string, cases: CaseView[], m: Mode) {
  const existing = openCaseFor(cases, String(r.recallNumber));
  if (existing) {throw new CaseRuleError(`This recall already has an open case (${existing.caseId}).`);}
  const ingredient = String(r.searchIngredient ?? "").toLowerCase();
  const severity = severityForRecall(r.classification);
  return track(label("open recall case", m), () =>
    client(openMssmCase).applyAction(
      {
        caseType: "recall",
        recallNumber: String(r.recallNumber),
        rxcui: rxcuiByIngredient.get(ingredient) ?? "unknown",
        ingredientName: ingredient || undefined,
        title: `${String(r.productDescription ?? r.recallNumber).slice(0, 80)} · ${r.classification ?? ""}`,
        severity,
        dataVersion: recallVersion(r),
        dueAt: dueAt(severity, new Date()),
        lastReason: reason,
      },
      opts(m),
    ),
  );
}

export async function openSignalCase(client: Client, s: Signal, reason: string, cases: CaseView[], m: Mode, faersQuarter?: string) {
  const existing = openCaseFor(cases, String(s.signalKey));
  if (existing) {throw new CaseRuleError(`This signal already has an open case (${existing.caseId}).`);}
  return track(label("open signal case", m), () =>
    client(openMssmCase).applyAction(
      {
        caseType: "signal",
        signalKey: String(s.signalKey),
        rxcui: String(s.ingredientRxcui ?? "unknown"),
        ingredientName: s.ingredientName,
        title: `${s.ingredientName ?? ""} · ${s.pt ?? ""}`,
        severity: "strong_signal",
        dataVersion: signalVersion(s),
        dueAt: dueAt("strong_signal", new Date()),
        faersQuarter,
        lastReason: reason,
      },
      opts(m),
    ),
  );
}

/** Record assessment. "Not us" / "Dismissed" then call Close (only Close stamps closed_at): 2 calls. */
/** Record an assessment and, when the rule says so, close the case next. Returns both results (R21). */
export async function assessSteps(client: Client, c: CaseView, assessment: string, reason: string, dataVersion: string, m: Mode) {
  const { state, thenClose } = stateAfterAssessment(assessment);
  const r = await track(label("record assessment", m), () =>
    client(recordMssmCaseAssessment).applyAction({ mssmCase: c.caseId, assessment, state, lastReason: reason, dataVersion }, opts(m)),
  );
  const closed = thenClose ? await close(client, c, reason, m) : undefined;
  return { r, closed };
}

export async function assess(client: Client, c: CaseView, assessment: string, reason: string, dataVersion: string, m: Mode) {
  return (await assessSteps(client, c, assessment, reason, dataVersion, m)).r;
}

export async function tick(client: Client, c: CaseView, step: ChecklistStep, reason: string, m: Mode, at = new Date()) {
  if (c.caseType !== "recall") {throw new CaseRuleError("The checklist is for recall cases only.");}
  const d = tickDates(c, step, at);
  return track(label(`tick ${step}`, m), () =>
    client(tickMssmCaseChecklistStep).applyAction({ mssmCase: c.caseId, lastReason: reason, ...d }, opts(m)),
  );
}

/** Committee outcome; state is watching or in_progress. To close after the committee, call close() next. */
export async function committee(client: Client, c: CaseView, outcome: string, state: "watching" | "in_progress", reason: string, m: Mode) {
  return track(label("committee outcome", m), () =>
    client(recordMssmCaseCommitteeOutcome).applyAction({ mssmCase: c.caseId, committeeOutcome: outcome, state, lastReason: reason }, opts(m)),
  );
}

export async function close(client: Client, c: CaseView, reason: string, m: Mode) {
  if (c.state === "closed") {throw new CaseRuleError("This case is already closed.");}
  return track(label("close case", m), () => client(closeMssmCase).applyAction({ mssmCase: c.caseId, lastReason: reason }, opts(m)));
}

export async function reopen(client: Client, c: CaseView, newVersion: string, reason: string, m: Mode) {
  if (c.state !== "closed" && c.state !== "watching") {throw new CaseRuleError("Only closed or watched cases can be re-opened.");}
  return track(label("re-open case", m), () =>
    client(reOpenMssmCase).applyAction({ mssmCase: c.caseId, dataVersion: newVersion, reopenReason: reason }, opts(m)),
  );
}
