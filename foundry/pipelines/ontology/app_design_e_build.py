# Builders for app_design_e_payload (A042 → Foundry): the four objects design E reads as window globals.
#   build_fa     -> window.FA         port of tools/timeline/faers_analytics_export.py
#   build_tl     -> window.TL         port of tools/timeline/timeline_export.py
#   build_asof   -> window.ASOF_DATA  port of tools/timeline/asof_export.py
#   build_rcodes -> window.RCODES     port of tools/timeline/recall_codes_export.py
# Plain functions over polars frames (no transform here); app_design_e_payload.py calls them.
# Same counting rules as the exporters: current case versions, duplicate-suppressed out, reports naming >= 30 drugs out
# (TL counts those separately), suspect ingredients matched exactly (D020). Every tie is broken A–Z so a build never
# depends on row order or PYTHONHASHSEED. A report count is a signal for review, not proof that the drug caused anything.
#
# What the local exporters read from E-tool/data.js now comes from Foundry datasets:
#   36 shown side effects  = ontology_signal_signals where is_ranked and rank_in_bucket <= 3 (the 26 Nov pull rule)
#   25 shown recalls       = ontology_recall_recalls where is_active and n_matched_products > 0 (same pull)
#
# Mirror of Foundry repo Pipelines/pipelines_clean,
#   transforms-python/src/myproject/datasets/app_design_e_build.py
import collections
import datetime
import json
import math
import re
import statistics

import polars as pl

try:
    from myproject.datasets.ontology_signals import BUCKETS
except ImportError:  # local run: the module sits next to this file
    import importlib.util, os, sys
    _here = os.path.dirname(os.path.abspath(__file__))
    _spec = importlib.util.spec_from_file_location("ontology_signals", os.path.join(_here, "ontology_signals.py"))
    _mod = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(_mod)
    BUCKETS = _mod.BUCKETS

MAX_DRUG_ROWS = 30  # same as ontology_signals.MAX_DRUG_ROWS
HCP, CON, LAW = {"MD", "PH", "HP", "OT"}, {"CN"}, {"LW"}
SUFFIX = {"INC", "LLC", "LTD", "LIMITED", "CO", "COMPANY", "CORP", "CORPORATION", "PLC", "AS", "AG", "SA", "GMBH", "BV", "NV", "SPA",
          "PHARMACEUTICAL", "PHARMACEUTICALS", "PHARMA", "PHARM", "INDUSTRIES", "HEALTHCARE", "US", "USA", "LABORATORIES", "AND", "THE"}
BATCH_X, BATCH_SHARE, BATCH_LIFT, BATCH_MIN, BATCH_BIG = 3, 0.8, 1.3, 50, 5
OUT_KEY = {"death": "de", "hospital_or_life_threat": "ho", "other_serious": "os"}  # clean_faers_case_outcomes.worst (F-S1)
UNKNOWN_INDICATION = "Product used for unknown indication"
NOT_STATED = "NOT STATED"
QUARTER_MONTHS = {"q1": ("01", "03"), "q2": ("04", "06"), "q3": ("07", "09"), "q4": ("10", "12")}
QUARTER_END = {"q1": "03-31", "q2": "06-30", "q3": "09-30", "q4": "12-31"}
SHOWN_PER_DRUG = 3
# FAERS public release date per quarter (an estimate), reference values recorded 28 Nov 2026 from the FDA zip entry times
# including folder entries: the rule the prototype has used since D067. Zip folder times are not in Foundry
# (raw_faers_quarter_manifest skips folder entries), so known quarters use this table; new quarters fall back to the manifest.
FAERS_PUBLISHED = {"2026q1": "2026-04-28", "2026q2": "2026-07-30"}
BK = [(n, re.compile(rx)) for n, rx in BUCKETS]


# ---------- small helpers ----------
def truthy(v):
    return v is True or str(v).lower() == "true"


