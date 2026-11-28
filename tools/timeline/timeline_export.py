"""Timeline data for the design-E prototype: report counts over time per drug and per signal, recalls by month.

Inputs (read-only, all local; outputs of foundry/tools/local_run/run_local.py, same rules as the Foundry pipelines):
  foundry/tools/local_run/out/clean_faers_cases_current.jsonl   (one row per case, latest version, dup flags, fda_date)
  foundry/tools/local_run/out/clean_faers_drug_reaction.jsonl   (formulary suspect ingredient x reaction term per case)
  foundry/tools/local_run/out/clean_faers_case_reactions.jsonl  (every reaction term per case: needed for the "other drugs" cell)
  foundry/tools/local_run/out/ontology_recall_recalls.jsonl     (termination dates, for "open as of")
  docs/02-design-thinking/site-designs-v2/E-tool/data.js          (window.SIGNALS keys, window.RECALLS shown in the UI)
Output:
  docs/02-design-thinking/site-designs-v2/E-tool/timeline.js      (window.TL)
Run:  python3 -I tools/timeline/timeline_export.py

Counting rules are the ones ontology_signals.compute uses (D022, D023 v2):
  - a case = caseid in clean_faers_cases_current (latest version wins), dup_suppressed cases dropped;
  - reports listing >= 30 drugs (mass polypharmacy) left out of the primary population and counted separately;
  - a drug's report = a case with that ingredient as a suspect (PS/SS/I roles, concomitant never counts).
Time = fda_date (FDA receive date of the case's latest version). Event date is blank in ~58% of cases, so it is not used.
Design note: docs/04-architecture/timeline-data-v1.md
"""
import collections
import datetime
import json
import math
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT_DIR = ROOT / "foundry/tools/local_run/out"
E_TOOL = ROOT / "docs/02-design-thinking/site-designs-v2/E-tool"
MAX_DRUG_ROWS = 30  # same as ontology_signals.MAX_DRUG_ROWS
QUARTER_MONTHS = {"q1": ("01", "03"), "q2": ("04", "06"), "q3": ("07", "09"), "q4": ("10", "12")}


def rows(name):
    with open(OUT_DIR / name, encoding="utf-8") as f:
        for line in f:
            yield json.loads(line)


def js_array(src, name):
    m = re.search(r"window\." + name + r"=(\[.*?\]);?\n", src, re.S)
    return json.loads(m.group(1))


def slug(s):
    """data.js key style: 'semaglutide' + 'Optic ischaemic neuropathy' -> 'semaglutide-optic-ischaemic-neuropathy'."""
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def quarter_bounds(q):
    lo, hi = QUARTER_MONTHS[q[4:]]
    return f"{q[:4]}-{lo}", f"{q[:4]}-{hi}"


def month_of(fda_date, quarter, clamped):
    """Month of the FDA receive date, kept inside its quarter file's months (a few cases carry a date just before it)."""
    m = fda_date[:7]
    lo, hi = quarter_bounds(quarter)
    if m < lo or m > hi:
        clamped[(quarter, m)] += 1
        m = lo if m < lo else hi
    return m


def week_of(fda_date, quarter):
    lo, hi = quarter_bounds(quarter)
    d = min(max(datetime.date.fromisoformat(fda_date), datetime.date.fromisoformat(lo + "-01")),
            datetime.date.fromisoformat(hi + "-28") + datetime.timedelta(days=3))  # keep inside its quarter, like month_of
    return (d - datetime.timedelta(days=d.weekday())).isoformat()  # Monday of that week


def ic025(a, b, c, d):  # copy of ontology_signals.ic025 (D052)
    e = (a + b) * (a + c) / (a + b + c + d)
    ic = math.log2((a + 0.5) / (e + 0.5))
    return ic, ic - 3.3 * (a + 0.5) ** -0.5 - 2 * (a + 0.5) ** -1.5


