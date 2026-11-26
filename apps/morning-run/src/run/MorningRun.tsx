// Morning Run (D056 v2.1): scan list → one evidence-open card at a time → one decision with a reason → finish (P&T packet).
// Zero navigation clicks; each decision is a deliberate key or click plus a reason (her audit trail). 10-second undo.
import { createMssmTriageDecision } from "@mssm-morning-run/sdk";
import { useOsdkClient } from "@osdk/react";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { decide, type Item, REASONS, RECALL_CHOICES, type Run, SIGNAL_CHOICES } from "./data";
import { track } from "./queryLog";

type Done = { item: Item; decision: string; label: string; reason: string; status: "pending" | "sent" | "failed" | "undone"; detail?: string };
const UNDO_MS = 10_000;
const FDA_RECALL = (n: string) => `https://api.fda.gov/drug/enforcement.json?search=recall_number:%22${encodeURIComponent(n)}%22`;
const SEV_WORD = { red: "Critical", amber: "Review", grey: "Low" } as const;

function Dot({ s }: { s: Item["severity"] }): React.ReactElement {
  return <span className={`dot dot-${s}`} aria-hidden="true" />;
}

function Scan({ run, onStart, filter }: { run: Run; onStart: () => void; filter: string }): React.ReactElement {
  const shown = run.items.filter((i) => !filter || title(i).toLowerCase().includes(filter.toLowerCase()));
  const sy = run.sinceYesterday;
  const count = (t: string) => sy.filter((c) => String(c.entityType) === t).length;
  return (
    <div className="scan">
      <h2>{run.items.length} items need you</h2>
      <p className="muted">
        {run.items.filter((i) => i.severity === "red").length} critical · {run.items.filter((i) => i.kind === "recall").length} recalls on products we hold ·{" "}
        {run.items.filter((i) => i.kind === "signal").length} strong signals (budget {run.backlog.budget} a day; backlog {run.backlog.strong - run.backlog.done} of {run.backlog.strong})
      </p>
      <p className="since">
        <b>Since yesterday:</b> {count("recall")} recall changes · {count("label")} new label versions · {count("signal")} signal changes
      </p>
      <ol className="scanlist">
        {shown.map((i) => (
          <li key={i.key}>
            <Dot s={i.severity} /> <span className="sev">{SEV_WORD[i.severity]}</span> <b>{title(i)}</b> <span className="muted">· {i.why}</span>
          </li>
        ))}
        {run.batch.length > 0 && (
          <li>
            <Dot s="grey" /> <span className="sev">Batch</span> <b>{run.batch.length} recalls for our ingredients match none of our products</b>{" "}
            <span className="muted">· one card at the end ({run.couldntTell.length} more could not be read: never batched)</span>
          </li>
        )}
      </ol>
      <button className="primary" onClick={onStart} autoFocus>
        Start (Enter)
      </button>
    </div>
  );
}

export function title(i: Item): string {
  return i.kind === "recall"
    ? `${i.recall.recallNumber} · ${String(i.recall.productDescription ?? "").split(/[,;]/)[0].slice(0, 60)}`
    : String(i.signal.displayName);
}

function Evidence({ item }: { item: Item }): React.ReactElement {
  if (item.kind === "recall") {
    const r = item.recall;
    return (
      <dl className="ev">
        <dt>Recall</dt>
        <dd>
          {r.recallNumber} · {r.classification} · {r.status} · {r.recallingFirm} · reported {String(r.reportDate ?? "").slice(0, 10)}
        </dd>
        <dt>Reason</dt>
        <dd>{r.reasonForRecall}</dd>
        <dt>Product</dt>
        <dd className="clip">{r.productDescription}</dd>
        <dt>Lots / codes</dt>
        <dd className="clip">{r.codeInfo}</dd>
        <dt>Source</dt>
        <dd>
          openFDA enforcement record{" "}
          <a href={FDA_RECALL(String(r.recallNumber))} target="_blank" rel="noreferrer">
            ↗
          </a>{" "}
          · as of {String(r.sourceLastUpdated ?? "").slice(0, 10)}
        </dd>
        <dt>How sure</dt>
        <dd>
          Matches {String(r.nMatchedProducts)} of our products by NDC in the recall text · <b>stock not checked</b> (we have no inventory data)
        </dd>
        <dt>Left out</dt>
        <dd>Nothing for this item</dd>
      </dl>
    );
  }
  const s = item.signal;
  const prr = Number(s.prr ?? 0);
  const low = Number(s.prrCiLow ?? 0);
  return (
    <dl className="ev">
      <dt>Strength</dt>
      <dd>
        Reported <b>{prr.toFixed(1)}×</b> more often than expected · cautious estimate (95% low) <b>{low.toFixed(1)}×</b> · {String(s.aDrugReaction)} reports with this
        drug and reaction, of {String(s.nDrugCases)} reports for {s.ingredientName}
      </dd>
      <dt>Label check</dt>
      <dd>
        {s.labelStatus === "not_in_label" ? "Searched and not found" : String(s.labelStatus)} in {String(s.nReferenceLabels)} reference label(s) ({String(s.labelCheck)}); AI read{" "}
        {String(s.aiLabelsChecked ?? 0)} of them
      </dd>
      <dt>Outlier check</dt>
      <dd>
        <OutlierBadges s={s} />
      </dd>
      <dt>Caution</dt>
      <dd>{s.caution ? String(s.caution) : "None"}</dd>
      <dt>Source</dt>
      <dd>
        {String(s.window)} · rule {String(s.rule)}
      </dd>
      <dt>Left out</dt>
      <dd>
        {Number(s.aMassReports ?? 0) > 0 ? `${String(s.aMassReports)} mass reports (30+ drugs) not counted · rule D023 v2` : "Nothing for this item"}
      </dd>
    </dl>
  );
}