def d10(v):
    """Date or datetime or ISO string -> 'YYYY-MM-DD' ('' and None stay as they are)."""
    return v if v in (None, "") else str(v)[:10]


def slug(s):
    """data.js key style: 'semaglutide' + 'Optic ischaemic neuropathy' -> 'semaglutide-optic-ischaemic-neuropathy'."""
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def top1(counter):
    """Most common item; ties go to the first name in A–Z order, so every run gives the same answer."""
    return min(counter.items(), key=lambda kv: (-kv[1], str(kv[0]))) if counter else ("", 0)


def pct(n, d):
    return round(100 * n / d, 1) if d else None


def merge_name(raw):
    """F-M1: sender name -> merged company name. Uppercase, drop punctuation and legal / generic suffix words."""
    w = re.sub(r"[^A-Z0-9 ]+", " ", re.sub(r"\bA/S\b|\bS\.?A\.?$", "", (raw or "").upper())).split()
    while len(w) > 1 and w[-1] in SUFFIX:
        w.pop()
    w = [x for i, x in enumerate(w) if i == 0 or x not in {"AND", "THE"}]
    return " ".join(w) or "NOT STATED"


def bucket(pt):
    low = pt.lower()
    return next((n for n, rx in BK if rx.search(low)), "clinical")


def quarter_label(q, year=True):
    """'2026q1' -> 'Q1 2026' (or 'Q1')."""
    return q[4:].upper() + (" " + q[:4] if year else "")


def quarter_bounds(q):
    """'2026q3' -> ('2026-07', '2026-09'); works for any year and quarter (R5)."""
    lo, hi = QUARTER_MONTHS[q[4:]]
    return f"{q[:4]}-{lo}", f"{q[:4]}-{hi}"


def week_of(fda_date, quarter):
    """Monday of the FDA-receive week, the date kept inside the case's quarter file (first .. last day of the quarter, R13)."""
    lo, _ = quarter_bounds(quarter)
    d = min(max(datetime.date.fromisoformat(fda_date), datetime.date.fromisoformat(lo + "-01")),
            datetime.date.fromisoformat(f"{quarter[:4]}-{QUARTER_END[quarter[4:]]}"))
    return (d - datetime.timedelta(days=d.weekday())).isoformat()


def month_of(fda_date, quarter, clamped):
    """Month of the FDA receive date, kept inside its quarter file's months (a few cases carry a date just before it)."""
    m = fda_date[:7]
    lo, hi = quarter_bounds(quarter)
    if m < lo or m > hi:
        clamped[(quarter, m)] += 1
        m = lo if m < lo else hi
    return m


def ic025(a, b, c, d):  # copy of ontology_signals.ic025 (D052)
    e = (a + b) * (a + c) / (a + b + c + d)
    ic = math.log2((a + 0.5) / (e + 0.5))
    return ic, ic - 3.3 * (a + 0.5) ** -0.5 - 2 * (a + 0.5) ** -1.5


def not_suppressed():
    return pl.col("dup_suppressed").cast(pl.Utf8).fill_null("false").str.to_lowercase() != "true"


# ---------- what design E shows (was read from E-tool/data.js) ----------
def shown_signals(signals):
    """The side effects on screen: ranked (clinical, not in label) and in the top 3 of their drug.
    Returns [{key, drug, pt, n}] in screen order (strongest IC025 first, then key A–Z)."""
    df = signals.polars().select("ingredient_name", "pt", "is_ranked", "rank_in_bucket", "a_drug_reaction", "ic025")
    out = []
    for r in df.iter_rows(named=True):
        if truthy(r["is_ranked"]) and r["rank_in_bucket"] is not None and int(r["rank_in_bucket"]) <= SHOWN_PER_DRUG:
            out.append({"key": slug(r["ingredient_name"] + "-" + r["pt"]), "drug": r["ingredient_name"], "pt": r["pt"],
                        "n": int(r["a_drug_reaction"]), "ic025": float(r["ic025"])})
    return sorted(out, key=lambda s: (-s["ic025"], s["key"]))


