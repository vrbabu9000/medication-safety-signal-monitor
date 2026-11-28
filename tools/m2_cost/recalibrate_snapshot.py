"""D070: rebuild the ledger snapshot with one flat rate (Transforms-only read, 28 Nov 2026).

Reads ledger_2026-11-26.json (receipts from the app's /ledger page, first calibration) and writes
ledger_2026-11-28.json: same jobs and seconds, computeS = seconds x FLAT_RATE, basis "flat rate".
Same rule as apps/morning-run/src/cost/ledger.ts (FLAT_RATE). The 26 Nov file stays as history.
"""
import collections, json, pathlib

HERE = pathlib.Path(__file__).parent
FLAT_RATE = 1.53  # 1,703 compute-s (Resource Management, Source = Transforms, 10-27 Nov UTC) / 1,110 job-seconds
SRC, DEST = HERE / "ledger_2026-11-26.json", HERE / "ledger_2026-11-28.json"


def roll(rows, key):
    m = collections.OrderedDict()
    for r in rows:
        k = key(r); c = m.setdefault(k, {"loads": 0, "computeS": 0}); c["loads"] += 1; c["computeS"] += r["computeS"]
    return m


def main():
    L = json.load(open(SRC))
    old = L["summary"]["computeS"]
    for r in L["rows"]:
        r["rate"], r["computeS"], r["basis"] = FLAT_RATE, round(r["seconds"] * FLAT_RATE), "flat rate"
    rows = L["rows"]
    nothing = [r for r in rows if not r["wrote"]]
    days = roll(sorted(rows, key=lambda r: r["day"]), lambda r: r["day"])
    causes = roll(rows, lambda r: "Rebuild by hand" if r["cause"].startswith("Rebuild") else r["cause"])
    L["summary"].update({
        "computeS": sum(r["computeS"] for r in rows),
        "wroteNothing": {"loads": len(nothing), "computeS": sum(r["computeS"] for r in nothing)},
        "byDay": [{"day": k, **v} for k, v in days.items()],
        "byCause": sorted(({"cause": k, **v} for k, v in causes.items()), key=lambda c: -c["computeS"]),
    })
    L["defaultRate"], L["rates"] = FLAT_RATE, []
    L["calibration"] = {"mode": "flat", "rate": FLAT_RATE, "exactCs": 1703, "jobSeconds": 1110,
                        "window": "2026-11-10..2026-11-27 (UTC days)", "decision": "D070",
                        "replaces": f"per-transform rates from the 9 Nov all-source read (total was {old})"}
    DEST.write_text(json.dumps(L, indent=1))
    s = L["summary"]
    print(f"{len(rows)} jobs · {old} -> {s['computeS']} compute-s · wrote nothing {s['wroteNothing']}")
    print("by day", [(d["day"], d["computeS"]) for d in s["byDay"]])


if __name__ == "__main__":
    main()
