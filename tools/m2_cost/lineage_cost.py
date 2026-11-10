"""M2 / T1.3 — lineage from our transform code + measured Foundry compute → "if this source changes, what reruns and what does it cost?"

Reads every foundry/pipelines/**/*.py, finds each transform's Input(...) and Output(...) dataset names, builds the dependency graph,
and for each raw source lists every downstream transform. Joins with tools/m2_cost/foundry_usage_2026-11-09.csv
(Resource Management compute-seconds over 30 days, and jobs + median job time from each dataset's History tab).

compute per build of a transform = sum of its outputs' 30-day compute-seconds / number of jobs (when both are known).
Writes tools/m2_cost/out/ripple_cost.json and prints a markdown table. Read-only.
Run:  python3 -I tools/m2_cost/lineage_cost.py
"""
import csv, json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parents[2]
PIPES = ROOT / "foundry/pipelines"
USAGE = ROOT / "tools/m2_cost/foundry_usage_2026-11-09.csv"
DEST = ROOT / "tools/m2_cost/out"
NAME = re.compile(r"""(Input|Output)\(\s*(?:[A-Z_]+\s*\+\s*)?["']([^"']+)["']\s*\)""")


def transforms():
    out = []
    for f in sorted(PIPES.rglob("*.py")):
        if "access_test" in f.name:
            continue
        text = f.read_text()
        # each decorator block runs from "@transform" to the next "def "
        for m in re.finditer(r"@transform[\s\S]*?\ndef (\w+)", text):
            block = m.group(0)
            ins = [n.rsplit("/", 1)[-1] for k, n in NAME.findall(block) if k == "Input" and not n.startswith("ri.")]
            outs = [n.rsplit("/", 1)[-1] for k, n in NAME.findall(block) if k == "Output"]
            if "GenericCompletionLanguageModelInput" in block:
                ins.append("LLM: Claude 5.5 Sonnet")
            if outs:
                out.append({"transform": f"{f.stem}.{m.group(1)}", "file": str(f.relative_to(ROOT)), "inputs": ins, "outputs": outs})
    return out


def main():
    ts = transforms()
    usage = {r["dataset"]: r for r in csv.DictReader(open(USAGE))}
    producer = {o: t["transform"] for t in ts for o in t["outputs"]}
    for t in ts:
        comp = [float(usage[o]["compute_s_30d"]) for o in t["outputs"] if o in usage and usage[o]["compute_s_30d"]]
        jobs = next((int(usage[o]["jobs"]) for o in t["outputs"] if o in usage and usage[o]["jobs"]), None)
        med = next((int(usage[o]["median_job_s"]) for o in t["outputs"] if o in usage and usage[o]["median_job_s"]), None)
        t["compute_s_30d"] = round(sum(comp), 1) if comp else None
        t["jobs"], t["median_job_s"] = jobs, med
        t["compute_s_per_build"] = round(sum(comp) / jobs, 1) if comp and jobs else None
        t["upstream"] = sorted({producer[i] for i in t["inputs"] if i in producer})

    def downstream(start):
        seen, todo = set(), [start]
        while todo:
            cur = todo.pop()
            for t in ts:
                if cur in t["upstream"] and t["transform"] not in seen:
                    seen.add(t["transform"]); todo.append(t["transform"])
        return seen

    by = {t["transform"]: t for t in ts}
    raws = [t for t in ts if t["file"].startswith("foundry/pipelines/raw/")]
    ripple = []
    for r in raws:
        chain = [r["transform"]] + sorted(downstream(r["transform"]))
        known = [by[c]["compute_s_per_build"] for c in chain if by[c]["compute_s_per_build"] is not None]
        wall = [by[c]["median_job_s"] for c in chain if by[c]["median_job_s"] is not None]
        ripple.append({"source_transform": r["transform"], "reruns": chain, "n_transforms": len(chain),
                       "n_with_cost": len(known), "compute_s_per_change": round(sum(known)), "sum_median_job_s": sum(wall)})
    DEST.mkdir(parents=True, exist_ok=True)
    (DEST / "ripple_cost.json").write_text(json.dumps({"transforms": ts, "ripple": ripple}, indent=1))

    print("| Transform | Inputs | Outputs | Jobs | Median job | Compute-s / build |\n|---|---|---|---|---|---|")
    for t in ts:
        print(f"| {t['transform']} | {', '.join(t['inputs'])} | {', '.join(t['outputs'])} | {t['jobs'] or '–'} | "
              f"{str(t['median_job_s']) + ' s' if t['median_job_s'] else '–'} | {t['compute_s_per_build'] or '–'} |")
    print("\n| Raw source transform | Transforms that rerun | Compute-s per change (known parts) | Sum of median job times |\n|---|---|---|---|")
    for r in ripple:
        print(f"| {r['source_transform']} | {r['n_transforms']} ({r['n_with_cost']} measured) | {r['compute_s_per_change']:,} | {r['sum_median_job_s']} s |")


if __name__ == "__main__":
    main()
