// C5 (D060 v2, A031): pure case rules. No Foundry calls here, so every rule is unit-tested (rules.test.ts).
// Rules that Foundry's rule-based Actions cannot enforce (no if/then) live here and are applied by the app:
// due dates, which buttons a state allows, one open case per subject, the tick re-sending all 4 dates,
// "changed since you decided" (re-open suggestion), and the monthly committee roll-up (S7).

export type CaseType = "recall" | "signal";
export type CaseState = "assessing" | "in_progress" | "watching" | "waiting_committee" | "closed";
export type Severity = "class_i" | "class_ii" | "class_iii" | "strong_signal";
export type ChecklistStep = "pulled" | "notified" | "replaced" | "returned";
export type CaseAction = "assess" | "tick" | "committee" | "close" | "reopen";

/** Plain view of an MSSM Case (the OSDK object is mapped to this in data.ts). Dates are ISO strings. */
export type CaseView = {
  caseId: string;
  caseType: CaseType;
  subjectKey: string; // recall_number or signal_key
  title: string;
  severity: Severity;
  state: CaseState;
  assessment?: string;
  lastReason?: string;
  committeeOutcome?: string;
  dataVersion?: string;
  reopenReason?: string;
  rxcui?: string;
  ingredientName?: string;
  openedAt?: string;
  openedBy?: string;
  dueAt?: string;
  closedAt?: string;
  pulledAt?: string;
  notifiedAt?: string;
  replacedAt?: string;
  returnedAt?: string;
};

const DAY = 24 * 3600 * 1000;
const t = (iso?: string): number => (iso ? new Date(iso).getTime() : NaN);

// --- Due dates (OUR ASSUMPTION, to check with a pharmacist: Q-G / C-C) -------------------------------
export const DUE_DAYS: Record<Severity, number> = { class_i: 1, class_ii: 7, class_iii: 30, strong_signal: 30 };
export const DUE_RULE_LABEL = "Due dates are our assumption (Class I 1 day, II 7, III 30, signal 30), not a pharmacist rule yet";

export function dueAt(severity: Severity, openedAt: Date): string {
  return new Date(openedAt.getTime() + DUE_DAYS[severity] * DAY).toISOString();
}

export function severityForRecall(classification: string | undefined): Severity {
  if (classification === "Class I") {return "class_i";}
  if (classification === "Class II") {return "class_ii";}
  return "class_iii";
}

// --- Which buttons a state allows (Foundry does not enforce these) -----------------------------------
const ALLOWED: Record<CaseState, CaseAction[]> = {
  assessing: ["assess", "close"],
  in_progress: ["tick", "close"],
  watching: ["committee", "close", "reopen"],
  waiting_committee: ["committee", "close"],
  closed: ["reopen"],
};

export function allowedActions(c: Pick<CaseView, "state" | "caseType">): CaseAction[] {
  const a = ALLOWED[c.state] ?? [];
  // The checklist (pull / notify / replace / return) is for recall cases only.
  return c.caseType === "recall" ? a : a.filter((x) => x !== "tick");
}

export const ASSESSMENTS: Record<CaseType, string[]> = {
  recall: ["affects_us", "not_us", "cant_tell"],
  signal: ["dismissed", "watch", "to_committee"],
};

/** State after an assessment. "not_us" / "dismissed" need a Close call after (only Close stamps closed_at). */
export function stateAfterAssessment(assessment: string): { state: Exclude<CaseState, "closed">; thenClose: boolean } {
  switch (assessment) {
    case "affects_us":
      return { state: "in_progress", thenClose: false };
    case "cant_tell":
      return { state: "in_progress", thenClose: false };
    case "watch":
      return { state: "watching", thenClose: false };
    case "to_committee":
      return { state: "waiting_committee", thenClose: false };
    case "not_us":
    case "dismissed":
      return { state: "in_progress", thenClose: true };
    default:
      throw new Error(`Unknown assessment: ${assessment}`);
  }
}

// --- Test cases (C6) ----------------------------------------------------------------------------------
/** Test cases use subject keys starting with "TEST-". Screens and reports leave them out by default. */
export const TEST_PREFIX = "TEST-";
export const isTestCase = (c: Pick<CaseView, "subjectKey">): boolean => c.subjectKey.startsWith(TEST_PREFIX);
export const realCases = <T extends Pick<CaseView, "subjectKey">>(cases: T[]): T[] => cases.filter((c) => !isTestCase(c));

// --- One case per subject ------------------------------------------------------------------------------
/** The open case for a subject, if any. Foundry cannot enforce uniqueness, so the app checks before Open. */
export function openCaseFor(cases: CaseView[], subjectKey: string): CaseView | undefined {
  return cases.find((c) => c.subjectKey === subjectKey && c.state !== "closed");
}

/** Subjects with no case at all = the "new" rows on S2 (recalls) and S4 (signals). */
export function withoutCase<T>(subjects: T[], keyOf: (s: T) => string, cases: CaseView[]): T[] {
  const has = new Set(cases.map((c) => c.subjectKey));
  return subjects.filter((s) => !has.has(keyOf(s)));
}