def main():
    src = (E_TOOL / "data.js").read_text(encoding="utf-8")
    signals_ui, recalls_ui = js_array(src, "SIGNALS"), js_array(src, "RECALLS")
    want = {s["key"]: s for s in signals_ui}
    names = {r["ingredient_rxcui"]: r["ingredient_name"] for r in rows("clean_drug_ingredients.jsonl")}

    # 1) cases: caseid -> (month, week, quarter, fda_date, primary?)
    case, clamped, n_supp = {}, collections.Counter(), 0
    for r in rows("clean_faers_cases_current.jsonl"):
        if r["dup_suppressed"]:
            n_supp += 1
            continue
        fd = r["fda_date"]
        case[r["caseid"]] = (month_of(fd, r["quarter"], clamped), week_of(fd, r["quarter"]), r["quarter"], fd, r["n_drug_rows"] < MAX_DRUG_ROWS)
    quarters = sorted({v[2] for v in case.values()})
    months = sorted({v[0] for v in case.values()})
    weeks = sorted({v[1] for v in case.values()})
    mi, wi, qi = {m: i for i, m in enumerate(months)}, {w: i for i, w in enumerate(weeks)}, {q: i for i, q in enumerate(quarters)}

    # 2) drug x reaction rows (formulary suspects only)
    drug_cases = collections.defaultdict(set)        # rxcui -> primary caseids
    drug_mass = collections.defaultdict(set)         # rxcui -> mass-report caseids
    pair_cases = collections.defaultdict(set)        # (rxcui, pt) -> primary caseids
    pair_month_pt = collections.defaultdict(collections.Counter)  # (rxcui, month) -> pt -> cases (for "what happened in this spike")
    key_of = {}                                       # (rxcui, pt) -> data.js key, when it is one of the shown signals
    for r in rows("clean_faers_drug_reaction.jsonl"):
        if r["dup_suppressed"] or r["caseid"] not in case:
            continue
        cid, rx, pt = r["caseid"], r["ingredient_rxcui"], r["pt"]
        info = case[cid]
        if not info[4]:
            drug_mass[rx].add(cid)
            continue
        drug_cases[rx].add(cid)
        pair_month_pt[(rx, info[0])][pt] += 1
        k = slug(names.get(rx, rx) + "-" + pt)
        if k in want:
            key_of[(rx, pt)] = k
            pair_cases[(rx, pt)].add(cid)

    # 3) reference population per quarter window (cumulative), only for the shown signals' terms: n_all and pt_cases
    sig_pts = {pt for (_, pt) in key_of}
    n_all_q = collections.Counter(v[2] for v in case.values() if v[4])
    pt_cases_q = collections.defaultdict(collections.Counter)  # pt -> quarter -> primary cases
    for r in rows("clean_faers_case_reactions.jsonl"):
        if r["pt"] in sig_pts and not r["dup_suppressed"]:
            info = case.get(r["caseid"])
            if info and info[4]:
                pt_cases_q[r["pt"]][info[2]] += 1

    def series(cids, idx, pos):
        out = [0] * len(idx)
        for c in cids:
            out[idx[case[c][pos]]] += 1
        return out

    def cum(counter_by_q, upto):
        return sum(counter_by_q.get(q, 0) for q in quarters[: upto + 1])

    drugs = {}
    for rx, cids in sorted(drug_cases.items(), key=lambda kv: names.get(kv[0], kv[0])):
        name = names.get(rx, rx)
        top = []
        for m in months:
            c = pair_month_pt.get((rx, m), collections.Counter())
            top.append([[pt, n] for pt, n in sorted(c.items(), key=lambda kv: (-kv[1], kv[0]))[:5]])
        drugs[name] = {"rxcui": rx, "reports": series(cids, mi, 0), "weekly": series(cids, wi, 1),
                       "byQuarter": series(cids, qi, 2), "total": len(cids), "massReportsLeftOut": len(drug_mass.get(rx, ())),
                       "lastReport": max(case[c][3] for c in cids), "topTermsByMonth": top}

    signals, unmatched = {}, []
    by_key = {k: p for p, k in key_of.items()}
    for k, s in want.items():
        p = by_key.get(k)
        if p is None:
            unmatched.append(k)
            continue
        rx, pt = p
        cids = pair_cases[p]
        drug_q = collections.Counter(case[c][2] for c in drug_cases[rx])
        a_q = collections.Counter(case[c][2] for c in cids)
        as_of = {}
        for i, q in enumerate(quarters):  # 2x2 table recomputed on the window "first quarter .. q" (cumulative)
            a, nd, na, ptc = cum(a_q, i), cum(drug_q, i), cum(n_all_q, i), cum(pt_cases_q[pt], i)
            b, c_, d = nd - a, ptc - a, (na - nd) - (ptc - a)
            ic, lo = ic025(a, b, c_, d) if a + b + c_ + d else (None, None)
            as_of[q] = {"n": a, "ic025": round(lo, 2), "x": round(2 ** lo) if lo is not None else None}
        signals[k] = {"reports": series(cids, mi, 0), "weekly": series(cids, wi, 1), "total": len(cids),
                      "uiN": s.get("n"), "last": max(case[c][3] for c in cids), "first": min(case[c][3] for c in cids),
                      "asOfQuarter": as_of}

    # 4) recalls shown in the UI: by report month, plus the dates needed for "open as of a date"
    term = {r["recall_number"]: r.get("termination_date") for r in rows("ontology_recall_recalls.jsonl")}
    by_month = collections.Counter(r["report"][:7] for r in recalls_ui)
    items = [{"id": r["id"], "drug": r["drug"], "cls": r["cls"], "start": r["start"], "report": r["report"],
              "end": term.get(r["id"]) or None} for r in sorted(recalls_ui, key=lambda r: r["report"])]

    tl = {
        "unit": "month", "periods": months, "weeks": weeks, "quarters": quarters,
        "drugs": drugs, "signals": signals,
        "recalls": {"byMonth": dict(sorted(by_month.items())), "items": items},
        "notes": {
            "source": "FAERS quarterly ASCII " + ", ".join(q.upper() for q in quarters)
                      + " (local pipeline run, foundry/tools/local_run/out); recalls = the 25 shown in data.js (26 Nov pull)",
            "basis": "Unique cases (caseid, latest version), duplicate-suppressed cases dropped, reports listing >= 30 drugs left out "
                     "(as ontology_signals). Time = month of FDA receive date of the latest version (fda_dt).",
            "asOfQuarter": "n and ic025 recomputed on the cumulative window up to that quarter, from today's latest-version table. "
                           "Approximate: a case first sent in Q1 and updated in Q2 counts in Q2 only.",
            "caveats": ["FAERS is published quarterly about 2 months after quarter end: there is no FAERS data after "
                        + months[-1] + "; moving the date back 10 days changes recalls only.",
                        "Receive date is not event date: a jump can be a late batch of old cases or a news-driven wave of reports.",
                        "Counts are reports, not patients or incidence; there is no denominator of people taking the drug."],
            "clampedDates": [{"quarter": q, "month": m, "cases": n} for (q, m), n in sorted(clamped.items())],
            "unmatchedSignalKeys": unmatched,
            "duplicateSuppressedCases": n_supp,
            "generated": datetime.date.today().isoformat(),
        },
    }
    out = E_TOOL / "timeline.js"
    out.write_text("// generated by tools/timeline/timeline_export.py from foundry/tools/local_run/out; do not edit\nwindow.TL = "
                   + json.dumps(tl, separators=(",", ":")) + ";\n", encoding="utf-8")

    # sanity print: per-drug period sums vs totals, signal counts vs data.js n
    print(f"wrote {out.relative_to(ROOT)}  ({out.stat().st_size:,} bytes)")
    print(f"periods {months[0]}..{months[-1]} ({len(months)} months, {len(weeks)} weeks), quarters {quarters}")
    for name, d in drugs.items():
        assert sum(d["reports"]) == sum(d["weekly"]) == sum(d["byQuarter"]) == d["total"], name
        print(f"  {name:14} total {d['total']:6}  mass left out {d['massReportsLeftOut']:4}  last {d['lastReport']}  months {d['reports']}")
    diff = [(k, s["total"], s["uiN"]) for k, s in signals.items() if s["total"] != s["uiN"]]
    print(f"signals matched {len(signals)}/{len(want)}; unmatched {unmatched}; n differs from data.js: {diff}")
    print(f"clamped dates {dict(clamped)}")


if __name__ == "__main__":
    main()