// D052 outlier flags in the officer's words. Every badge pairs colour with a word (D056).
const FLAG_WORDS: Record<string, { word: string; why: string }> = {
  few_reports: { word: "Few reports", why: "4 or fewer reports: the number can swing a lot with one more report" },
  prr_unstable_small_c: { word: "Ratio unstable", why: "2 or fewer other drugs report this reaction, so the 'times more often' figure is inflated" },
  single_source_cluster: { word: "One sender", why: "One company sent most of these reports (a batch, not independent cases); shown, not ranked" },
};

function OutlierBadges({ s }: { s: Record<string, unknown> }): React.ReactElement {
  const flags = String(s.outlierFlags ?? "").split(",").filter(Boolean);
  const ic025 = s.ic025 == null ? null : Number(s.ic025);
  const share = s.topSenderShare == null ? null : Number(s.topSenderShare);
  if (s.outlierFlags === undefined) return <span className="muted">Not loaded yet (Signal object type lacks the D052 properties)</span>;
  return (
    <span className="badges">
      {flags.length === 0 && <span className="badge ok">✓ No outlier flags</span>}
      {flags.map((f) => (
        <span key={f} className="badge warn" title={FLAG_WORDS[f]?.why ?? f}>
          ⚠ {FLAG_WORDS[f]?.word ?? f}
        </span>
      ))}
      {ic025 != null && (
        <span className="muted">
          {" "}· small-count-safe score IC025 <b>{ic025.toFixed(2)}</b> ({ic025 > 0 ? "above zero: unlikely to be chance, even allowing for small counts" : "not above zero: could be chance"})
        </span>
      )}
      {share != null && Boolean(s.topSender) && (
        <span className="muted">
          {" "}· top sender {String(s.topSender)} = {Math.round(share * 100)}% of reports
          {share >= 0.5 && s.senderLift != null && Number(s.senderLift) < 3 && " (about its usual share for this drug, so not a cluster)"}
        </span>
      )}
      {flags.map((f) => (FLAG_WORDS[f] ? <span key={f + "w"} className="flagwhy">{FLAG_WORDS[f].why}</span> : null))}
    </span>
  );
}

