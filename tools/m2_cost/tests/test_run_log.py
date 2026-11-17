"""T1.2 run log: unit tests for fingerprint() and run_rows() (pure functions, no Foundry).
Run: .venv/bin/python -I tools/m2_cost/tests/test_run_log.py
"""
import importlib.util
import pathlib
import sys
import types

import polars as pl

ROOT = pathlib.Path(__file__).resolve().parents[3]
api = types.ModuleType("transforms.api")
api.Input = api.Output = lambda *a, **k: None
api.incremental = lambda *a, **k: (lambda f: f)
api.transform = types.SimpleNamespace(using=lambda **k: (lambda f: f))
sys.modules["transforms"], sys.modules["transforms.api"] = types.ModuleType("transforms"), api
spec = importlib.util.spec_from_file_location("rl", ROOT / "foundry/pipelines/monitoring/monitoring_run_log.py")
rl = importlib.util.module_from_spec(spec)
spec.loader.exec_module(rl)

a = pl.DataFrame({"k": ["x", "y", "z"], "v": [1, 2, 3], "retrieved_at": ["t1", "t1", "t1"]})


def test_order_free_and_ignores_timestamps():
    b = a.reverse().with_columns(pl.lit("t2").alias("retrieved_at"))
    assert rl.fingerprint(a) == rl.fingerprint(b)


def test_content_change_detected():
    assert rl.fingerprint(a) != rl.fingerprint(a.with_columns(pl.when(pl.col("k") == "y").then(9).otherwise(pl.col("v")).alias("v")))


def test_empty():
    assert rl.fingerprint(a.head(0)) == "empty"


def test_first_then_same_then_changed():
    r1 = rl.run_rows("2026-11-10T01", [("clean", "d", a)], None)
    assert r1["changed"].to_list() == [True] and r1["detail"][0] == "first run" and r1["rows_delta"][0] is None
    r2 = rl.run_rows("2026-11-10T02", [("clean", "d", a.reverse())], r1)
    assert r2["changed"].to_list() == [False] and r2["rows_delta"][0] == 0 and r2["detail"][0] == "same content"
    r3 = rl.run_rows("2026-11-10T03", [("clean", "d", a.head(2))], pl.concat([r1, r2]))
    assert r3["changed"].to_list() == [True] and r3["rows_delta"][0] == -1


def test_ai_self_report():
    ext = pl.DataFrame({"from_cache": [True, False, False], "prompt_tokens": [100, 200, None], "completion_tokens": [10, 20, 5]})
    calls, tokens, hits, detail = rl.self_report("ai_label_section_extractions", ext)
    assert (calls, tokens, hits) == (2, 225, 1) and "2 model calls" in detail


def test_pull_log_self_report():
    log = pl.DataFrame({"checked_at": ["2026-11-09T19:51", "2026-11-09T19:56"], "changed": ["true", "false"],
                        "reason": ["new label", "no change"], "n_setids": [1322, 1322], "n_index_errors": [0, 0],
                        "n_downloads": [3, 0], "n_reused": [1319, 1322]})
    _, _, hits, detail = rl.self_report("raw_dailymed_pull_log", log)
    assert hits == 1322 and "no change" in detail and "0 downloads" in detail


if __name__ == "__main__":
    tests = [v for k, v in dict(globals()).items() if k.startswith("test_")]
    for t in tests:
        t()
    print(f"{len(tests)}/{len(tests)} pass")
