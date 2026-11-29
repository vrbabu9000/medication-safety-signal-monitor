"""F-A3: equality check — Foundry transform outputs vs the prototype's faers.js (A042 slice 3).

Compares, per drug: the 27 weekly counts, every spike / batch week (week, reports, top sender, share, usual share, batch flag),
and the q1 / all profiles (reports, people, how serious, who reported, top sender + share, lag, US share, indications).
Reads:  foundry/tools/local_run/out/ontology_faers_drug_weekly.jsonl, ontology_faers_drug_profile.jsonl
        (or CSV/JSON exports of the same Foundry datasets passed with --weekly / --profile)
        docs/02-design-thinking/site-designs-v2/E-tool/faers.js
Run:    python3 -I tools/timeline/check_faers_foundry.py
Exit 0 = all equal; prints every difference otherwise.
"""
import argparse
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT / "foundry/tools/local_run/out"
FA_JS = ROOT / "docs/02-design-thinking/site-designs-v2/E-tool/faers.js"


def rows(p):
    return [json.loads(l) for l in open(p, encoding="utf-8")]


def num(v):
    if v in (None, "", "None", "null"):
        return None
    f = float(v)
    return int(f) if f == int(f) else f


def b(v):
    return v is True or str(v).lower() == "true"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--weekly", default=OUT / "ontology_faers_drug_weekly.jsonl")
    ap.add_argument("--profile", default=OUT / "ontology_faers_drug_profile.jsonl")
    a = ap.parse_args()
    fa = json.loads(re.search(r"window\.FA\s*=\s*(\{.*\});?\s*$", FA_JS.read_text(encoding="utf-8"), re.S).group(1))
    weekly, prof = rows(a.weekly), rows(a.profile)
    diffs, checks = [], 0

    def eq(what, got, want):
        nonlocal checks
        checks += 1
        if got != want:
            diffs.append(f"{what}: Foundry {got!r} vs prototype {want!r}")

    weeks = fa["weeks"]
    for d, f in fa["drugs"].items():
        w = sorted((r for r in weekly if r["drug"] == d), key=lambda r: r["week"])
        eq(f"{d} weeks", [str(r["week"])[:10] for r in w], weeks)
        eq(f"{d} weekly counts", [num(r["reports"]) for r in w], f["weekly"])
        eq(f"{d} median week", num(w[0]["median_week"]) if w else None, f["medianWeek"])
        got = [{"week": str(r["week"])[:10], "n": num(r["reports"]), "x": num(r["x_median"]), "sender": r["top_sender"],
                "share": num(r["top_sender_pct"]), "usual": num(r["usual_pct"]), "batch": b(r["is_batch"])} for r in w if b(r["is_spike"])]
        want = [{k: x[k] for k in ("week", "n", "x", "sender", "share", "usual", "batch")} for x in f["batchWeeks"]]
        eq(f"{d} spike weeks", got, want)
        for win in ("q1", "all"):
            p = next((r for r in prof if r["drug"] == d and r["window"] == win), None)
            q = f[win]
            if p is None:
                diffs.append(f"{d} {win}: no profile row"); continue
            eq(f"{d} {win} reports", num(p["reports"]), q["n"])
            eq(f"{d} {win} people", num(p["people"]), q["people"])
            eq(f"{d} {win} serious", [num(p[k]) for k in ("serious_death", "serious_hospital", "serious_other", "serious_none")],
               [q["out"][k] for k in ("de", "ho", "os", "ns")])
            eq(f"{d} {win} reporters", [num(p[k]) for k in ("rep_hcp", "rep_consumer", "rep_lawyer", "rep_not_stated")],
               [q["rep"][k] for k in ("hcp", "con", "law", "ns")])
            eq(f"{d} {win} top sender", (p["top_sender"], num(p["top_sender_pct"])), (q["sender"], q["senderShare"]))
            eq(f"{d} {win} lag", (num(p["lag_median_days"]), num(p["lag_filled_pct"])), (q["lagMedian"], q["lagFilled"]))
            eq(f"{d} {win} US share", num(p["us_pct"]), q["us"])
            ind = f["indication"][win]
            eq(f"{d} {win} indications (with row, unknown)", (num(p["ind_with_row"]), num(p["ind_unknown"])), (ind["withRow"], ind["unknown"]))
            eq(f"{d} {win} top indications", json.loads(p["ind_top_json"]), ind["top"])
    print(f"{checks} checks · {checks - len(diffs)} equal · {len(diffs)} different")
    for x in diffs:
        print(" -", x)
    sys.exit(1 if diffs else 0)


if __name__ == "__main__":
    main()
