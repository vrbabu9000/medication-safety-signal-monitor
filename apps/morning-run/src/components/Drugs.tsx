// Drugs screen (route /drugs): FAERS reports per formulary drug, straight from Foundry's F-A1 datasets (read-only).
// Same rules as design E's Drugs tab (D069 v2). Reports, not proof: counts are for review, not evidence of cause.
import { useOsdkClient } from "@osdk/react";
import React, { useEffect, useMemo, useState } from "react";
import { DATASETS, loadDrugAnalytics } from "@/faers/data";
import { type Drug, type Profile, insight, pct, pctText, seriousPct, weeksIn } from "@/faers/rules";

type Result = Awaited<ReturnType<typeof loadDrugAnalytics>>;
type Win = "q1" | "all";
const n = (x: number) => x.toLocaleString("en-US");
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const dm = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const C = { ink: "#101828", ink2: "#475467", ink3: "#667085", line: "#E4E7EC", bar: "#84ADFF", spike: "#FDB022", batch: "#DC6803", accent: "#155EEF" };

function Weekly({ d, w }: { d: Drug; w: Win }): React.ReactElement {
  const weeks = weeksIn(d, w);
  const max = Math.max(1, ...weeks.map((x) => x.reports)); // scale to the shown weeks, so Q1 bars are readable
  const bw = 6;
  return (
    <svg width={Math.max(1, weeks.length) * (bw + 2)} height={34} role="img" aria-label={`Reports per week, ${d.drug}`}>
      {weeks.map((x, i) => {
        const h = Math.max(1, (x.reports / max) * 30);
        return (
          <rect key={x.week} x={i * (bw + 2)} y={32 - h} width={bw} height={h} fill={x.batch ? C.batch : x.spike ? C.spike : C.bar}>
            <title>{`${dm(x.week)} · ${n(x.reports)} reports${x.spike ? ` · ${x.x}× median${x.batch ? " · batch" : ""} · ${x.topSender} ${pctText(x.topPct)}` : ""}`}</title>
          </rect>
        );
      })}
    </svg>
  );
}

function Detail({ d, p, w }: { d: Drug; p: Profile; w: Win }): React.ReactElement {
  const r = p.reporters;
  const spikes = weeksIn(d, w).filter((x) => x.spike);
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 24, padding: "12px 16px 16px", background: "#F9FAFB", borderTop: `1px solid ${C.line}` }}>
      <div>
        <div style={{ fontWeight: 600, marginBottom: 6 }}>Who reported</div>
        <div>Health professional {pct(r.hcp, p.reports)}% · Consumer {pct(r.consumer, p.reports)}%</div>
        <div>Lawyer {pct(r.lawyer, p.reports)}% · Not stated {pct(r.notStated, p.reports)}%</div>
        <div style={{ color: C.ink3, marginTop: 4 }}>Event to FDA ≈ {p.lagMedianDays ?? "–"} d · US {p.usPct ?? "–"}%</div>
      </div>
      <div>
        <div style={{ fontWeight: 600, marginBottom: 6 }}>Reason for use</div>
        {p.indications.top.length ? p.indications.top.map(([t, c]) => <div key={t}>{t} · {n(c)}</div>) : <div style={{ color: C.ink3 }}>None stated</div>}
        <div style={{ color: C.ink3, marginTop: 4 }}>Unknown {pct(p.indications.unknown, p.indications.withRow)}% of reports with a reason</div>
      </div>
      <div>
        <div style={{ fontWeight: 600, marginBottom: 6 }}>Spike weeks · {spikes.length}</div>
        {spikes.length ? spikes.map((x) => (
          <div key={x.week}>{dm(x.week)} · {n(x.reports)} · {x.x}× · {x.topSender} {pctText(x.topPct)}{x.batch ? <b style={{ color: C.batch }}> · batch</b> : null}</div>
        )) : <div style={{ color: C.ink3 }}>None</div>}
      </div>
    </div>
  );
}

