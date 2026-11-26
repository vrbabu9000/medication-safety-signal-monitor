// Run builder (D056 v2.1): which items go into today's Morning Run, in what order, and what stays out (and why).
// Order: 1 recalls matched to our products (Class I first) · 2 items you reviewed that changed since · 3 new strong signals,
// paced by a daily budget (amber only; red is never capped). Everything else is counted for the Left-out ledger.
import {
  createMssmTriageDecision,
  MssmChangeEvent,
  MssmRecall,
  MssmSignal,
  MssmSourceStatus,
  MssmTriageDecision,
} from "@mssm-morning-run/sdk";
import type { Client, Osdk } from "@osdk/client";
import { track } from "./queryLog";

export type Recall = Osdk.Instance<MssmRecall>;
export type Signal = Osdk.Instance<MssmSignal>;
export type Decision = Osdk.Instance<MssmTriageDecision>;
export type Change = Osdk.Instance<MssmChangeEvent>;
export type Source = Osdk.Instance<MssmSourceStatus>;

export type Severity = "red" | "amber" | "grey";
export type Item =
  | { kind: "recall"; key: string; severity: Severity; why: string; recall: Recall; last?: Decision; changes: Change[] }
  | { kind: "signal"; key: string; severity: Severity; why: string; signal: Signal; last?: Decision; changes: Change[] };

export type Run = {
  items: Item[];
  batch: Recall[]; // active recalls for our ingredients that match none of our products, safe to clear together
  couldntTell: Recall[]; // no NDC in the recall text: cannot be batched
  backlog: { strong: number; done: number; budget: number };
  sinceYesterday: Change[];
  sources: Source[];
  leftOut: { signalsByBucket: { bucket: string; ranked: number; total: number }[]; recallsActive: number; recallsMatched: number };
  decisions: Decision[];
};

export const DAILY_BUDGET = 5; // amber signals per morning (D056 v2.1); red items always join
const DAY = 24 * 3600 * 1000;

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

const toTime = (v: unknown): number => (v ? new Date(String(v)).getTime() : 0);

