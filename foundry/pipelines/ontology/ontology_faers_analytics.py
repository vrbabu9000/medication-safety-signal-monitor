# Curated (gold), F-A1 (A042 slice 3 → Foundry, D069): FAERS analytics per formulary drug for the Drugs screen.
#   ontology_faers_drug_weekly   one row per drug × week (Monday, FDA-receive date): reports, top merged sender and its share,
#                                spike (> 3× the drug's median week, >= 50 reports) and batch flag (F-B1).
#   ontology_faers_drug_profile  one row per drug × window ("q1" = cases in the earliest quarter file, today Q1 2026;
#                                "all" = every quarter file loaded, today Q1 + Q2; the window name is kept for the app):
#                                reports, people (F-P1), how serious (F-S1), who reported (F-R1), top merged sender (F-M1),
#                                event-to-FDA lag, US share, indications (top 4, unknown, with a row).
# Same population as ontology_signals and the prototype: current case versions, duplicate-suppressed cases out, reports
# naming >= 30 drugs out. Logic ported from tools/timeline/faers_analytics_export.py so F-A3 can prove equal results.
# A report count is a signal for review, not proof that the drug caused anything.
#
# Mirror of Foundry repo Pipelines/pipelines_clean,
#   transforms-python/src/myproject/datasets/ontology_faers_analytics.py
import collections
import datetime
import json
import re
import statistics

import polars as pl
from transforms.api import Input, Output, transform

CLEAN = "/kestrel-01f4ab/Medication Safety Signal Monitor/Data/clean/"
CURATED = "/kestrel-01f4ab/Medication Safety Signal Monitor/Data/curated/"
MAX_DRUG_ROWS = 30
HCP, CON, LAW = {"MD", "PH", "HP", "OT"}, {"CN"}, {"LW"}
BATCH_X, BATCH_SHARE, BATCH_LIFT, BATCH_MIN, BATCH_BIG = 3, 0.8, 1.3, 50, 5
SUFFIX = {"INC", "LLC", "LTD", "LIMITED", "CO", "COMPANY", "CORP", "CORPORATION", "PLC", "AS", "AG", "SA", "GMBH", "BV", "NV", "SPA",
          "PHARMACEUTICAL", "PHARMACEUTICALS", "PHARMA", "PHARM", "INDUSTRIES", "HEALTHCARE", "US", "USA", "LABORATORIES", "AND", "THE"}
UNKNOWN_INDICATION = "Product used for unknown indication"
NOT_STATED = "NOT STATED"
# Quarter bounds from the quarter string ("2026q3" -> Jul 1 .. Sep 30), so new quarters and years need no code change (R5).
QUARTER_MONTHS = {"q1": ("01", "03"), "q2": ("04", "06"), "q3": ("07", "09"), "q4": ("10", "12")}
QUARTER_END = {"q1": "03-31", "q2": "06-30", "q3": "09-30", "q4": "12-31"}
OUT_KEY = {"death": "de", "hospital_or_life_threat": "ho", "other_serious": "os"}


def merge_name(raw):
    """F-M1: sender name -> merged company name. Uppercase, drop punctuation and legal / generic suffix words."""
    w = re.sub(r"[^A-Z0-9 ]+", " ", re.sub(r"\bA/S\b|\bS\.?A\.?$", "", (raw or "").upper())).split()
    while len(w) > 1 and w[-1] in SUFFIX:
        w.pop()
    w = [x for i, x in enumerate(w) if i == 0 or x not in {"AND", "THE"}]
    return " ".join(w) or "NOT STATED"


def week_of(fda_date, quarter):
    """Monday of the FDA-receive week, the date kept inside the case's quarter file (first .. last day of the quarter, R13)."""
    q = quarter.lower()
    d = min(max(datetime.date.fromisoformat(str(fda_date)[:10]), datetime.date.fromisoformat(f"{q[:4]}-{QUARTER_MONTHS[q[4:]][0]}-01")),
            datetime.date.fromisoformat(f"{q[:4]}-{QUARTER_END[q[4:]]}"))
    return d - datetime.timedelta(days=d.weekday())


