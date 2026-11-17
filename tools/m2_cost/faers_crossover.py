"""M2 / T1.4 — FAERS crossover: full rebuild vs incremental, timed at 2..6 quarters on public FAERS files.

Runs the real transform functions (foundry/pipelines/clean/clean_faers.py and clean_faers_incremental.py) with the
local stand-ins from run_local.py. Outputs and the incremental state are written as **parquet** (what Foundry stores),
not JSON, so the read-back / write cost of the state is closer to Foundry's.

  full rebuild at N      = compute_faers over quarters 1..N                       (1 build)
  incremental at N       = compute_state adding quarter N to the saved state of 1..N-1 + compute_outputs   (2 builds)

Local seconds measure the data work only. Foundry also pays a start-up per build (container, Spark/polars env);
the incremental path pays it twice. The calibration run (2026q1+q2, the exact O2 pair) lets us split Foundry's
measured times into "scale x local work + start-up". That projection is an estimate and is labelled as one.

Data: prototypes/data/_faers_bench/data/<quarter>/{ASCII,Deleted}/*.txt (git-ignored; FDA public files).
Run:  .venv/bin/python -I tools/m2_cost/faers_crossover.py            (about 10 minutes)
Writes tools/m2_cost/out/faers_crossover.json
"""
import importlib.util
import json
import os
import pathlib
import shutil
import statistics
import sys
import time

import polars as pl

ROOT = pathlib.Path(__file__).resolve().parents[2]
DATA = ROOT / "prototypes/data/_faers_bench/data"
WORK = ROOT / "prototypes/data/_faers_bench/work"
IDENTITY = ROOT / "foundry/tools/local_run/out/clean_drug_identity.jsonl"
DEST = ROOT / "tools/m2_cost/out"
SERIES = ["2025q1", "2025q2", "2025q3", "2025q4", "2026q1", "2026q2"]
CALIB = ["2026q1", "2026q2"]
REPEATS = 2

sys.path.insert(0, str(ROOT / "foundry/tools/local_run"))
import run_local  # noqa: E402

run_local.install_stubs(str(WORK))