// --- Checklist tick: the Action needs all 4 dates, or unticked steps would be blanked ------------------
export type ChecklistDates = Pick<CaseView, "pulledAt" | "notifiedAt" | "replacedAt" | "returnedAt">;
const STEP_FIELD: Record<ChecklistStep, keyof ChecklistDates> = {
  pulled: "pulledAt",
  notified: "notifiedAt",
  replaced: "replacedAt",
  returned: "returnedAt",
};

export function tickDates(c: ChecklistDates, step: ChecklistStep, at: Date): ChecklistDates {
  return {
    pulledAt: c.pulledAt,
    notifiedAt: c.notifiedAt,
    replacedAt: c.replacedAt,
    returnedAt: c.returnedAt,
    [STEP_FIELD[step]]: at.toISOString(),
  };
}

export function ticksDone(c: ChecklistDates): number {
  return [c.pulledAt, c.notifiedAt, c.replacedAt, c.returnedAt].filter(Boolean).length;
}

/** Close nudge (not a block): an "affects us" recall closed with fewer than 4 ticks needs a clear reason. */
export function closeWarning(c: CaseView): string | undefined {
  if (c.caseType === "recall" && c.assessment === "affects_us" && ticksDone(c) < 4) {
    return `Only ${ticksDone(c)} of 4 checklist steps ticked. Say why in the reason.`;
  }
  return undefined;
}

// --- Home (S1): open cases by group -------------------------------------------------------------------
export type HomeGroup = "overdue" | "reopened" | "assessing" | "in_progress" | "waiting_committee" | "watching";

export function isOverdue(c: CaseView, now: Date): boolean {
  return c.state !== "closed" && c.state !== "watching" && !!c.dueAt && t(c.dueAt) < now.getTime();
}

/** Each open case appears once, in its most urgent group (overdue > re-opened > its state). */
export function homeGroups(cases: CaseView[], now: Date): Record<HomeGroup, CaseView[]> {
  const g: Record<HomeGroup, CaseView[]> = { overdue: [], reopened: [], assessing: [], in_progress: [], waiting_committee: [], watching: [] };
  for (const c of cases) {
    if (c.state === "closed") {continue;}
    if (isOverdue(c, now)) {g.overdue.push(c);}
    else if (c.state === "assessing" && c.reopenReason) {g.reopened.push(c);}
    else {g[c.state].push(c);}
  }
  g.overdue.sort((a, b) => t(a.dueAt) - t(b.dueAt));
  return g;
}

// --- Re-open check (E10): the evidence moved since she decided ----------------------------------------
export type ReopenSuggestion = { c: CaseView; seenVersion: string; currentVersion: string };

/** Closed or watched cases whose subject's current data version differs from the one she decided on. */
export function reopenSuggestions(cases: CaseView[], currentVersion: (c: CaseView) => string | undefined): ReopenSuggestion[] {
  const out: ReopenSuggestion[] = [];
  for (const c of cases) {
    if (c.state !== "closed" && c.state !== "watching") {continue;}
    const now = currentVersion(c);
    if (now && c.dataVersion && now !== c.dataVersion) {out.push({ c, seenVersion: c.dataVersion, currentVersion: now });}
  }
  return out;
}

// --- Committee report (S7), one month ------------------------------------------------------------------
export type MonthReport = {
  month: string; // YYYY-MM
  recallsOpened: number;
  recallsAffectingUs: number;
  recallsClosed: number;
  medianDaysToClose?: number;
  signalsScreened: number;
  signalsToCommittee: number;
  committeeOutcomes: Record<string, number>;
  overdueNow: number;
  caseIds: string[]; // every number links back to its cases (trust rule)
};

const inMonth = (iso: string | undefined, month: string): boolean => !!iso && iso.slice(0, 7) === month;

export function median(xs: number[]): number | undefined {
  if (xs.length === 0) {return undefined;}
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export function monthReport(cases: CaseView[], month: string, now: Date): MonthReport {
  const recalls = cases.filter((c) => c.caseType === "recall");
  const signals = cases.filter((c) => c.caseType === "signal");
  const closedRecalls = recalls.filter((c) => inMonth(c.closedAt, month));
  const days = closedRecalls.filter((c) => c.openedAt).map((c) => Math.round(((t(c.closedAt) - t(c.openedAt)) / DAY) * 10) / 10);
  const touched = cases.filter((c) => inMonth(c.openedAt, month) || inMonth(c.closedAt, month));
  // The case has no committee date, so outcomes count signal cases opened or closed this month (assumption).
  const outcomes: Record<string, number> = {};
  for (const c of touched) {if (c.caseType === "signal" && c.committeeOutcome) {outcomes[c.committeeOutcome] = (outcomes[c.committeeOutcome] ?? 0) + 1;}}
  return {
    month,
    recallsOpened: recalls.filter((c) => inMonth(c.openedAt, month)).length,
    recallsAffectingUs: recalls.filter((c) => inMonth(c.openedAt, month) && c.assessment === "affects_us").length,
    recallsClosed: closedRecalls.length,
    medianDaysToClose: median(days),
    signalsScreened: signals.filter((c) => inMonth(c.openedAt, month)).length,
    signalsToCommittee: signals.filter((c) => inMonth(c.openedAt, month) && c.assessment === "to_committee").length,
    committeeOutcomes: outcomes,
    overdueNow: cases.filter((c) => isOverdue(c, now)).length,
    caseIds: touched.map((c) => c.caseId),
  };
}
