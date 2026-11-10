"""M1 / T3.3 — local prototype of outlier handling for the signal list (A021).

Reads the local pipeline outputs (foundry/tools/local_run/out/) and the raw FAERS DEMO files, then adds:
  1. ic025      — shrunk disproportionality score (BCPNN information component, lower 95% bound; Noren et al. 2013 approximation).
                  Small counts are pulled toward 0, so a handful of reports cannot top the list.
  2. small-count flags — c_other_reaction <= 2 ("PRR unstable") and a_drug_reaction <= 4 ("few reports").
  3. single-source cluster — one report sender carries >= 80% of the drug+reaction reports, at least 10 reports,
                  and that sender is >= 3x more concentrated here than across all of the drug's reports.
Compares the ranked list before (chi2 within drug, current rule prr_evans_v2) and after (ic025 within drug, clusters not ranked).
Writes tools/m1_outliers/out/outlier_prototype.json and prints a summary. Read-only on the inputs.

Run:  python3 -I tools/m1_outliers/outlier_prototype.py
"""
import collections, json, math, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT / "foundry/tools/local_run/out"
BULK = ROOT / "prototypes/data/_faers_bulk"
DEST = ROOT / "tools/m1_outliers/out"
CLUSTER_SHARE, CLUSTER_MIN_A, CLUSTER_LIFT = 0.8, 10, 3.0


def ic025(a, b, c, d):
    n = a + b + c + d
    e = (a + b) * (a + c) / n
    ic = math.log2((a + 0.5) / (e + 0.5))
    return ic, ic - 3.3 * (a + 0.5) ** -0.5 - 2 * (a + 0.5) ** -1.5


def jsonl(name):
    with open(OUT / name) as f:
        for line in f:
            yield json.loads(line)


