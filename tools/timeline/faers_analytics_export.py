"""FAERS analytics for the design-E prototype, slice 3 (A042): Side effects + Drugs tabs.

Adds what the PV SME review asked for (analytics-review/03-side-effects-and-drugs.md):
  - serious share per drug and per side effect (OUTC: death > hospital or life-threat > other serious > none stated)
  - reporter mix (occp_cod: MD/PH/HP/OT = health professional, CN = consumer, LW = lawyer, blank = not stated)
  - merged sender names (B5): "NOVO NORDISK" + "NOVO NORDISK A/S" are one company
  - reports vs people, estimated (B6), and "same reports as" links between shown side effects
  - batch weeks: volume > 3x median AND one merged sender >= 80% AND >= 1.3x its usual share
  - new terms in Q2 (>= 5 Q2 reports, 0 in Q1), clinical vs product/use, with merged top-sender share
  - indication mix (from clean_faers_drug_indications, F-A2: exact ingredient match, D020), event-to-FDA lag, US share
Every figure is given twice: "q1" (cases in the Q1 2026 file, known from its publish date) and "all" (Q1 + Q2).

Inputs (read-only, local; same counting rules as tools/timeline/timeline_export.py and ontology_signals):
  foundry/tools/local_run/out/clean_faers_cases_current.jsonl, clean_faers_drug_reaction.jsonl, clean_faers_case_senders.jsonl
  foundry/tools/local_run/out/raw_faers_quarter_files/faers_ascii_2026q{1,2}.zip  (OUTC, DRUG, INDI only)
  foundry/pipelines/ontology/ontology_signals.py  (BUCKETS keyword table, read with ast, not imported)
  docs/02-design-thinking/site-designs-v2/E-tool/data.js  (the 36 shown side effects)
Output: docs/02-design-thinking/site-designs-v2/E-tool/faers.js  (window.FA)
Run:    python3 -I tools/timeline/faers_analytics_export.py
"""
import ast
import collections
import datetime
import io
import json
import pathlib
import re
import statistics
import zipfile

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT_DIR = ROOT / "foundry/tools/local_run/out"
RAW = OUT_DIR / "raw_faers_quarter_files"
E_TOOL = ROOT / "docs/02-design-thinking/site-designs-v2/E-tool"
MAX_DRUG_ROWS = 30
QUARTERS = ["2026q1", "2026q2"]
HCP, CON, LAW = {"MD", "PH", "HP", "OT"}, {"CN"}, {"LW"}
SUFFIX = {"INC", "LLC", "LTD", "LIMITED", "CO", "COMPANY", "CORP", "CORPORATION", "PLC", "AS", "AG", "SA", "GMBH", "BV", "NV", "SPA",
          "PHARMACEUTICAL", "PHARMACEUTICALS", "PHARMA", "PHARM", "INDUSTRIES", "HEALTHCARE", "US", "USA", "LABORATORIES", "AND", "THE"}
BATCH_X, BATCH_SHARE, BATCH_LIFT, BATCH_MIN, BATCH_BIG = 3, 0.8, 1.3, 50, 5


def rows(name):
    with open(OUT_DIR / name, encoding="utf-8") as f:
        for line in f:
            yield json.loads(line)


def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def merge_name(raw):
    """Sender name -> merged company name (B5). Uppercase, drop punctuation and legal / generic suffix words."""
    w = re.sub(r"[^A-Z0-9 ]+", " ", re.sub(r"\bA/S\b|\bS\.?A\.?$", "", (raw or "").upper())).split()
    while len(w) > 1 and w[-1] in SUFFIX:
        w.pop()
    w = [x for i, x in enumerate(w) if i == 0 or x not in {"AND", "THE"}]
    return " ".join(w) or "NOT STATED"


def top1(counter):
    """Most common item; ties go to the first name in A–Z order, so every run gives the same answer."""
    return min(counter.items(), key=lambda kv: (-kv[1], str(kv[0]))) if counter else ("", 0)


def buckets():
    src = (ROOT / "foundry/pipelines/ontology/ontology_signals.py").read_text(encoding="utf-8")
    for node in ast.parse(src).body:
        if isinstance(node, ast.Assign) and getattr(node.targets[0], "id", "") == "BUCKETS":
            return [(n, re.compile(rx)) for n, rx in ast.literal_eval(node.value)]
    raise SystemExit("BUCKETS not found")