def shown_recalls(recalls):
    """The recalls on screen: still open and matched to at least one formulary product."""
    cls = {"Class I": 1, "Class II": 2, "Class III": 3}
    out = []
    for r in recalls.polars().select("recall_number", "search_ingredient", "classification", "recall_initiation_date", "report_date",
                                     "is_active", "n_matched_products").iter_rows(named=True):
        if truthy(r["is_active"]) and int(r["n_matched_products"] or 0) > 0:
            out.append({"id": r["recall_number"], "drug": r["search_ingredient"], "cls": cls.get(r["classification"], 0),
                        "start": d10(r["recall_initiation_date"]), "report": d10(r["report_date"])})
    return sorted(out, key=lambda r: (r["report"], r["id"]))


def load_cases(cases):
    return cases.polars().select("caseid", "primaryid", "quarter", "fda_date", "event_dt", "occp_cod", "occr_country", "person_key",
                                 "dup_suppressed", "n_drug_rows")


# ---------- window.FA ----------
def build_fa(cases_df, drug_reaction, senders, ingredients, outcomes, indications, shown, today):
    want = {s["key"] for s in shown}
    names = {r["ingredient_rxcui"]: r["ingredient_name"] for r in ingredients.polars().to_dicts()}

    case = {}
    for r in cases_df.iter_rows(named=True):
        if truthy(r["dup_suppressed"]) or int(r["n_drug_rows"] or 0) >= MAX_DRUG_ROWS or r["fda_date"] is None:
            continue  # no FDA date: no week to place it in (R6, same as ontology_faers_analytics)
        fd = d10(r["fda_date"])
        occ = (r["occp_cod"] or "").strip()
        rep = "hcp" if occ in HCP else "con" if occ in CON else "law" if occ in LAW else "ns"
        lag, ev = None, r["event_dt"] or ""
        if len(ev) == 8:
            try:
                lag = (datetime.date.fromisoformat(fd) - datetime.date(int(ev[:4]), int(ev[4:6]), int(ev[6:]))).days
            except ValueError:
                lag = None
        pk = r["person_key"] or ""
        parts = pk.split("|")
        strong = len(parts) >= 5 and all(parts[i] for i in (0, 2, 3))  # F-P1: age + sex + country filled
        case[r["caseid"]] = {"q": r["quarter"], "wk": week_of(fd, r["quarter"]), "rep": rep, "lag": lag,
                             "us": (r["occr_country"] or "") == "US", "pk": pk if strong else "solo:" + r["caseid"]}

    drug_cases, pair_cases = collections.defaultdict(set), collections.defaultdict(set)
    pt_q, pt_cases = collections.defaultdict(collections.Counter), collections.defaultdict(set)
    for r in drug_reaction.polars().select("caseid", "ingredient_rxcui", "pt", "dup_suppressed").iter_rows(named=True):
        c = r["caseid"]
        if truthy(r["dup_suppressed"]) or c not in case:
            continue
        name = names.get(r["ingredient_rxcui"], r["ingredient_rxcui"])
        drug_cases[name].add(c)
        pt_q[(name, r["pt"])][case[c]["q"]] += 1
        pt_cases[(name, r["pt"])].add(c)
        k = slug(name + "-" + r["pt"])
        if k in want:
            pair_cases[k].add(c)
    form = set().union(*drug_cases.values()) if drug_cases else set()

    sender, raw_sender = {}, {}
    for r in senders.polars().select("caseid", "mfr_sndr").iter_rows(named=True):
        if r["caseid"] in form:
            raw_sender[r["caseid"]] = r["mfr_sndr"] or "NOT STATED"
            sender[r["caseid"]] = merge_name(r["mfr_sndr"])
    merge_map = collections.defaultdict(collections.Counter)
    for c, raw in raw_sender.items():
        merge_map[sender[c]][raw] += 1

    worst = {r["caseid"]: OUT_KEY[r["worst"]] for r in outcomes.polars().select("caseid", "worst").iter_rows(named=True)
             if r["caseid"] in form and r["worst"] in OUT_KEY}
    out_of = lambda c: worst.get(c, "ns")

    indi = collections.defaultdict(lambda: collections.defaultdict(set))  # drug -> pt -> cases
    for r in indications.polars().select("caseid", "ingredient_rxcui", "indi_pt").iter_rows(named=True):
        n = names.get(r["ingredient_rxcui"])
        if n and r["caseid"] in drug_cases.get(n, ()):
            indi[n][r["indi_pt"].strip()].add(r["caseid"])

    def profile(cids):
        cids = list(cids)
        n = len(cids)
        o = collections.Counter(out_of(c) for c in cids)
        rp = collections.Counter(case[c]["rep"] for c in cids)
        top, topn = top1(collections.Counter(sender.get(c, "NOT STATED") for c in cids))
        rtop, rtopn = top1(collections.Counter(raw_sender.get(c, "NOT STATED") for c in cids))
        lags = [case[c]["lag"] for c in cids if case[c]["lag"] is not None and case[c]["lag"] >= 0]
        return {"n": n, "people": len({case[c]["pk"] for c in cids}),
                "out": {k: o.get(k, 0) for k in ("de", "ho", "os", "ns")},
                "rep": {k: rp.get(k, 0) for k in ("hcp", "con", "law", "ns")},
                "sender": top, "senderShare": pct(topn, n), "rawSender": rtop, "rawShare": pct(rtopn, n),
                "lagMedian": round(statistics.median(lags)) if lags else None, "lagFilled": pct(len(lags), n),
                "us": pct(sum(case[c]["us"] for c in cids), n)}

    # R5: window "q1" = earliest quarter file, "all" = every file; "new in Q2" = latest file vs all earlier files.
    # The key names q1 / newQ2 are kept because the app reads them.
    quarters = sorted({v["q"] for v in case.values()})
    first_q, last_q = (quarters[0], quarters[-1]) if quarters else (None, None)
    earlier = quarters[:-1]

    def two(cids):
        return {"q1": profile([c for c in cids if case[c]["q"] == first_q]), "all": profile(cids)}

    weeks = sorted({v["wk"] for v in case.values()})
    drugs = {}
    for n, cids in sorted(drug_cases.items()):
        wk = collections.defaultdict(list)
        for c in cids:
            wk[case[c]["wk"]].append(c)
        vol = [len(wk.get(w, [])) for w in weeks]
        med = statistics.median(vol)
        usual = collections.Counter(sender.get(c, NOT_STATED) for c in cids)
        batch = []
        for w in weeks:
            cs = wk.get(w, [])
            if not cs or len(cs) < BATCH_MIN or len(cs) <= BATCH_X * med:
                continue
            s, k = top1(collections.Counter(sender.get(c, NOT_STATED) for c in cs))
            share, base = k / len(cs), usual[s] / len(cids)
            top_terms = collections.Counter()
            for (dn, pt), pcs in pt_cases.items():
                if dn == n:
                    top_terms[pt] += len(pcs.intersection(cs))
            entry = {"week": w, "n": len(cs), "x": round(len(cs) / med, 1) if med else None, "sender": s, "share": round(100 * share),
                     "usual": round(100 * base), "terms": [[t, v] for t, v in sorted(top_terms.items(), key=lambda kv: (-kv[1], kv[0]))[:3]]}
            entry["batch"] = s != NOT_STATED and share >= BATCH_SHARE and (share >= BATCH_LIFT * base or len(cs) >= BATCH_BIG * med)  # R12
            batch.append(entry)
        new = {"clinical": [], "product": []}
        for (dn, pt), qc in pt_q.items():
            if dn == n and earlier and qc.get(last_q, 0) >= 5 and sum(qc.get(q, 0) for q in earlier) == 0:
                b = bucket(pt)
                cs = pt_cases[(dn, pt)]
                s, k = top1(collections.Counter(sender.get(c) for c in cs))
                grp = "clinical" if b == "clinical" else "product" if b == "product_use_error" else None
                if grp:
                    new[grp].append([pt, qc[last_q], s, round(100 * k / len(cs))])
        for g in new:
            lst = sorted(new[g], key=lambda x: (-x[1], x[0]))
            new[g] = {"count": len(lst), "top": lst[:5]}

        def ind_of(keep):
            ind = {pt: {c for c in cs if keep(c)} for pt, cs in indi.get(n, {}).items()}
            ind_cases = set().union(*ind.values()) if ind else set()
            unk = len(ind.get(UNKNOWN_INDICATION, set()))
            top_ind = sorted(((pt, len(cs)) for pt, cs in ind.items() if pt != UNKNOWN_INDICATION and cs), key=lambda x: (-x[1], x[0]))[:4]
            return {"withRow": len(ind_cases), "unknown": unk, "top": [[p, c] for p, c in top_ind]}
        drugs[n] = {**two(cids), "weekly": vol, "medianWeek": med, "batchWeeks": batch, "newQ2": new,
                    "indication": {"q1": ind_of(lambda c: case[c]["q"] == first_q), "all": ind_of(lambda c: True)},
                    "indPts": {pt.lower(): len(cs) for pt, cs in sorted(indi.get(n, {}).items()) if len(cs) >= 3 and pt != UNKNOWN_INDICATION}}

    signals = {k: (two(pair_cases[k]) if pair_cases.get(k) else None) for k in sorted(want)}
    keys = [k for k in signals if signals[k]]
    same = {}
    for a in keys:
        A = pair_cases[a]
        lst = []
        for b in keys:
            if b != a:
                B = pair_cases[b]
                ov = len(A & B)
                if ov and ov / min(len(A), len(B)) >= 0.5:
                    lst.append([b, ov])
        if lst:
            same[a] = sorted(lst, key=lambda x: (-x[1], x[0]))
    for k, lst in same.items():
        signals[k]["sameAs"] = lst
    series, seen = [], set()
    for k in same:  # connected groups of shown side effects sharing >= 50% of reports
        if k in seen:
            continue
        grp, todo = set(), [k]
        while todo:
            x = todo.pop()
            if x not in grp:
                grp.add(x)
                todo += [b for b, _ in same.get(x, [])]
        seen |= grp
        u = set().union(*(pair_cases[g] for g in grp))
        series.append({"keys": sorted(grp), "reports": len(u), "people": len({case[c]["pk"] for c in u})})

    same_year = bool(quarters) and quarters[0][:4] == quarters[-1][:4]
    lbl_last = quarter_label(last_q, year=not same_year) if last_q else ""
    lbl_earlier = (quarter_label(earlier[0], year=not same_year) if len(earlier) == 1 else "earlier") if earlier else "earlier"
    merges = sorted(([m, sum(c.values()), [[r, v] for r, v in sorted(c.items(), key=lambda kv: (-kv[1], kv[0]))]]
                     for m, c in merge_map.items() if len(c) > 1), key=lambda x: (-x[1], x[0]))
    return {"weeks": weeks, "drugs": drugs, "signals": signals, "caseSeries": series,
            "rules": {"serious": "any OUTC code; worst wins: death > hospital or life-threat > other serious (disability, congenital, intervention, other)",
                      "reporter": "occp_cod MD/PH/HP/OT = health professional, CN = consumer, LW = lawyer, blank = not stated",
                      "people": "distinct person_key (age, sex, country, event date) when age, sex and country are filled; otherwise each report counts as one person",
                      "batch": f"week > {BATCH_X}x drug median and >= {BATCH_MIN} reports and one merged sender >= {int(BATCH_SHARE*100)}% and (>= {BATCH_LIFT}x its usual share or week >= {BATCH_BIG}x median)",
                      "sameAs": ">= 50% of the smaller side effect's reports are shared",
                      "newQ2": f">= 5 reports in the {lbl_last} file and 0 in the {lbl_earlier} file" + ("s" if len(earlier) > 1 else ""),
                      "q1": f"cases whose latest version is in the {quarter_label(first_q) if first_q else ''} file "
                            f"(a later {lbl_last} version moves a case to {lbl_last}: approx)"},
            "senderMerges": merges[:25],
            "generated": today}