def load(name):
    spec = importlib.util.spec_from_file_location(name, ROOT / f"foundry/pipelines/clean/{name}.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


full_mod, inc_mod = load("clean_faers"), load("clean_faers_incremental")


class Files:
    """Files dataset holding only the chosen quarters (a folder of symlinks)."""
    def __init__(self, quarters):
        self.root = WORK / ("files_" + "_".join(quarters))
        if not self.root.exists():
            self.root.mkdir(parents=True)
            for q in quarters:
                os.symlink(os.path.realpath(DATA / q), self.root / q)
        self.fi = run_local.FakeInput.__new__(run_local.FakeInput)
        self.fi.root = str(self.root)

    def filesystem(self):
        return self.fi.filesystem()


class Table:
    def __init__(self, path):
        self.path = path

    def polars(self, mode="current", lazy=False):
        if not self.path.exists():
            raise FileNotFoundError(self.path)
        df = pl.read_parquet(self.path)
        return df.lazy() if lazy else df

    def set_mode(self, mode):
        pass

    def write_table(self, df):
        self.path.parent.mkdir(parents=True, exist_ok=True)
        (df.collect() if hasattr(df, "collect") else df).write_parquet(self.path)


class Identity:
    def polars(self):
        return pl.read_ndjson(IDENTITY, infer_schema_length=None)


def t(dirname, name):
    return Table(WORK / dirname / f"{name}.parquet")


def run_full(quarters, tag):
    d = f"full_{tag}"
    shutil.rmtree(WORK / d, ignore_errors=True)
    t0 = time.perf_counter()
    full_mod.compute_faers(t(d, "cases"), t(d, "reactions"), t(d, "drug_reaction"), Files(quarters), Identity())
    return time.perf_counter() - t0


def run_incremental(quarters, tag):
    """Build the state one quarter at a time (as Foundry would, one build per new quarter); time each step."""
    d = f"inc_{tag}"
    shutil.rmtree(WORK / d, ignore_errors=True)
    steps = []
    for n in range(1, len(quarters) + 1):
        files = Files(quarters[:n])  # quarter n arrives
        t0 = time.perf_counter()
        inc_mod.compute_state(t(d, "state_cases"), t(d, "state_suspects"), t(d, "state_reac"), t(d, "log"), files, Identity())
        t1 = time.perf_counter()
        inc_mod.compute_outputs(t(d, "cases"), t(d, "reactions"), t(d, "drug_reaction"),
                                t(d, "state_cases"), t(d, "state_suspects"), t(d, "state_reac"))
        t2 = time.perf_counter()
        state_mb = sum((WORK / d / f"{x}.parquet").stat().st_size for x in ("state_cases", "state_suspects", "state_reac")) / 1e6
        steps.append({"n_quarters": n, "added": quarters[n - 1], "state_s": t1 - t0, "outputs_s": t2 - t1, "state_mb": round(state_mb, 1)})
    return steps, d


def same(full_dir, inc_dir):
    """Row-for-row equality of the 3 outputs (sorted), the step-10 gate."""
    res = {}
    for name in ("cases", "reactions", "drug_reaction"):
        a, b = t(full_dir, name).polars(), t(inc_dir, name).polars()
        b = b.select(a.columns).cast(a.schema)
        a, b = a.sort(a.columns), b.sort(a.columns)
        res[name] = {"rows": a.height, "equal": a.height == b.height and a.equals(b)}
    return res


def main():
    WORK.mkdir(parents=True, exist_ok=True)
    out = {"repeats": REPEATS, "series": SERIES, "full": [], "incremental": [], "calibration": {}}

    # Incremental series 1..6 (REPEATS times), keep the median per step.
    inc_runs = []
    for r in range(REPEATS):
        steps, inc_dir = run_incremental(SERIES, f"series_r{r}")
        inc_runs.append(steps)
        print("inc run", r, [(s["n_quarters"], round(s["state_s"], 1), round(s["outputs_s"], 1)) for s in steps], flush=True)
    for i, s in enumerate(inc_runs[0]):
        out["incremental"].append({**s, "state_s": round(statistics.median(run[i]["state_s"] for run in inc_runs), 2),
                                   "outputs_s": round(statistics.median(run[i]["outputs_s"] for run in inc_runs), 2)})

    for n in range(2, len(SERIES) + 1):
        secs = [run_full(SERIES[:n], f"n{n}") for _ in range(REPEATS)]
        out["full"].append({"n_quarters": n, "seconds": round(statistics.median(secs), 2), "runs": [round(x, 2) for x in secs]})
        print("full", n, secs, flush=True)

    out["equality_at_6"] = same("full_n6", inc_dir)
    print("equal at 6:", out["equality_at_6"], flush=True)

    # Calibration on the exact O2 pair (2026q1 + 2026q2), measured in Foundry: full 32 s; incremental state 62 s + outputs 26 s.
    c_full = statistics.median(run_full(CALIB, "calib") for _ in range(REPEATS))
    c_inc = [run_incremental(CALIB, f"calib_r{r}")[0][-1] for r in range(REPEATS)]
    out["calibration"] = {"quarters": CALIB, "local_full_s": round(c_full, 2),
                          "local_state_s": round(statistics.median(s["state_s"] for s in c_inc), 2),
                          "local_outputs_s": round(statistics.median(s["outputs_s"] for s in c_inc), 2),
                          "foundry_full_s": 32, "foundry_state_s": 62, "foundry_outputs_s": 26}
    DEST.mkdir(parents=True, exist_ok=True)
    (DEST / "faers_crossover.json").write_text(json.dumps(out, indent=1))
    print(json.dumps(out, indent=1))


if __name__ == "__main__":
    main()
