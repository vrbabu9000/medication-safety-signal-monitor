"""Unit check for code review R5, R6, R12 and R13 (2026-11-28): FAERS analytics builders on a tiny made-up dataset.

Fake cases span 2026q2, 2026q3 and 2027q1 (quarters the real data does not have yet), plus one case with a null fda_date,
one date after its quarter's end, and cases with no sender row. Runs ontology_faers_analytics.compute_faers_analytics,
app_design_e_build.build_fa and build_tl, then checks:
  R5  no crash on q3 / a new year; window "q1" = earliest quarter file; "new in latest file" = latest vs all earlier files
  R6  a null fda_date is skipped (not a crash), in all three
  R12 a week whose top sender is "NOT STATED" is never a batch
  R13 every week start lies inside its quarter (the date is clamped to the quarter's real last day)
No real data, no network. Run: .venv/bin/python foundry/tools/local_run/test_quarters_and_nulls.py   (exit 0 = all pass)
"""
import datetime
import importlib.util
import os
import sys

import polars as pl

HERE = os.path.dirname(os.path.abspath(__file__))
ONT = os.path.join(HERE, "..", "..", "pipelines", "ontology")
sys.path.insert(0, HERE)
import run_local  # noqa: E402

run_local.install_stubs(os.path.join(HERE, "out"))