export async function loadRun(client: Client): Promise<Run> {
  const [recalls, decisions, changes, sources, strong] = await Promise.all([
    fetchAll("active recalls", (t) => client(MssmRecall).where({ isActive: true }).fetchPage({ $pageSize: 500, $nextPageToken: t })),
    fetchAll("your decisions", (t) => client(MssmTriageDecision).fetchPage({ $pageSize: 500, $nextPageToken: t })),
    fetchAll("changes, last 14 days", (t) =>
      client(MssmChangeEvent)
        .where({ eventDate: { $gte: new Date(Date.now() - 14 * DAY).toISOString().slice(0, 10) } })
        .fetchPage({ $pageSize: 500, $nextPageToken: t }),
    ),
    fetchAll("source status", (t) => client(MssmSourceStatus).fetchPage({ $pageSize: 50, $nextPageToken: t })),
    fetchAll("strong signals", (t) =>
      client(MssmSignal)
        .where({ isRanked: true, rankInBucket: { $lte: 3 } })
        .fetchPage({ $pageSize: 500, $nextPageToken: t }),
    ),
  ]);
  const [bySignalBucket, byRankedBucket] = await Promise.all([
    track("left out: signals by bucket", () => client(MssmSignal).aggregate({ $select: { $count: "unordered" }, $groupBy: { bucket: "exact" } }), (r) => r.length),
    track("left out: ranked by bucket", () => client(MssmSignal).where({ isRanked: true }).aggregate({ $select: { $count: "unordered" }, $groupBy: { bucket: "exact" } }), (r) => r.length),
  ]);

  // Latest decision per subject.
  const last = new Map<string, Decision>();
  for (const d of [...decisions].sort((a, b) => toTime(a.decidedAt) - toTime(b.decidedAt))) last.set(String(d.subjectKey), d);
  const changesFor = (key: string, after: number) => changes.filter((c) => String(c.entityKey) === key && toTime(c.detectedAt ?? c.eventDate) > after);

  const items: Item[] = [];
  // 1 · recalls matched to our products, not yet reviewed (or changed after review)
  const matched = recalls.filter((r) => Number(r.nMatchedProducts ?? 0) > 0);
  for (const r of matched) {
    const key = String(r.recallNumber);
    const d = last.get(key);
    const ch = d ? changesFor(key, toTime(d.decidedAt)) : [];
    if (d && ch.length === 0) continue;
    const classI = r.classification === "Class I";
    items.push({
      kind: "recall", key, recall: r, last: d, changes: ch, severity: classI ? "red" : "amber",
      why: `${classI ? "Class I (serious harm possible)" : String(r.classification ?? "")} recall on a product we hold${d ? " · changed since you reviewed it" : " · not reviewed"}`,
    });
  }
  // 2 + 3 · signals: reviewed-and-changed first, then new strong ones up to the budget
  const reviewedChanged: Item[] = [];
  const fresh: Item[] = [];
  for (const s of strong) {
    const key = String(s.signalKey);
    const d = last.get(key);
    const ch = d ? changesFor(key, toTime(d.decidedAt)) : [];
    if (d && ch.length === 0) continue;
    const item: Item = {
      kind: "signal", key, signal: s, last: d, changes: ch, severity: "amber",
      why: d ? `You decided "${d.decision}" on ${String(d.decidedAt).slice(0, 10)} · it changed since` : `New strong signal · not in the label · #${s.rankInBucket} for ${s.ingredientName}`,
    };
    (d ? reviewedChanged : fresh).push(item);
  }
  // D052: rank by IC025 (small-count safe) once the Signal object type carries it; PRR 95% low until then.
  const score = (s: Signal): number => {
    const ic = (s as unknown as Record<string, unknown>).ic025;
    return ic != null ? Number(ic) : Number(s.prrCiLow ?? 0);
  };
  fresh.sort((a, b) => (a.kind === "signal" && b.kind === "signal" ? score(b.signal) - score(a.signal) : 0));
  const sev = { red: 0, amber: 1, grey: 2 };
  items.sort((a, b) => sev[a.severity] - sev[b.severity]);
  items.push(...reviewedChanged, ...fresh.slice(0, DAILY_BUDGET));

  // Batch: unmatched active recalls. Stop rules: never Class I, never "couldn't read an NDC".
  const unmatched = recalls.filter((r) => Number(r.nMatchedProducts ?? 0) === 0 && !last.has(String(r.recallNumber)));
  const couldntTell = unmatched.filter((r) => r.classification === "Class I" || Number(r.nNdcsInText ?? 0) === 0);
  const batch = unmatched.filter((r) => !couldntTell.includes(r));

  const ranked = new Map(byRankedBucket.map((g) => [String(g.$group.bucket), g.$count]));
  return {
    items,
    batch,
    couldntTell,
    backlog: { strong: strong.length, done: strong.filter((s) => last.has(String(s.signalKey))).length, budget: DAILY_BUDGET },
    sinceYesterday: changes.filter((c) => toTime(c.detectedAt ?? c.eventDate) > Date.now() - DAY),
    sources,
    leftOut: {
      signalsByBucket: bySignalBucket.map((g) => ({ bucket: String(g.$group.bucket), total: g.$count, ranked: ranked.get(String(g.$group.bucket)) ?? 0 })),
      recallsActive: recalls.length,
      recallsMatched: matched.length,
    },
    decisions,
  };
}

// Decision words the existing Action accepts (Foundry checks them): reviewing / dismissed / escalated / monitoring.
export const RECALL_CHOICES = [
  { key: "a", label: "Affects us", value: "escalated" },
  { key: "n", label: "Not us", value: "dismissed" },
] as const;
export const SIGNAL_CHOICES = [
  { key: "d", label: "Dismiss", value: "dismissed" },
  { key: "m", label: "Monitor", value: "monitoring" },
  { key: "e", label: "Escalate", value: "escalated" },
] as const;
export const REASONS: Record<string, string[]> = {
  "recall:escalated": ["Lot in stock", "Product on formulary", "Needs pharmacy check"],
  "recall:dismissed": ["Not our NDC", "Not stocked", "Different lot"],
  "signal:dismissed": ["Known effect, other wording", "Too few reports", "One sender"],
  "signal:monitoring": ["Watch next quarter", "Rising", "Check with prescribers"],
  "signal:escalated": ["Take to P&T", "Serious outcomes", "FDA communication"],
};

// Practice mode (default ON): Foundry validates the decision but saves nothing. Off: the decision is saved (audit trail).
export async function decide(client: Client, item: { kind: "recall" | "signal"; key: string; evaluationId: string }, decision: string, rationale: string, practice: boolean) {
  return track(practice ? "decision (validate only)" : "decision (saved)", () =>
    client(createMssmTriageDecision).applyAction(
      { subjectType: item.kind, subjectKey: item.key, evaluationId: item.evaluationId, decision, rationale },
      practice ? { $validateOnly: true } : { $returnEdits: true },
    ),
  );
}