# ---------- window.TL ----------
def build_tl(cases_df, drug_reaction, case_reactions, ingredients, recalls, shown, shown_rec, today):
    want = {s["key"]: s for s in shown}
    names = {r["ingredient_rxcui"]: r["ingredient_name"] for r in ingredients.polars().to_dicts()}

    case, clamped, n_supp = {}, collections.Counter(), 0
    for r in cases_df.iter_rows(named=True):
        if truthy(r["dup_suppressed"]):
            n_supp += 1
            continue
        if r["fda_date"] is None:
            continue  # no FDA date: no month or week to place it in (R6)
        fd = d10(r["fda_date"])
        case[r["caseid"]] = (month_of(fd, r["quarter"], clamped), week_of(fd, r["quarter"]), r["quarter"], fd,
                             int(r["n_drug_rows"] or 0) < MAX_DRUG_ROWS)
    quarters = sorted({v[2] for v in case.values()})
    months = sorted({v[0] for v in case.values()})
    weeks = sorted({v[1] for v in case.values()})
    mi, wi, qi = {m: i for i, m in enumerate(months)}, {w: i for i, w in enumerate(weeks)}, {q: i for i, q in enumerate(quarters)}

    drug_cases, drug_mass = collections.defaultdict(set), collections.defaultdict(set)
    pair_cases, pair_month_pt, key_of = collections.defaultdict(set), collections.defaultdict(collections.Counter), {}
    for r in drug_reaction.polars().select("caseid", "ingredient_rxcui", "pt", "dup_suppressed").iter_rows(named=True):
        if truthy(r["dup_suppressed"]) or r["caseid"] not in case:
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

    sig_pts = sorted({pt for (_, pt) in key_of})
    n_all_q = collections.Counter(v[2] for v in case.values() if v[4])
    pt_cases_q = collections.defaultdict(collections.Counter)  # pt -> quarter -> primary cases
    cr = case_reactions.polars().select("caseid", "pt", "dup_suppressed").filter(pl.col("pt").is_in(sig_pts) & not_suppressed())
    for r in cr.iter_rows(named=True):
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
        top = []
        for m in months:
            c = pair_month_pt.get((rx, m), collections.Counter())
            top.append([[pt, n] for pt, n in sorted(c.items(), key=lambda kv: (-kv[1], kv[0]))[:5]])
        drugs[names.get(rx, rx)] = {"rxcui": rx, "reports": series(cids, mi, 0), "weekly": series(cids, wi, 1),
                                    "byQuarter": series(cids, qi, 2), "total": len(cids), "massReportsLeftOut": len(drug_mass.get(rx, ())),
                                    "lastReport": max(case[c][3] for c in cids), "topTermsByMonth": top}

    signals, unmatched = {}, []
    by_key = {k: p for p, k in key_of.items()}
    for s in shown:
        k = s["key"]
        p = by_key.get(k)
        if p is None:
            unmatched.append(k)
            continue
        rx, pt = p
        cids = pair_cases[p]
        drug_q = collections.Counter(case[c][2] for c in drug_cases[rx])
        a_q = collections.Counter(case[c][2] for c in cids)
        as_of = {}
        for i, q in enumerate(quarters):  # 2x2 table recomputed on the cumulative window "first quarter .. q"
            a, nd, na, ptc = cum(a_q, i), cum(drug_q, i), cum(n_all_q, i), cum(pt_cases_q[pt], i)
            b, c_, d = nd - a, ptc - a, (na - nd) - (ptc - a)
            ic, lo = ic025(a, b, c_, d) if a + b + c_ + d else (None, None)
            as_of[q] = {"n": a, "ic025": round(lo, 2), "x": round(2 ** lo) if lo is not None else None}
        signals[k] = {"reports": series(cids, mi, 0), "weekly": series(cids, wi, 1), "total": len(cids),
                      "uiN": s["n"], "last": max(case[c][3] for c in cids), "first": min(case[c][3] for c in cids), "asOfQuarter": as_of}

    term = {r["recall_number"]: d10(r["termination_date"]) for r in recalls.polars().select("recall_number", "termination_date").iter_rows(named=True)}
    by_month = collections.Counter(r["report"][:7] for r in shown_rec)
    items = [{"id": r["id"], "drug": r["drug"], "cls": r["cls"], "start": r["start"], "report": r["report"], "end": term.get(r["id"]) or None}
             for r in shown_rec]  # shown_rec is already in (report, id) order

    return {
        "unit": "month", "periods": months, "weeks": weeks, "quarters": quarters,
        "drugs": drugs, "signals": signals,
        "recalls": {"byMonth": dict(sorted(by_month.items())), "items": items},
        "notes": {
            # Text kept word for word from timeline_export.py so the payload equals timeline.js (contract); see A042 note.
            "source": "FAERS quarterly ASCII " + ", ".join(q.upper() for q in quarters)
                      + f" (local pipeline run, foundry/tools/local_run/out); recalls = the {len(shown_rec)} shown in data.js (26 Nov pull)",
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
            "generated": today,
        },
    }


