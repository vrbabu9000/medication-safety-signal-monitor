"""A037 / W4 — group the compute ledger into loads (one Foundry build = one load) and export the pipeline graph.

Inputs (read-only, all local):
  tools/m2_cost/ledger_2026-11-26.json   (rows from the app's /ledger page, A035)
  foundry/pipelines/**/*.py              (lineage via lineage_cost.transforms(); @incremental read from the code)
Output:
  docs/02-design-thinking/site-designs-v2/E-tool/loads.js   (window.LOADS, window.GRAPH for the design prototype)
Run:  python3 -I tools/m2_cost/loads_export.py
"""
import collections
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools/m2_cost"))
from lineage_cost import transforms  # noqa: E402

LEDGER = ROOT / "tools/m2_cost/ledger_2026-11-26.json"
DEST = ROOT / "docs/02-design-thinking/site-designs-v2/E-tool/loads.js"

PLAIN = {  # transform -> short plain name shown in the tool
    "raw_dailymed_spl.compute": "Labels: pull",
    "raw_faers_quarters.compute": "Side-effect reports: pull",
    "raw_openfda_enforcement.compute": "Recalls: pull",
    "raw_openfda_products.compute_drugsfda": "Products: FDA approvals pull",
    "raw_openfda_products.compute_ndc": "Products: NDC pull",
    "raw_rxnorm.compute": "Drug names: pull",
    "clean_drug_identity.compute_ingredients": "Drug identity: ingredients",
    "clean_drug_identity.compute_identity": "Drug identity: names",
    "clean_drug_identity.compute_product_map": "Drug identity: products",
    "clean_drug_identity.compute_package_map": "Drug identity: packages",
    "clean_faers.compute_faers": "Reports: clean (full)",
    "clean_faers_incremental.compute_state": "Reports: clean (incremental state)",
    "clean_faers_incremental.compute_outputs": "Reports: clean (incremental output)",
    "clean_faers_senders.compute_senders": "Reports: senders",
    "clean_label_product_map.compute": "Labels: match to products",
    "clean_labels.compute_label_versions": "Labels: versions",
    "clean_labels.compute_label_sections": "Labels: safety sections",
    "clean_recalls.compute_recalls_current": "Recalls: clean",
    "clean_recalls.compute_recall_product_match": "Recalls: match to products",
    "ai_label_extraction.compute": "Labels: AI reader",
    "ontology_signals.compute": "Signals: score",
    "ontology_objects.compute_drugs": "Objects: drugs",
    "ontology_objects.compute_products": "Objects: products",
    "ontology_objects.compute_labels": "Objects: labels",
    "ontology_objects.compute_recalls": "Objects: recalls",
    "ontology_objects.compute_triage_seed": "Objects: decisions seed",
    "ontology_changes.compute_changes": "Changes: detect",
    "ontology_changes.compute_source_status": "Changes: source status",
    "monitoring.compute": "Checks",
    "monitoring_run_log.compute": "Run log",
    "(unknown transform)": "Access test (old)",
}
COL = {"raw": 0, "clean": 1, "ai": 2, "ontology": 3, "monitoring": 4}


# What each change-aware pipeline really does (read from the code 2026-11-27; evaluator round 1 finding #1).
# Everything not listed rewrites all rows every run = "Full rebuild", even when it reads its previous output.
TYPE = {
    "raw_dailymed_spl.compute": "Skips if unchanged",          # aborts both outputs when the label index is the same
    "ontology_objects.compute_drugs": "Skips if unchanged",    # write_all_if_changed -> abort_job()
    "ontology_objects.compute_products": "Skips if unchanged",
    "ontology_objects.compute_labels": "Skips if unchanged",
    "ontology_objects.compute_recalls": "Skips if unchanged",
    "ontology_objects.compute_triage_seed": "Skips if unchanged",
    "ai_label_extraction.compute": "Cached",                   # model called only for new cache keys; output replaced
    "clean_faers_incremental.compute_state": "New data only",  # processes only quarters not yet in its state
}


def type_of(t):
    return TYPE.get(t, "Full rebuild")


def stage_of(t):
    s = t.split(".")[0].split("_")[0]
    return s if s in COL else ("ai" if s == "ai" else "raw")


def main():
    rows = json.load(open(LEDGER))["rows"]
    builds = collections.defaultdict(list)
    for r in rows:
        builds[r["buildRid"]].append(r)
    loads = []
    for b, js in builds.items():
        js.sort(key=lambda r: r["started"])
        causes = [r["cause"] for r in js if r["cause"].startswith("New pull")]
        trig = causes[0].replace("New pull: ", "") if causes else "Rebuild by hand"
        pipes = [{
            "t": r["transform"], "name": PLAIN.get(r["transform"], r["transform"]), "stage": stage_of(r["transform"]),
            "type": type_of(r["transform"]),
            "s": r["seconds"], "cs": r["computeS"], "basis": r["basis"], "wrote": r["wrote"], "ok": r["status"] == "SUCCEEDED",
        } for r in js]
        loads.append({
            "id": b.rsplit(".", 1)[-1][:8], "start": js[0]["started"][:16].replace("T", " "), "day": js[0]["day"],
            "trigger": trig, "new": bool(causes), "n": len(pipes), "cs": sum(p["cs"] for p in pipes),
            "s": sum(p["s"] for p in pipes), "wrote": sum(1 for p in pipes if p["wrote"]),
            "failed": sum(1 for p in pipes if not p["ok"]), "pipes": pipes,
        })
    loads.sort(key=lambda l: l["start"])
    ts = transforms()
    producer = {o: t["transform"] for t in ts for o in t["outputs"]}
    nodes = sorted({t["transform"] for t in ts}, key=lambda t: (COL[stage_of(t)], t))
    edges = sorted({(producer[i], t["transform"]) for t in ts for i in t["inputs"] if i in producer and producer[i] != t["transform"]})
    graph = {"nodes": [{"t": t, "name": PLAIN.get(t, t), "stage": stage_of(t), "col": COL[stage_of(t)],
                        "type": type_of(t)} for t in nodes],
             "edges": [list(e) for e in edges]}
    DEST.parent.mkdir(parents=True, exist_ok=True)
    DEST.write_text("// generated by tools/m2_cost/loads_export.py from ledger_2026-11-26.json; do not edit\n"
                    f"window.LOADS = {json.dumps(loads, separators=(',', ':'))};\n"
                    f"window.GRAPH = {json.dumps(graph, separators=(',', ':'))};\n")
    tot = sum(l["cs"] for l in loads)
    top = sorted(loads, key=lambda l: -l["cs"])[:3]
    print(f"{len(loads)} loads · {sum(l['n'] for l in loads)} pipeline runs · {tot} compute-s · {len(nodes)} nodes, {len(edges)} edges")
    print("top:", [(l["start"], l["trigger"], l["n"], l["cs"]) for l in top])
    print("last:", loads[-1]["start"], loads[-1]["n"], loads[-1]["cs"])


if __name__ == "__main__":
    main()