function Drugs(): React.ReactElement {
  const client = useOsdkClient();
  const [res, setRes] = useState<Result | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [win, setWin] = useState<Win>("all");
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    loadDrugAnalytics(client).then(setRes, (e) => setErr(String(e)));
  }, [client]);

  const tot = useMemo(() => (res ? res.drugs.reduce((a, d) => a + (d[win]?.reports ?? 0), 0) : 0), [res, win]);

  if (err) {
    return <pre style={{ color: "#B42318", padding: 16 }}>Could not read the Foundry datasets: {err}</pre>;
  }
  if (!res) {
    return <p style={{ padding: 16 }}>Reading FAERS analytics from Foundry…</p>;
  }
  const th: React.CSSProperties = { textAlign: "left", fontWeight: 500, color: C.ink3, fontSize: 12, padding: "8px 12px", borderBottom: `1px solid ${C.line}` };
  const td: React.CSSProperties = { padding: "10px 12px", borderBottom: `1px solid ${C.line}`, verticalAlign: "middle" };
  const num: React.CSSProperties = { ...td, textAlign: "right", fontVariantNumeric: "tabular-nums" };
  return (
    <div style={{ fontFamily: "Inter, system-ui, sans-serif", fontSize: 14, color: C.ink, padding: 24, maxWidth: 1280 }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
        <h1 style={{ fontSize: 22, margin: 0 }}>Drugs</h1>
        <span style={{ color: C.ink2 }}>FDA side-effect reports · {n(tot)} reports · {res.drugs.length} drugs</span>
        <span style={{ marginLeft: "auto", display: "inline-flex", border: `1px solid ${C.line}`, borderRadius: 8, overflow: "hidden" }} role="group" aria-label="Which FAERS files">
          {(["q1", "all"] as Win[]).map((w) => (
            <button key={w} type="button" aria-pressed={win === w} onClick={() => setWin(w)}
              style={{ border: 0, padding: "6px 14px", cursor: "pointer", background: win === w ? C.accent : "#fff", color: win === w ? "#fff" : C.ink2, font: "inherit" }}>
              {w === "q1" ? "Q1 2026 file" : "Q1 + Q2 2026"}
            </button>
          ))}
        </span>
      </div>
      <p style={{ color: C.ink3, margin: "6px 0 16px", fontSize: 13 }}>Reports, not proof · bars: <span style={{ color: C.spike }}>■</span> spike week (&gt; 3× usual) · <span style={{ color: C.batch }}>■</span> batch (one company ≥ 80%)</p>
      <table style={{ width: "100%", borderCollapse: "collapse", background: "#fff", border: `1px solid ${C.line}`, borderRadius: 8 }}>
        <thead>
          <tr>
            <th style={th}>Drug</th><th style={{ ...th, textAlign: "right" }}>Reports</th><th style={{ ...th, textAlign: "right" }}>≈ People</th>
            <th style={{ ...th, textAlign: "right" }}>Serious</th><th style={th}>Top company</th><th style={th}>Per week</th><th style={th}>Insight</th>
          </tr>
        </thead>
        <tbody>
          {res.drugs.map((d) => {
            const p = d[win];
            if (!p) {
              return null;
            }
            const isOpen = open === d.drug;
            return (
              <React.Fragment key={d.drug}>
                <tr onClick={() => setOpen(isOpen ? null : d.drug)} style={{ cursor: "pointer", background: isOpen ? "#EFF4FF" : undefined }} aria-expanded={isOpen}>
                  <td style={{ ...td, fontWeight: 600 }}>{cap(d.drug)}</td>
                  <td style={num}>{n(p.reports)}</td>
                  <td style={num}>{n(p.people)}</td>
                  <td style={num}>{seriousPct(p)}%</td>
                  <td style={td}>{p.topSender} <span style={{ color: (p.topSenderPct ?? 0) >= 50 ? C.batch : C.ink3 }}>{p.topSenderPct ?? "–"}%</span></td>
                  <td style={td}><Weekly d={d} w={win} /></td>
                  <td style={{ ...td, color: insight(d, win).startsWith("▲") ? C.batch : C.ink2 }}>{insight(d, win)}</td>
                </tr>
                {isOpen ? <tr><td colSpan={7} style={{ padding: 0 }}><Detail d={d} p={p} w={win} /></td></tr> : null}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>
      <p style={{ color: C.ink3, fontSize: 12, marginTop: 12 }}>
        Source: Foundry {DATASETS.weekly.name} ({res.rows.weekly} rows) + {DATASETS.profile.name} ({res.rows.profile} rows) · read in {res.ms} ms · FAERS Q1 + Q2 2026 · rules D069 v2
      </p>
    </div>
  );
}

export default Drugs;