BK = buckets()


def bucket(pt):
    low = pt.lower()
    return next((n for n, rx in BK if rx.search(low)), "clinical")


def week_of(fda_date, quarter):
    lo, hi = {"q1": ("01", "03"), "q2": ("04", "06")}[quarter[4:]]
    d = min(max(datetime.date.fromisoformat(fda_date), datetime.date.fromisoformat(f"{quarter[:4]}-{lo}-01")),
            datetime.date.fromisoformat(f"{quarter[:4]}-{hi}-28") + datetime.timedelta(days=3))
    return (d - datetime.timedelta(days=d.weekday())).isoformat()


def zip_lines(q, kind):
    z = zipfile.ZipFile(RAW / f"faers_ascii_{q}.zip")
    name = next(n for n in z.namelist() if n.upper().endswith(f"{kind}{q[2:4]}{q[4:].upper()}.TXT"))
    with z.open(name) as f:
        t = io.TextIOWrapper(f, encoding="latin-1", newline="")
        head = t.readline().rstrip("\r\n").split("$")
        for line in t:
            yield dict(zip(head, line.rstrip("\r\n").split("$")))


def pct(n, d):
    return round(100 * n / d, 1) if d else None


def main():
    src = (E_TOOL / "data.js").read_text(encoding="utf-8")
    shown = json.loads(re.search(r"window\.SIGNALS=(\[.*?\]);?\n", src, re.S).group(1))
    want = {s["key"] for s in shown}
    names = {r["ingredient_rxcui"]: r["ingredient_name"] for r in rows("clean_drug_ingredients.jsonl")}

    # cases (same population as timeline_export: latest version, dup-suppressed out, >= 30-drug reports out)
    case = {}
    for r in rows("clean_faers_cases_current.jsonl"):
        if r["dup_suppressed"] or r["n_drug_rows"] >= MAX_DRUG_ROWS:
            continue
        occ = (r["occp_cod"] or "").strip()
        rep = "hcp" if occ in HCP else "con" if occ in CON else "law" if occ in LAW else "ns"
        lag = None
        if len(r["event_dt"] or "") == 8:
            try:
                lag = (datetime.date.fromisoformat(r["fda_date"]) - datetime.date(int(r["event_dt"][:4]), int(r["event_dt"][4:6]), int(r["event_dt"][6:]))).days
            except ValueError:
                lag = None
        pk = r["person_key"] or ""
        parts = pk.split("|")
        strong = len(parts) >= 5 and all(parts[i] for i in (0, 2, 3))  # age + sex + country filled (event date used when present)
        case[r["caseid"]] = {"pid": r["primaryid"], "q": r["quarter"], "wk": week_of(r["fda_date"], r["quarter"]), "rep": rep,
                             "lag": lag, "us": (r["occr_country"] or "") == "US", "pk": pk if strong else "solo:" + r["caseid"]}
    pid2c = {v["pid"]: c for c, v in case.items()}

    # drug x reaction (formulary suspects)
    drug_cases, pair_cases, pt_q = collections.defaultdict(set), collections.defaultdict(set), collections.defaultdict(collections.Counter)
    pt_cases = collections.defaultdict(set)
    for r in rows("clean_faers_drug_reaction.jsonl"):
        c = r["caseid"]
        if r["dup_suppressed"] or c not in case:
            continue
        name = names.get(r["ingredient_rxcui"], r["ingredient_rxcui"])
        drug_cases[name].add(c)
        pt_q[(name, r["pt"])][case[c]["q"]] += 1
        pt_cases[(name, r["pt"])].add(c)
        k = slug(name + "-" + r["pt"])
        if k in want:
            pair_cases[k].add(c)
    form = set().union(*drug_cases.values())

    # senders (merged)
    sender, raw_sender = {}, {}
    for r in rows("clean_faers_case_senders.jsonl"):
        if r["caseid"] in form:
            raw_sender[r["caseid"]] = r["mfr_sndr"] or "NOT STATED"
            sender[r["caseid"]] = merge_name(r["mfr_sndr"])
    merge_map = collections.defaultdict(collections.Counter)
    for c, raw in raw_sender.items():
        merge_map[sender[c]][raw] += 1

    # outcomes (raw OUTC; worst code wins)
    rank = {"DE": 0, "LT": 1, "HO": 1, "DS": 2, "CA": 2, "RI": 2, "OT": 2}
    worst = {}
    for q in QUARTERS:
        for r in zip_lines(q, "OUTC"):
            c = pid2c.get(r["primaryid"])
            if c in form:
                v = rank.get(r["outc_cod"].strip())
                if v is not None:
                    worst[c] = min(worst.get(c, 9), v)
    out_of = lambda c: ("de", "ho", "os")[worst[c]] if c in worst else "ns"

    # indications (F-A2, D020): read clean_faers_drug_indications (same exact ingredient match as clean_faers, not substring)
    want_pid = {case[c]["pid"]: c for c in form}
    indi = collections.defaultdict(lambda: collections.defaultdict(set))  # drug -> pt -> cases
    for r in rows("clean_faers_drug_indications.jsonl"):
        n = names.get(r["ingredient_rxcui"])
        if n and r["caseid"] in drug_cases.get(n, ()):
            indi[n][r["indi_pt"].strip()].add(r["caseid"])

    def profile(cids):
        cids = list(cids)
        n = len(cids)
        o = collections.Counter(out_of(c) for c in cids)
        rp = collections.Counter(case[c]["rep"] for c in cids)
        sm = collections.Counter(sender.get(c, "NOT STATED") for c in cids)
        sr = collections.Counter(raw_sender.get(c, "NOT STATED") for c in cids)
        top, topn = top1(sm)
        rtop, rtopn = top1(sr)
        lags = [case[c]["lag"] for c in cids if case[c]["lag"] is not None and case[c]["lag"] >= 0]
        return {"n": n, "people": len({case[c]["pk"] for c in cids}),
                "out": {k: o.get(k, 0) for k in ("de", "ho", "os", "ns")},
                "rep": {k: rp.get(k, 0) for k in ("hcp", "con", "law", "ns")},
                "sender": top, "senderShare": pct(topn, n), "rawSender": rtop, "rawShare": pct(rtopn, n),
                "lagMedian": round(statistics.median(lags)) if lags else None, "lagFilled": pct(len(lags), n),
                "us": pct(sum(case[c]["us"] for c in cids), n)}

    def two(cids):
        return {"q1": profile([c for c in cids if case[c]["q"] == "2026q1"]), "all": profile(cids)}

    weeks = sorted({v["wk"] for v in case.values()})
    drugs = {}
    for n, cids in sorted(drug_cases.items()):
        # weekly volume and top merged sender per week -> batch weeks
        wk = collections.defaultdict(list)
        for c in cids:
            wk[case[c]["wk"]].append(c)
        vol = [len(wk.get(w, [])) for w in weeks]
        med = statistics.median(vol)
        usual = collections.Counter(sender.get(c) for c in cids)
        batch = []
        for i, w in enumerate(weeks):
            cs = wk.get(w, [])
            if not cs or len(cs) < BATCH_MIN or len(cs) <= BATCH_X * med:
                continue
            s, k = top1(collections.Counter(sender.get(c) for c in cs))
            share, base = k / len(cs), usual[s] / len(cids)
            top_terms = collections.Counter()
            for (dn, pt), pcs in pt_cases.items():
                if dn == n:
                    top_terms[pt] += len(pcs.intersection(cs))
            entry = {"week": w, "n": len(cs), "x": round(len(cs) / med, 1) if med else None, "sender": s, "share": round(100 * share),
                     "usual": round(100 * base), "terms": [[t, v] for t, v in sorted(top_terms.items(), key=lambda kv: (-kv[1], kv[0]))[:3]]}
            entry["batch"] = share >= BATCH_SHARE and (share >= BATCH_LIFT * base or len(cs) >= BATCH_BIG * med)  # big week: maker that always sends most (B5 merge)
            batch.append(entry)
        # new terms in Q2
        new = {"clinical": [], "product": []}
        for (dn, pt), qc in pt_q.items():
            if dn == n and qc.get("2026q2", 0) >= 5 and qc.get("2026q1", 0) == 0:
                b = bucket(pt)
                cs = pt_cases[(dn, pt)]
                s, k = top1(collections.Counter(sender.get(c) for c in cs))
                grp = "clinical" if b == "clinical" else "product" if b == "product_use_error" else None
                if grp:
                    new[grp].append([pt, qc["2026q2"], s, round(100 * k / len(cs))])
        for g in new:
            new[g] = sorted(new[g], key=lambda x: (-x[1], x[0]))
            new[g] = {"count": len(new[g]), "top": new[g][:5]}
        def ind_of(keep):
            ind = {pt: {c for c in cs if keep(c)} for pt, cs in indi.get(n, {}).items()}
            ind_cases = set().union(*ind.values()) if ind else set()
            unk = len(ind.get("Product used for unknown indication", set()))
            top_ind = sorted(((pt, len(cs)) for pt, cs in ind.items() if pt != "Product used for unknown indication" and cs), key=lambda x: (-x[1], x[0]))[:4]
            return {"withRow": len(ind_cases), "unknown": unk, "top": [[p, c] for p, c in top_ind]}
        drugs[n] = {**two(cids), "weekly": vol, "medianWeek": med, "batchWeeks": batch, "newQ2": new,
                    "indication": {"q1": ind_of(lambda c: case[c]["q"] == "2026q1"), "all": ind_of(lambda c: True)},
                    # fix round 2: every reason-for-use term with >= 3 reports, to flag side effects that may be the illness treated
                    "indPts": {pt.lower(): len(cs) for pt, cs in sorted(indi.get(n, {}).items()) if len(cs) >= 3 and pt != "Product used for unknown indication"}}

    signals = {}
    for k in sorted(want):
        cids = pair_cases.get(k, set())
        signals[k] = two(cids) if cids else None
    same = {}
    keys = [k for k in signals if signals[k]]
    for a in keys:
        A = pair_cases[a]
        lst = []
        for b in keys:
            if b == a:
                continue
            B = pair_cases[b]
            ov = len(A & B)
            if ov and ov / min(len(A), len(B)) >= 0.5:
                lst.append([b, ov])
        if lst:
            same[a] = sorted(lst, key=lambda x: (-x[1], x[0]))
    for k, lst in same.items():
        signals[k]["sameAs"] = lst
    # case series: connected groups of shown side effects sharing >= 50% of reports
    series, seen = [], set()
    for k in same:
        if k in seen:
            continue
        grp, todo = set(), [k]
        while todo:
            x = todo.pop()
            if x in grp:
                continue
            grp.add(x)
            todo += [b for b, _ in same.get(x, [])]
        seen |= grp
        u = set().union(*(pair_cases[g] for g in grp))
        series.append({"keys": sorted(grp), "reports": len(u), "people": len({case[c]["pk"] for c in u})})

    # ties A–Z (inner: count, then raw name; outer: total, then merged name), same as app_design_e_payload; most_common() kept row order
    merges = sorted(([m, sum(c.values()), [[r, v] for r, v in sorted(c.items(), key=lambda kv: (-kv[1], kv[0]))]] for m, c in merge_map.items() if len(c) > 1),
                    key=lambda x: (-x[1], x[0]))
    FA = {"weeks": weeks, "drugs": drugs, "signals": signals, "caseSeries": series,
          "rules": {"serious": "any OUTC code; worst wins: death > hospital or life-threat > other serious (disability, congenital, intervention, other)",
                    "reporter": "occp_cod MD/PH/HP/OT = health professional, CN = consumer, LW = lawyer, blank = not stated",
                    "people": "distinct person_key (age, sex, country, event date) when age, sex and country are filled; otherwise each report counts as one person",
                    "batch": f"week > {BATCH_X}x drug median and >= {BATCH_MIN} reports and one merged sender >= {int(BATCH_SHARE*100)}% and (>= {BATCH_LIFT}x its usual share or week >= {BATCH_BIG}x median)",
                    "sameAs": ">= 50% of the smaller side effect's reports are shared",
                    "newQ2": ">= 5 reports in the Q2 file and 0 in the Q1 file",
                    "q1": "cases whose latest version is in the Q1 2026 file (a later Q2 version moves a case to Q2: approx)"},
          "senderMerges": merges[:25],
          "generated": datetime.date.today().isoformat()}
    out = E_TOOL / "faers.js"
    out.write_text("// generated by tools/timeline/faers_analytics_export.py; do not edit\nwindow.FA = " + json.dumps(FA, separators=(",", ":")) + ";\n", encoding="utf-8")
    print(f"wrote {out} {out.stat().st_size // 1024} KB; drugs {len(drugs)}, signals {sum(1 for v in signals.values() if v)}/{len(signals)}, series {len(series)}")


if __name__ == "__main__":
    main()