def main():
    signals = list(jsonl("ontology_signal_signals.jsonl"))
    stats = {s["stat_key"]: s for s in jsonl("ontology_ae_stats.jsonl")}
    pairs = {(s["ingredient_rxcui"], s["pt"]) for s in signals}
    drugs = {s["ingredient_rxcui"] for s in signals}

    # Cases per drug+reaction and per drug (dup-suppressed rows already removed by clean_faers).
    pair_cases, drug_cases = collections.defaultdict(set), collections.defaultdict(set)
    for r in jsonl("clean_faers_drug_reaction.jsonl"):
        if r["dup_suppressed"] or r["ingredient_rxcui"] not in drugs:
            continue
        drug_cases[r["ingredient_rxcui"]].add(r["caseid"])
        if (r["ingredient_rxcui"], r["pt"]) in pairs:
            pair_cases[(r["ingredient_rxcui"], r["pt"])].add(r["caseid"])
    wanted = set().union(*drug_cases.values())

    # Sender (mfr_sndr) and drug-row count per case, from the raw DEMO + DRUG files (latest version wins).
    sender = {}
    for q in sorted(p.name for p in BULK.iterdir() if p.is_dir()):
        tag = q[2:].upper()  # 2026q1 -> 26Q1
        with open(BULK / q / "ASCII" / f"DEMO{tag}.txt", encoding="latin-1") as f:
            h = f.readline().rstrip("\n").split("$")
            i_case, i_snd = h.index("caseid"), h.index("mfr_sndr")
            for line in f:
                p = line.rstrip("\n").split("$")
                if p[i_case] in wanted:
                    sender[p[i_case]] = p[i_snd] or "(none)"
    # Note: pair_cases includes mass-polypharmacy reports (>= 30 drugs) that the PRR population leaves out (D023 v2),
    # so the sender share is over all kept reports; close enough for a prototype, exact in the Foundry version.

    rows = []
    for s in signals:
        st = stats[s["stat_key"]]
        a, b, c, d = st["a_drug_reaction"], st["b_drug_other"], st["c_other_reaction"], st["d_other_other"]
        ic, lo = ic025(a, b, c, d)
        key = (s["ingredient_rxcui"], s["pt"])
        cs = pair_cases[key]
        cnt = collections.Counter(sender.get(x, "(none)") for x in cs)
        top, top_n = cnt.most_common(1)[0] if cnt else ("", 0)
        share = top_n / len(cs) if cs else 0.0
        drug_cnt = sum(1 for x in drug_cases[s["ingredient_rxcui"]] if sender.get(x, "(none)") == top)
        drug_share = drug_cnt / len(drug_cases[s["ingredient_rxcui"]]) if drug_cases[s["ingredient_rxcui"]] else 0.0
        lift = share / drug_share if drug_share else float("inf")
        cluster = len(cs) >= CLUSTER_MIN_A and share >= CLUSTER_SHARE and lift >= CLUSTER_LIFT and top != "(none)"
        flags = []
        if cluster:
            flags.append("single_source_cluster")
        if c <= 2:
            flags.append("prr_unstable_small_c")
        if a <= 4:
            flags.append("few_reports")
        rows.append({**{k: s[k] for k in ("signal_key", "display_name", "ingredient_name", "pt", "bucket", "is_ranked",
                                           "rank_in_bucket", "caution", "prr", "prr_ci_low", "chi2_yates")},
                     "a": a, "c": c, "ic": round(ic, 3), "ic025": round(lo, 3), "top_sender": top,
                     "top_sender_share": round(share, 3), "sender_lift": round(lift, 2) if lift != float("inf") else None,
                     "flags": flags, "is_ranked_v3": s["is_ranked"] and not cluster})

    # New rank: within drug, ranked v3 rows by ic025 (desc), then chi2.
    by_drug = collections.defaultdict(list)
    for r in rows:
        if r["is_ranked_v3"]:
            by_drug[r["ingredient_name"]].append(r)
    for lst in by_drug.values():
        lst.sort(key=lambda r: (-r["ic025"], -(r["chi2_yates"] or 0)))
        for i, r in enumerate(lst, 1):
            r["rank_v3"] = i

    def top_by(key, ranked_field, n=20):
        pool = [r for r in rows if r[ranked_field] and r[key] is not None]
        return sorted(pool, key=lambda r: -r[key])[:n]

    summary = {
        "signals": len(rows),
        "ranked_before": sum(r["is_ranked"] for r in rows),
        "ranked_after": sum(r["is_ranked_v3"] for r in rows),
        "flag_counts": collections.Counter(f for r in rows for f in r["flags"]),
        "flag_counts_ranked_before": collections.Counter(f for r in rows if r["is_ranked"] for f in r["flags"]),
        "prr_null": sum(r["prr"] is None for r in rows),
        "clusters": [{k: r[k] for k in ("display_name", "a", "top_sender", "top_sender_share", "sender_lift", "prr", "is_ranked", "rank_in_bucket")}
                     for r in rows if "single_source_cluster" in r["flags"]],
        "top20_prr_before": [(r["display_name"], round(r["prr"]), r["a"], r["c"], r["flags"]) for r in top_by("prr", "is_ranked")],
        "top20_ic025_after": [(r["display_name"], r["ic025"], round(r["prr"]) if r["prr"] else None, r["a"], r["c"], r["flags"]) for r in top_by("ic025", "is_ranked_v3")],
        "drug_number_one": {d: {"before": next((r["display_name"] for r in rows if r["ingredient_name"] == d and r["is_ranked"] and r["rank_in_bucket"] == 1), None),
                                "after": lst[0]["display_name"] if lst else None} for d, lst in sorted(by_drug.items())},
        "naion": [{k: r.get(k) for k in ("display_name", "is_ranked", "rank_in_bucket", "is_ranked_v3", "rank_v3", "ic025", "top_sender", "top_sender_share", "sender_lift", "flags")}
                  for r in rows if r["pt"] == "Optic ischaemic neuropathy"],
    }
    DEST.mkdir(parents=True, exist_ok=True)
    (DEST / "outlier_prototype.json").write_text(json.dumps({"summary": summary, "rows": rows}, indent=1, default=str))
    json.dump(summary, sys.stdout, indent=1, default=str)


if __name__ == "__main__":
    main()