# ---------- window.ASOF_DATA ----------
REASONS = [  # reason category v1 (keyword rules, A042 slice 2); order matters: first match wins
    ("Sterility / contamination", r"steril|contamin|microb|bacteri|fung|mold|endotoxin|pyrogen"),
    ("Particles", r"particulate|foreign (matter|material|substance)|glass|fiber|metal"),
    ("Label mix-up", r"label(l)?ing|mix-?up|mislabel|incorrect (label|strength)|wrong"),
    ("Strength off", r"subpotent|superpotent|potency|assay|out of specification.*(content|strength)|content uniformity"),
    ("Dissolution", r"dissolution"),
    ("CGMP", r"cgmp|good manufacturing"),
    ("Impurity", r"impurit|degradation|nitrosamine"),
    ("Packaging", r"packag|seal|leak|container|closure|crack"),
]


def _short(t):
    t = " ".join((t or "").split()).split(",")[0]
    return t[:56] + ("…" if len(t) > 56 else "")


def _reason_cat(t):
    t = (t or "").lower()
    return next((name for name, rx in REASONS if re.search(rx, t)), "Other")


def _firm(t):
    return re.sub(r",?\s*(inc|llc|l\.l\.c|ltd|corp|corporation|co|usa|us|lp|plc)\.?$", "", (t or "").strip(), flags=re.I)[:34]