function Card({ item, n, total, practice, onDecide, onSkip }: {
  item: Item; n: number; total: number; practice: boolean;
  onDecide: (value: string, label: string, reason: string) => void; onSkip: () => void;
}): React.ReactElement {
  const [choice, setChoice] = useState<{ value: string; label: string } | null>(null);
  const choices = item.kind === "recall" ? RECALL_CHOICES : SIGNAL_CHOICES;
  useEffect(() => setChoice(null), [item.key]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      const c = choices.find((x) => x.key === e.key.toLowerCase());
      if (c) setChoice({ value: c.value, label: c.label });
      if (e.key.toLowerCase() === "s" && item.severity !== "red") onSkip();
      const idx = Number(e.key) - 1;
      const reasons = choice ? REASONS[`${item.kind}:${choice.value}`] : [];
      if (choice && idx >= 0 && idx < reasons.length) onDecide(choice.value, choice.label, reasons[idx]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [choices, choice, item, onDecide, onSkip]);
  return (
    <div className={`card sev-${item.severity}`}>
      <div className="cardhead">
        <span>
          <Dot s={item.severity} /> {SEV_WORD[item.severity]} · {n} of {total}
        </span>
        <span className="muted">{practice ? "Practice mode: decisions are checked, not saved" : "Decisions are saved"}</span>
      </div>
      <p className="why">
        <b>Why you're seeing this:</b> {item.why}
      </p>
      {item.last && (
        <p className="prev">
          You: <b>{item.last.decision}</b> on {String(item.last.decidedAt).slice(0, 10)} ("{item.last.rationale}") → since then:{" "}
          {item.changes.map((c) => `${c.change} ${c.detail ?? ""}`).join("; ")}
        </p>
      )}
      <h3>{title(item)}</h3>
      <Evidence item={item} />
      <div className="decide">
        <b>Decide</b>
        {choices.map((c) => (
          <button key={c.key} className={choice?.value === c.value ? "on" : ""} onClick={() => setChoice({ value: c.value, label: c.label })}>
            [{c.key.toUpperCase()}] {c.label}
          </button>
        ))}
        {item.severity !== "red" ? (
          <button className="ghost" onClick={onSkip}>
            [S] Tomorrow
          </button>
        ) : (
          <span className="muted">No snooze on critical items</span>
        )}
      </div>
      {choice && (
        <div className="reasons">
          Reason (required, confirms):{" "}
          {REASONS[`${item.kind}:${choice.value}`].map((r, i) => (
            <button key={r} onClick={() => onDecide(choice.value, choice.label, r)}>
              {i + 1} · {r}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function BatchCard({ run, practice, onDone }: { run: Run; practice: boolean; onDone: (msg: string) => void }): React.ReactElement {
  const client = useOsdkClient();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const clear = async () => {
    setBusy(true);
    const params = run.batch.map((r) => ({
      subjectType: "recall", subjectKey: String(r.recallNumber), evaluationId: "recall_batch_v1", decision: "dismissed",
      rationale: `Batch: none of our products match (${run.batch.length} recalls, snapshot ${new Date().toISOString().slice(0, 10)})`,
    }));
    try {
      if (practice) {
        // batchApplyAction has no validate-only mode: practice checks the first one only, and saves nothing.
        await track("batch decision (validate one)", () => client(createMssmTriageDecision).applyAction(params[0], { $validateOnly: true }));
        onDone(`Practice: 1 sample "not us" decision checked by Foundry (VALID); the batch of ${run.batch.length} was not saved`);
      } else {
        await track("batch decision (saved)", () => client(createMssmTriageDecision).batchApplyAction(params));
        onDone(`${run.batch.length} recalls marked "not us" with the list saved in each reason`);
      }
    } catch (e) {
      onDone(`Batch failed: ${String(e).slice(0, 120)}`);
    }
    setBusy(false);
  };
  return (
    <div className="card sev-grey">
      <div className="cardhead">
        <span>
          <Dot s="grey" /> Batch · last card
        </span>
      </div>
      <h3>{run.batch.length} active recalls for our ingredients match none of our products</h3>
      <p>
        Stop rules applied: never Class I, never a recall whose NDC we could not read ({run.couldntTell.length} held back: review them one by one, not here).
      </p>
      <button className="ghost" onClick={() => setOpen(!open)}>
        {open ? "Hide" : "Show"} the list
      </button>
      {open && (
        <ul className="batchlist">
          {run.batch.map((r) => (
            <li key={String(r.recallNumber)}>
              {r.recallNumber} · {r.classification} · {r.recallingFirm} · {String(r.productDescription ?? "").slice(0, 70)}
            </li>
          ))}
        </ul>
      )}
      <div className="decide">
        <button disabled={busy} onClick={clear}>
          Mark all "not us"
        </button>
      </div>
    </div>
  );
}

function Finish({ done, run, notes }: { done: Done[]; run: Run; notes: string[] }): React.ReactElement {
  const kept = done.filter((d) => d.status !== "undone");
  const esc = kept.filter((d) => d.decision === "escalated");
  return (
    <div className="finish">
      <h2>Done.</h2>
      <p>
        {kept.length} decided · {esc.length} escalated · {kept.filter((d) => d.decision === "dismissed").length} not us / dismissed ·{" "}
        {kept.filter((d) => d.decision === "monitoring").length} monitor · {kept.filter((d) => d.status === "failed").length} failed
      </p>
      {notes.map((n) => (
        <p key={n} className="muted">
          {n}
        </p>
      ))}
      <p className="muted">
        Tomorrow: signal backlog {run.backlog.strong - run.backlog.done - kept.filter((d) => d.item.kind === "signal").length} strong left.
      </p>
      {esc.length > 0 && (
        <div className="packet">
          <h3>P&amp;T packet</h3>
          <ol>
            {esc.map((d) => (
              <li key={d.item.key}>
                <b>{title(d.item)}</b> · {d.reason} · {d.item.why}
                {d.item.kind === "recall" ? ` · source: openFDA ${d.item.recall.recallNumber}` : ` · source: ${String(d.item.signal.window)}, rule ${String(d.item.signal.rule)}`}
              </li>
            ))}
          </ol>
          <button onClick={() => window.print()}>Print packet</button>
        </div>
      )}
    </div>
  );
}

export function MorningRun({ run, practice, filter }: { run: Run; practice: boolean; filter: string }): React.ReactElement {
  const client = useOsdkClient();
  const [stage, setStage] = useState<"scan" | "run" | "batch" | "finish">("scan");
  const [idx, setIdx] = useState(0);
  const [done, setDone] = useState<Done[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const timers = useRef(new Map<string, number>());
  const queue = useMemo(() => run.items.filter((i) => !filter || title(i).toLowerCase().includes(filter.toLowerCase())), [run, filter]);

  const next = useCallback(() => {
    if (idx + 1 < queue.length) setIdx(idx + 1);
    else setStage(run.batch.length ? "batch" : "finish");
  }, [idx, queue.length, run.batch.length]);

  const send = useCallback(
    async (d: Done) => {
      const ev = d.item.kind === "signal" ? String(d.item.signal.evaluationId) : "recall_review_v1";
      try {
        const r = await decide(client, { kind: d.item.kind, key: d.item.key, evaluationId: ev }, d.decision, d.reason, practice);
        const res = (r as { result?: string } | undefined)?.result;
        setDone((all) => all.map((x) => (x.item.key === d.item.key ? { ...x, status: res === "INVALID" ? "failed" : "sent", detail: res } : x)));
      } catch (e) {
        setDone((all) => all.map((x) => (x.item.key === d.item.key ? { ...x, status: "failed", detail: String(e).slice(0, 120) } : x)));
      }
    },
    [client, practice],
  );

  const onDecide = useCallback(
    (decision: string, label: string, reason: string) => {
      const d: Done = { item: queue[idx], decision, label, reason, status: "pending" };
      setDone((all) => [...all.filter((x) => x.item.key !== d.item.key), d]);
      timers.current.set(d.item.key, window.setTimeout(() => void send(d), UNDO_MS));
      next();
    },
    [queue, idx, next, send],
  );

  const undo = (key: string) => {
    window.clearTimeout(timers.current.get(key));
    setDone((all) => all.map((x) => (x.item.key === key ? { ...x, status: "undone" } : x)));
    const i = queue.findIndex((q) => q.key === key);
    if (i >= 0) {
      setIdx(i);
      setStage("run");
    }
  };

  useEffect(() => {
    if (stage !== "scan") return;
    const onKey = (e: KeyboardEvent) => e.key === "Enter" && setStage(queue.length ? "run" : "batch");
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stage, queue.length]);

  const pending = done.filter((d) => d.status === "pending");
  return (
    <div className="runwrap">
      <aside className="rail" aria-label="Queue">
        {queue.map((q, i) => {
          const d = done.find((x) => x.item.key === q.key && x.status !== "undone");
          return (
            <button key={q.key} title={title(q)} className={i === idx && stage === "run" ? "cur" : ""} onClick={() => { setIdx(i); setStage("run"); }}>
              <Dot s={q.severity} /> {d ? "✓" : ""}
            </button>
          );
        })}
      </aside>
      <main className="stage">
        {stage === "scan" && <Scan run={run} filter={filter} onStart={() => setStage(queue.length ? "run" : "batch")} />}
        {stage === "run" && queue[idx] && (
          <Card item={queue[idx]} n={idx + 1} total={queue.length} practice={practice} onDecide={onDecide} onSkip={next} />
        )}
        {stage === "batch" && (
          <BatchCard run={run} practice={practice} onDone={(m) => { setNotes((n) => [...n, m]); setStage("finish"); }} />
        )}
        {stage === "finish" && <Finish done={done} run={run} notes={notes} />}
        {pending.length > 0 && (
          <div className="toast">
            {pending.map((p) => (
              <span key={p.item.key}>
                {p.label} · {p.reason} ({practice ? "check" : "save"} in 10 s) <button onClick={() => undo(p.item.key)}>Undo</button>
              </span>
            ))}
          </div>
        )}
        {done.some((d) => d.status === "failed") && (
          <div className="toast bad">
            {done.filter((d) => d.status === "failed").map((d) => (
              <span key={d.item.key}>
                Not accepted: {title(d.item)} · {d.detail}
              </span>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
