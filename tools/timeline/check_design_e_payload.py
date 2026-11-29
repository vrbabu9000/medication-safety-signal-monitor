"""Equality check: Foundry dataset app_design_e_payload vs the four design-E data files (FA, TL, ASOF_DATA, RCODES).

For each key, json.loads(row.json) is deep-compared with the object assigned to window.<key> in the E-tool .js file.
Ignored: the build date only (FA "generated", TL notes.generated). Numbers compare by value (JSON has one number type:
1 == 1.0), everything else by value and type. Two results per key:
  strict     the objects as they are
  tie-order  the same after putting the known tie groups of the local file in A–Z order (ASOF_DATA labels / recalls
             within one date, FA senderMerges names with equal counts). The local exporters kept those ties in file row
             order, which is not stable; the payload breaks them A–Z. "tie-order equal" = same content, only that order differs.
Reads:  foundry/tools/local_run/out/app_design_e_payload.jsonl (or --payload: JSONL / JSON / CSV export of the dataset)
        docs/02-design-thinking/site-designs-v2/E-tool/{faers,timeline,asof,recall_codes}.js
Run:    python3 -I tools/timeline/check_design_e_payload.py [--payload FILE] [--show 10]
Exit 0 = all four keys equal (tie-order), 1 otherwise.
"""
import argparse
import copy
import csv
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
E_TOOL = ROOT / "docs/02-design-thinking/site-designs-v2/E-tool"
FILES = {"FA": "faers.js", "TL": "timeline.js", "ASOF_DATA": "asof.js", "RCODES": "recall_codes.js"}
IGNORE = {"FA": [("generated",)], "TL": [("notes", "generated")], "ASOF_DATA": [], "RCODES": []}


def load_js(key):
    src = (E_TOOL / FILES[key]).read_text(encoding="utf-8")
    m = re.search(r"window\." + key + r"\s*=\s*(.*?);?\s*$", src, re.S)
    return json.loads(m.group(1))


def load_payload(path):
    p = pathlib.Path(path)
    text = p.read_text(encoding="utf-8")
    if p.suffix == ".csv":
        rows = list(csv.DictReader(text.splitlines()))
    elif text.lstrip().startswith("["):
        rows = json.loads(text)
    else:
        rows = [json.loads(l) for l in text.splitlines() if l.strip()]
    return {r["key"]: r for r in rows}


def drop(obj, paths):
    obj = copy.deepcopy(obj)
    for path in paths:
        cur = obj
        for k in path[:-1]:
            cur = cur.get(k, {}) if isinstance(cur, dict) else {}
        if isinstance(cur, dict):
            cur.pop(path[-1], None)
    return obj


def canon(key, obj):
    """A–Z order inside the tie groups the local exporters left in file row order."""
    obj = copy.deepcopy(obj)
    if key == "ASOF_DATA":
        obj["labels"].sort(key=lambda x: (x[0], x[4]))
        obj["recalls"].sort(key=lambda x: (x[5], x[0]))
        obj["notes"]["closedNoEnd"].sort()
    if key == "FA":
        for m in obj["senderMerges"]:
            m[2].sort(key=lambda x: (-x[1], x[0]))
        obj["senderMerges"].sort(key=lambda x: (-x[1], x[0]))
    return obj


def diff(a, b, path="", out=None):
    out = [] if out is None else out
    num = (int, float)
    if isinstance(a, dict) and isinstance(b, dict):
        for k in sorted(set(a) | set(b)):
            if k not in a:
                out.append((path + "/" + k, "<missing>", b[k]))
            elif k not in b:
                out.append((path + "/" + k, a[k], "<missing>"))
            else:
                diff(a[k], b[k], path + "/" + k, out)
    elif isinstance(a, list) and isinstance(b, list):
        if len(a) != len(b):
            out.append((path + " (length)", len(a), len(b)))
        for i, (x, y) in enumerate(zip(a, b)):
            diff(x, y, f"{path}[{i}]", out)
    elif isinstance(a, num) and isinstance(b, num) and not isinstance(a, bool) and not isinstance(b, bool):
        if a != b:
            out.append((path, a, b))
    elif type(a) is not type(b) or a != b:
        out.append((path, a, b))
    return out


def short(v, n=140):
    s = json.dumps(v, ensure_ascii=False) if not isinstance(v, str) else repr(v)
    return s if len(s) <= n else s[:n] + "…"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--payload", default=ROOT / "foundry/tools/local_run/out/app_design_e_payload.jsonl")
    ap.add_argument("--show", type=int, default=8, help="differences to print per key")
    a = ap.parse_args()
    payload = load_payload(a.payload)
    ok_all = True
    print(f"payload: {a.payload}")
    print(f"{'key':10} {'json KB':>8} {'rows_hint':>9}  {'strict':>14}  {'tie-order':>14}")
    report = []
    for key in FILES:
        row = payload.get(key)
        if row is None:
            print(f"{key:10} missing from payload")
            ok_all = False
            continue
        got = drop(json.loads(row["json"]), IGNORE[key])
        want = drop(load_js(key), IGNORE[key])
        strict = diff(want, got)
        tied = diff(canon(key, want), canon(key, got))
        ok_all &= not tied
        print(f"{key:10} {len(row['json'].encode('utf-8')) / 1024:8.1f} {str(row.get('rows_hint')):>9}  "
              f"{'equal' if not strict else str(len(strict)) + ' differ':>14}  {'equal' if not tied else str(len(tied)) + ' differ':>14}")
        report.append((key, strict, tied))
    for key, strict, tied in report:
        if tied:
            print(f"\n{key}: first differences (path · local .js · payload)")
            for p, x, y in tied[: a.show]:
                print(f"  {p} · {short(x)} · {short(y)}")
        elif strict:
            paths = sorted({re.sub(r"\[\d+\]", "[]", p) for p, _, _ in strict})
            print(f"\n{key}: content equal; {len(strict)} values differ only by tie order, in {', '.join(paths[:6])}")
    print("\nRESULT:", "all 4 keys equal" if ok_all else "NOT equal (see above)")
    return 0 if ok_all else 1


if __name__ == "__main__":
    sys.exit(main())