def top1(counter):
    """Most common item; ties go to the first name in A–Z order, so every run gives the same answer."""
    return min(counter.items(), key=lambda kv: (-kv[1], str(kv[0]))) if counter else ("", 0)


def truthy(v):
    return v is True or str(v).lower() == "true"


def pct(n, d):
    return round(100 * n / d, 1) if d else None


@transform.using(weekly_out=Output(CURATED + "ontology_faers_drug_weekly"), profile_out=Output(CURATED + "ontology_faers_drug_profile"),
                 cases=Input(CLEAN + "clean_faers_cases_current"), drug_reaction=Input(CLEAN + "clean_faers_drug_reaction"),
                 senders=Input(CLEAN + "clean_faers_case_senders"), ingredients=Input(CLEAN + "clean_drug_ingredients"),
                 outcomes=Input(CLEAN + "clean_faers_case_outcomes"), indications=Input(CLEAN + "clean_faers_drug_indications"))
def compute_faers_analytics(weekly_out, profile_out, cases, drug_reaction, senders, ingredients, outcomes, indications):
    names = {r["ingredient_rxcui"]: r["ingredient_name"] for r in ingredients.polars().to_dicts()}

    case = {}
    for r in cases.polars().select("caseid", "quarter", "fda_date", "event_dt", "occp_cod", "occr_country", "person_key",
                                   "dup_suppressed", "n_drug_rows").iter_rows(named=True):
        if truthy(r["dup_suppressed"]) or int(r["n_drug_rows"] or 0) >= MAX_DRUG_ROWS or r["fda_date"] is None:
            continue
        occ = (r["occp_cod"] or "").strip()
        lag = None
        ev = r["event_dt"] or ""
        if len(ev) == 8:
            try:
                lag = (datetime.date.fromisoformat(str(r["fda_date"])[:10]) - datetime.date(int(ev[:4]), int(ev[4:6]), int(ev[6:]))).days
            except ValueError:
                lag = None
        pk = r["person_key"] or ""
        parts = pk.split("|")
        strong = len(parts) >= 5 and all(parts[i] for i in (0, 2, 3))  # F-P1: age + sex + country filled
        case[r["caseid"]] = {"q": r["quarter"], "wk": week_of(r["fda_date"], r["quarter"]),
                             "rep": "hcp" if occ in HCP else "con" if occ in CON else "law" if occ in LAW else "ns",
                             "lag": lag, "us": (r["occr_country"] or "") == "US", "pk": pk if strong else "solo:" + r["caseid"]}

    drug_cases = collections.defaultdict(set)
    for r in drug_reaction.polars().select("caseid", "ingredient_rxcui", "dup_suppressed").iter_rows(named=True):
        if not truthy(r["dup_suppressed"]) and r["caseid"] in case:
            drug_cases[r["ingredient_rxcui"]].add(r["caseid"])
    form = set().union(*drug_cases.values()) if drug_cases else set()

    sender = {r["caseid"]: merge_name(r["mfr_sndr"]) for r in senders.polars().select("caseid", "mfr_sndr").iter_rows(named=True)
              if r["caseid"] in form}
    worst = {r["caseid"]: OUT_KEY.get(r["worst"], "ns") for r in outcomes.polars().select("caseid", "worst").iter_rows(named=True)
             if r["caseid"] in form}
    indi = collections.defaultdict(lambda: collections.defaultdict(set))  # rxcui -> pt -> cases
    for r in indications.polars().select("caseid", "ingredient_rxcui", "indi_pt").iter_rows(named=True):
        if r["caseid"] in drug_cases.get(r["ingredient_rxcui"], ()):
            indi[r["ingredient_rxcui"]][r["indi_pt"]].add(r["caseid"])

    def profile(cids, rx, keep):
        cids = [c for c in cids if keep(c)]
        n = len(cids)
        o = collections.Counter(worst.get(c, "ns") for c in cids)
        rp = collections.Counter(case[c]["rep"] for c in cids)
        sm = collections.Counter(sender.get(c, "NOT STATED") for c in cids)
        top, topn = top1(sm)
        lags = [case[c]["lag"] for c in cids if case[c]["lag"] is not None and case[c]["lag"] >= 0]
        ind = {pt: {c for c in cs if keep(c)} for pt, cs in indi.get(rx, {}).items()}
        top_ind = sorted(((pt, len(cs)) for pt, cs in ind.items() if pt != UNKNOWN_INDICATION and cs), key=lambda x: (-x[1], x[0]))[:4]  # ties: name order, so every build gives the same list
        return {"reports": n, "people": len({case[c]["pk"] for c in cids}),
                "serious_death": o.get("de", 0), "serious_hospital": o.get("ho", 0), "serious_other": o.get("os", 0), "serious_none": o.get("ns", 0),
                "rep_hcp": rp.get("hcp", 0), "rep_consumer": rp.get("con", 0), "rep_lawyer": rp.get("law", 0), "rep_not_stated": rp.get("ns", 0),
                "top_sender": top, "top_sender_pct": pct(topn, n),
                "lag_median_days": round(statistics.median(lags)) if lags else None, "lag_filled_pct": pct(len(lags), n),
                "us_pct": pct(sum(case[c]["us"] for c in cids), n),
                "ind_with_row": len(set().union(*ind.values())) if ind else 0, "ind_unknown": len(ind.get(UNKNOWN_INDICATION, set())),
                "ind_top_json": json.dumps(top_ind)}

    weeks = sorted({v["wk"] for v in case.values()})
    first_q = min(v["q"] for v in case.values()) if case else None  # window "q1" = earliest quarter file (R5)
    weekly, prof = [], []
    for rx, cids in sorted(drug_cases.items(), key=lambda kv: names.get(kv[0], kv[0])):
        name = names.get(rx, rx)
        wk = collections.defaultdict(list)
        for c in cids:
            wk[case[c]["wk"]].append(c)
        vol = [len(wk.get(w, [])) for w in weeks]
        med = statistics.median(vol)
        usual = collections.Counter(sender.get(c, NOT_STATED) for c in cids)
        for w in weeks:
            cs = wk.get(w, [])
            s, k = top1(collections.Counter(sender.get(c, NOT_STATED) for c in cs)) if cs else (None, 0)
            share, base = (k / len(cs), usual[s] / len(cids)) if cs else (0.0, 0.0)
            spike = len(cs) >= BATCH_MIN and len(cs) > BATCH_X * med
            # R12: a week whose top "sender" is no sender at all is not a one-company batch
            batch = spike and s != NOT_STATED and share >= BATCH_SHARE and (share >= BATCH_LIFT * base or len(cs) >= BATCH_BIG * med)
            weekly.append({"drug": name, "ingredient_rxcui": rx, "week": w, "reports": len(cs), "median_week": float(med),
                           "x_median": round(len(cs) / med, 1) if med else None, "top_sender": s, "top_sender_pct": round(100 * share) if cs else None,
                           "usual_pct": round(100 * base) if cs else None, "is_spike": spike, "is_batch": batch})
        for window, keep in (("q1", lambda c: case[c]["q"] == first_q), ("all", lambda c: True)):
            prof.append({"drug": name, "ingredient_rxcui": rx, "window": window, **profile(cids, rx, keep)})

    weekly_out.write_table(pl.DataFrame(weekly, schema_overrides={"week": pl.Date, "median_week": pl.Float64, "x_median": pl.Float64}))
    profile_out.write_table(pl.DataFrame(prof, schema_overrides={"top_sender_pct": pl.Float64, "lag_median_days": pl.Int64,
                                                                 "lag_filled_pct": pl.Float64, "us_pct": pl.Float64}))