def _clip(t, n):
    t = " ".join((t or "").split())
    return t[:n] + ("…" if len(t) > n else "")


def build_asof(recalls, product_match, change_events, manifest):
    form = {p["recall_number"] for p in product_match.polars().select("recall_number", "product_key").iter_rows(named=True) if p["product_key"]}
    cls = {"Class I": 1, "Class II": 2, "Class III": 3}
    recs, no_end = [], []
    for r in recalls.polars().iter_rows(named=True):
        end = d10(r.get("termination_date")) or None
        if not truthy(r["is_active"]) and not end:
            no_end.append(r["recall_number"])  # closed, end date unknown
            end = d10(r.get("report_date"))     # rule: count it open on no past date after its report (cannot place the end)
        f = 1 if r["recall_number"] in form else 0
        recs.append([r["recall_number"], r["search_ingredient"], cls.get(r["classification"], 0),
                     d10(r.get("recall_initiation_date")), d10(r.get("center_classification_date")), d10(r["report_date"]), end, f,
                     _short(r["product_description"]) if f else "",
                     r.get("event_id") or "", _firm(r.get("recalling_firm")), _reason_cat(r.get("reason_for_recall")),
                     _clip(r.get("reason_for_recall"), 220) if f else "", _clip(r.get("product_description"), 220) if f else ""])
    recs.sort(key=lambda x: (x[5], x[0]))  # report date, then recall number A–Z (the local file used row order for ties)
    no_end.sort()

    labels = sorted(([d10(e["event_date"]), e["ingredient_name"], _clip(e["display_name"].split(" · ")[0], 52), e["new_value"], e["entity_key"]]
                     for e in change_events.polars().iter_rows(named=True) if e["change"] == "version_effective" and e.get("event_date")),
                    key=lambda x: (x[0], x[4]))  # effective date, then setid A–Z

    # FAERS publish date (estimate). Known quarters: FAERS_PUBLISHED reference table. Any other quarter: newest file time in
    # raw_faers_quarter_manifest (that manifest skips zip folder entries, so it can be earlier than the table's rule).
    pub = {}
    for m in manifest.polars().select("quarter", "http_status", "zip_modified").iter_rows(named=True):
        if m["zip_modified"] and int(m["http_status"] or 0) == 200:
            pub[m["quarter"]] = max(pub.get(m["quarter"], ""), str(m["zip_modified"])[:10])
    pub = dict(sorted({q: FAERS_PUBLISHED.get(q, d) for q, d in pub.items()}.items()))

    return {
        "fields": ["id", "drug", "cls", "start", "classified", "report", "end", "formulary", "name", "event", "firm", "reasonCat", "reason", "product"],
        "labels": labels,
        "labelFields": ["date", "drug", "name", "version", "setid"],
        "recalls": recs,
        "faersPublished": pub,
        "faersQuarterEnd": {q: f"{q[:4]}-{QUARTER_END[q[4:]]}" for q in pub},
        "notes": {
            "faersPublished": "Newest file time inside the FDA zip; estimate of the public release date",
            "closedNoEnd": no_end,
            "labels": "One row per label: only the newest version is stored, so older label changes are missing (count is a floor)",
            "reasonCat": "Keyword rules v1 on reason_for_recall; first match wins",
            "closedNoEndRule": "Closed with no end date: treated as ended at its report date (unknown end)",
        },
    }


