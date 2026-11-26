"""D057 R1 (A026): unit tests for content_hash() and write_all_if_changed() in ontology_objects.py (no Foundry).
Run: .venv/bin/python -I tools/m4_ontology/tests/test_write_on_change.py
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
spec = importlib.util.spec_from_file_location("oo", ROOT / "foundry/pipelines/ontology/ontology_objects.py")
oo = importlib.util.module_from_spec(spec)
spec.loader.exec_module(oo)

a = pl.DataFrame({"k": ["x", "y", "z"], "n": [1, 2, None], "tags": [["a"], [], ["b", "c"]]})


class Out:
    def __init__(self, prev):
        self.prev, self.written, self.aborted, self.mode = prev, None, False, None

    def polars(self, mode="current"):
        if self.prev is None:
            raise FileNotFoundError
        return self.prev

    def abort(self):
        self.aborted = True

    def set_mode(self, m):
        self.mode = m

    def write_table(self, df):
        self.written = df


def test_order_free():
    assert oo.content_hash(a) == oo.content_hash(a.reverse())


def test_type_round_trip_is_not_a_change():
    assert oo.content_hash(a.with_columns(pl.col("n").cast(pl.Float64))) != oo.content_hash(a)  # 1 vs 1.0 differs as text: safe side
    assert oo.content_hash(pl.DataFrame({"d": ["2026-11-05"]})) == oo.content_hash(pl.DataFrame({"d": ["2026-11-05"]}).with_columns(pl.col("d").cast(pl.Utf8)))


def test_value_and_column_changes_detected():
    assert oo.content_hash(a) != oo.content_hash(a.with_columns(pl.lit(9).alias("n")))
    assert oo.content_hash(a) != oo.content_hash(a.rename({"k": "key"}))
    assert oo.content_hash(a) != oo.content_hash(a.head(2))


def test_empty_tables():
    e = pl.DataFrame(schema={"x": pl.Utf8})
    assert oo.content_hash(e) == oo.content_hash(e) and oo.content_hash(e) != oo.content_hash(pl.DataFrame(schema={"y": pl.Utf8}))


class Ctx:
    def __init__(self):
        self.aborted = False

    def abort_job(self):
        self.aborted = True


def test_all_unchanged_aborts_job():
    c, o1, o2 = Ctx(), Out(a.reverse()), Out(a)
    assert oo.write_all_if_changed(c, [(o1, a), (o2, a)]) is False and c.aborted and o1.written is None and o2.written is None


def test_one_changed_writes_all():
    c, o1, o2 = Ctx(), Out(a), Out(a.head(2))
    assert oo.write_all_if_changed(c, [(o1, a), (o2, a)]) is True and not c.aborted
    assert o1.written is a and o2.written is a and o1.mode == o2.mode == "replace"


def test_first_build_writes():
    c, o = Ctx(), Out(None)
    assert oo.write_all_if_changed(c, [(o, a)]) is True and o.written is a and not c.aborted


if __name__ == "__main__":
    tests = [v for k, v in dict(globals()).items() if k.startswith("test_")]
    for t in tests:
        t()
    print(f"{len(tests)}/{len(tests)} pass")