def load(name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(ONT, name + ".py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


class T:  # stand-in for a Foundry input
    def __init__(self, df):
        self.df = df

    def polars(self, lazy=False):
        return self.df.lazy() if lazy else self.df


class Out:  # stand-in for a Foundry output
    def write_table(self, df):
        self.df = df


RX, NAME = "999", "testdrug"
# caseid, quarter, fda_date
CASES = [("c1", "2026q2", "2026-05-04"), ("c2", "2026q2", "2026-05-05"),
         ("c3", "2026q3", "2026-07-15"), ("c4", "2026q3", "2026-10-02"),   # c4: date after Q3 end -> clamped to 30 Sep
         ("c5", "2026q3", None)]                                           # c5: null fda_date (R6)
CASES += [(f"n{i}", "2027q1", "2027-01-05") for i in range(60)]           # a 60-report week in a new year, mostly no sender
SENDERS = {"c1": "ACME", "c2": "ACME", "c3": "ACME", "c4": "ACME"} | {f"n{i}": "ACME" for i in range(5)}


def frames():
    n = len(CASES)
    cases = pl.DataFrame({"caseid": [c[0] for c in CASES], "primaryid": [c[0] + "1" for c in CASES], "quarter": [c[1] for c in CASES],
                          "fda_date": [c[2] for c in CASES], "event_dt": [""] * n, "occp_cod": ["MD"] * n, "occr_country": ["US"] * n,
                          "person_key": [""] * n, "dup_suppressed": [False] * n, "n_drug_rows": [1] * n},
                         schema_overrides={"fda_date": pl.Utf8})
    dr = [(c[0], "Headache") for c in CASES] + [(f"n{i}", "Newterm") for i in range(6)]
    drug_reaction = pl.DataFrame({"caseid": [d[0] for d in dr], "ingredient_rxcui": [RX] * len(dr), "pt": [d[1] for d in dr],
                                  "dup_suppressed": [False] * len(dr)})
    case_reactions = drug_reaction.select("caseid", "pt", "dup_suppressed")
    senders = pl.DataFrame({"caseid": list(SENDERS), "mfr_sndr": list(SENDERS.values())})
    ingredients = pl.DataFrame({"ingredient_rxcui": [RX], "ingredient_name": [NAME]})
    outcomes = pl.DataFrame({"caseid": ["c1"], "worst": ["death"]})
    indications = pl.DataFrame({"caseid": ["c1"], "ingredient_rxcui": [RX], "indi_pt": ["Pain"]})
    recalls = pl.DataFrame({"recall_number": ["D-0001-2026"], "termination_date": [None]}, schema_overrides={"termination_date": pl.Utf8})
    return {k: T(v) for k, v in dict(cases=cases, drug_reaction=drug_reaction, case_reactions=case_reactions, senders=senders,
                                      ingredients=ingredients, outcomes=outcomes, indications=indications, recalls=recalls).items()}


def in_quarter(week, quarter, q_end):
    """A week start may be up to 6 days before the quarter starts (the Monday of the first day), never after its end."""
    y, q = int(quarter[:4]), quarter[4:]
    first = datetime.date(y, {"q1": 1, "q2": 4, "q3": 7, "q4": 10}[q], 1)
    last = datetime.date.fromisoformat(f"{y}-{q_end[q]}")
    return first - datetime.timedelta(days=6) <= week <= last


def main():
    fails = []

    def check(ok, msg):
        print(("PASS " if ok else "FAIL ") + msg)
        if not ok:
            fails.append(msg)

    f = frames()
    valid = [c for c in CASES if c[2] is not None]

    # 1) ontology_faers_analytics (Foundry transform)
    an = load("ontology_faers_analytics")
    w_out, p_out = Out(), Out()
    an.compute_faers_analytics(w_out, p_out, f["cases"], f["drug_reaction"], f["senders"], f["ingredients"], f["outcomes"], f["indications"])
    wk, pr = w_out.df, p_out.df
    check(wk["reports"].sum() == len(valid), f"analytics: null fda_date skipped ({wk['reports'].sum()} reports = {len(valid)} with a date)")
    q1 = pr.filter(pl.col("window") == "q1")["reports"][0]
    check(q1 == 2, f"analytics: window 'q1' = earliest file 2026q2 ({q1} reports, expected 2)")
    check(pr.filter(pl.col("window") == "all")["reports"][0] == len(valid), "analytics: window 'all' = every file")
    check(all(w.weekday() == 0 for w in wk["week"]), "analytics: every week is a Monday")
    check(datetime.date(2026, 9, 28) in wk["week"].to_list() and datetime.date(2026, 10, 5) not in wk["week"].to_list(),
          "analytics: 2 Oct (after Q3 end) clamped into the week of 28 Sep (R13)")
    batch_ns = wk.filter(pl.col("is_batch") & (pl.col("top_sender") == "NOT STATED")).height
    big = wk.filter(pl.col("week") == datetime.date(2027, 1, 4))
    check(big["is_spike"][0] and big["top_sender"][0] == "NOT STATED" and not big["is_batch"][0] and batch_ns == 0,
          "analytics: 60-report week led by NOT STATED is a spike but not a batch (R12)")

    # 2) app_design_e_build (payload builders)
    b = load("app_design_e_build")
    shown = [{"key": NAME + "-headache", "drug": NAME, "pt": "Headache", "n": len(valid), "ic025": 1.0}]
    cases_df = b.load_cases(f["cases"])
    fa = b.build_fa(cases_df, f["drug_reaction"], f["senders"], f["ingredients"], f["outcomes"], f["indications"], shown, "test")
    d = fa["drugs"][NAME]
    check(d["all"]["n"] == len(valid), f"build_fa: null fda_date skipped ({d['all']['n']} = {len(valid)})")
    check(d["q1"]["n"] == 2, "build_fa: window 'q1' = earliest file 2026q2")
    check(d["newQ2"]["clinical"]["count"] == 1 and d["newQ2"]["clinical"]["top"][0][:2] == ["Newterm", 6],
          "build_fa: 'new in latest file' = 2027q1 vs all earlier files (Newterm, 6 reports)")
    check(all(not x["batch"] for x in d["batchWeeks"] if x["sender"] == "NOT STATED") and any(x["sender"] == "NOT STATED" for x in d["batchWeeks"]),
          "build_fa: NOT STATED spike week listed, not flagged as batch (R12)")
    check("Q2 2026" in fa["rules"]["q1"] and "Q1 2027" in fa["rules"]["newQ2"], f"build_fa: rule texts name the real files: {fa['rules']['newQ2']!r}")
    check(all(in_quarter(datetime.date.fromisoformat(w), "2027q1" if w >= "2027" else ("2026q3" if w >= "2026-06-29" else "2026q2"), b.QUARTER_END)
              for w in fa["weeks"]), "build_fa: every week start inside its quarter (R13)")

    tl = b.build_tl(cases_df, f["drug_reaction"], f["case_reactions"], f["ingredients"], f["recalls"], shown, [], "test")
    t = tl["drugs"][NAME]
    check(t["total"] == len(valid) and tl["quarters"] == ["2026q2", "2026q3", "2027q1"], f"build_tl: null skipped, quarters {tl['quarters']}")
    check(tl["periods"][-1] == "2027-01" and "2026-10" not in tl["periods"], "build_tl: 2 Oct kept in its Q3 file (month 2026-09)")
    check(set(tl["signals"][NAME + "-headache"]["asOfQuarter"]) == {"2026q2", "2026q3", "2027q1"}, "build_tl: as-of window per quarter, any year")

    print(f"\n{'ALL PASS' if not fails else str(len(fails)) + ' FAILED'}")
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main())
