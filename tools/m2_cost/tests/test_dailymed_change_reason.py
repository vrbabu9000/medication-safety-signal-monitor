"""L1 unit test: the DailyMed skip decision (change_reason in raw_dailymed_spl.py), without Foundry or Spark.
Run: python3 -I tools/m2_cost/tests/test_dailymed_change_reason.py"""
import ast, pathlib

SRC = pathlib.Path(__file__).resolve().parents[3] / "foundry/pipelines/raw/raw_dailymed_spl.py"
tree = ast.parse(SRC.read_text())
fn = next(n for n in tree.body if isinstance(n, ast.FunctionDef) and n.name == "change_reason")
ns = {}
exec(compile(ast.Module(body=[fn], type_ignores=[]), str(SRC), "exec"), ns)
cr = ns["change_reason"]

prev = {("a", 1), ("b", 2)}
none_row = ("b", 2, None, None, 200, "u", "t", 4, "None", None)  # DQ42: HTTP 200 with the text "None"
cases = [
    ("first build", cr(None, {"a": 1}, 0, [], {}), "first build or no previous output"),
    ("same set, nothing downloaded", cr(prev, {"a": 1, "b": 2}, 0, [], {}), None),
    ("same set, retry came back the same", cr(prev, {"a": 1, "b": 2}, 0, [none_row], {("b", 2): (200, "None", None)}), None),
    ("same set, retry now real XML", cr(prev, {"a": 1, "b": 2}, 0, [none_row[:8] + ("<xml/>", None)], {("b", 2): (200, "None", None)}), "download"),
    ("new version", cr(prev, {"a": 1, "b": 3}, 0, [], {}), "label set changed (1 new, 1 gone)"),
    ("index error", cr(prev, {"a": 1, "b": 2}, 1, [], {}), "1 index request(s) failed"),
]
ok = 0
for name, got, want in cases:
    passed = got is None if want is None else (got is not None and got.startswith(want))
    ok += passed
    print(("PASS" if passed else "FAIL"), name, "->", got)
print(f"{ok}/{len(cases)} passed")
assert ok == len(cases)