# ---------- window.RCODES ----------
NDC = re.compile(r"\b(\d{4,5}-\d{3,4}-\d{1,2})\b")


def build_rcodes(enforcement, asof):
    f = asof["fields"]
    want = {r[f.index("id")] for r in asof["recalls"] if r[f.index("formulary")]}
    recs = {}
    for r in enforcement.polars().select("recall_number", "record_json").iter_rows(named=True):
        rid = r["recall_number"]
        if rid in want and r["record_json"]:
            recs.setdefault(rid, set()).add(r["record_json"])  # one recall can come back under 2 ingredient searches
    out = {}
    for rid in sorted(recs):
        j = json.loads(min(recs[rid]))  # copies are identical in practice; min() keeps the choice independent of row order
        text = (j.get("product_description") or "") + " " + (j.get("code_info") or "")
        ndcs = sorted(set(NDC.findall(text)) | set((j.get("openfda") or {}).get("package_ndc", [])))
        cd = j.get("center_classification_date") or ""
        out[rid] = {"lots": re.sub(r"\s+", " ", (j.get("code_info") or "").strip())[:240], "ndc": ndcs[:8],
                    "qty": (j.get("product_quantity") or "").strip(), "classified": f"{cd[:4]}-{cd[4:6]}-{cd[6:8]}" if len(cd) == 8 else ""}
    return out
