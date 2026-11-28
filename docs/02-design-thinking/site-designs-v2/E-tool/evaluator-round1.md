# Design E: evaluator round 1 (🧐 Evaluator / Red Team, 27 Nov 2026)

**TL;DR:** Every headline number I checked matches data.js and loads.js. The weak spot is labels. The "Incremental" tag means "has the `@incremental` decorator", not "only processes changes". And the screen shows two different "last load" dates. Fix both before Demo 2.

**Scores (rubric, design only):** Application 4 · Communication 4 · Data judgment 3 · Optimization 3 · AI reliability 2 (the screen shows no AI error rate) · Architecture n/a.

## Findings, ranked (where · what · fix)
1. **Cost "Type" column, map ↻, "Costliest incremental" tile.** The tag comes from `loads_export.py: incremental_set()`, which only looks for the decorator. But Labels: pull, Checks and the AI reader all call `set_mode("replace")`. Objects only skip the write when nothing changed. "Reports: clean (incremental output)" shows as **Full rebuild**. The HELP `pipes` / `g-inc` text says incremental pipelines "process only what changed", which is false for these. **Fix:** use 3 types: *Appends* (FAERS state), *Cached* (AI reader), *Skip if unchanged* (objects). Everything else is *Full rebuild*.
2. **Overview: the top chip says "Last load 10 Nov · 16 d", but H5 says "Last load · 18 Nov".** The chip uses the hand-typed `SOURCES[].last`. H5 uses LOADS. "Since last load 10 Nov" on Changes is also hard-coded. **Fix:** derive both from LOADS. Rename the chip to "Newest source pull".
3. **Asserted, not computed (C7):** "of 126 active · US", the filter counts `[2,19,4]`, "▲ 2 of 4 overdue" (static HTML), the whole Changes screen, "Not found · Word search" (no data field behind it), "Jan–Jun", "3 labels searched" in Minutes, "Past due 0", and every due date. **Fix:** compute them, or tag them `Example`.
4. **NAION "FDA warning, all GLP-1 drugs · 9 Nov"** (`FDA_ACTED`) has no source link, and I could not verify it. A reviewer will ask: "If FDA warned, why is it still not on the label? Your labels are from 3 Nov." **Fix:** link the FDA notice and show the label date next to it.
5. **Copy rules.** C2: the buttons say "Affects us" / "Not us", and the trigger text "(none: written by Actions or not in **our** code)" breaks both C2 and C3. C3: group rows ("Opioids · 8 drugs · 16 recalls · 24 side effects"). C6: "Rebuild by hand" vs "By hand". **Fix:** "Affects formulary" / "No match", and "Unknown trigger".
6. **Cost basis is hidden.** 21 of 121 jobs use a default rate (2.05), not a calibrated one, and the help never says so. The Cost page shows "75 loads", while DEMO2-TRACKER and the ledger summary say "121 loads". **Fix:** show "21 runs at default rate" on the screen. Pick one meaning of "load" everywhere.
7. **Morphine recall cell clips "1 Class III" to "1 Class I"** (overview screenshot). That is a false Class I signal. **Fix:** wrap the text or widen the column.
8. **Help:** every "?" maps to a HELP key and "Learn more" resolves. But 6 entries have an empty `l` field (timeline, rep-recalls, rep-signals, minutes, load-pipes, audit), so "Learn more" only repeats the popover. The Drug answer card, the signal `figs` row and the recall group heads have no "?".

## Numbers checked (all match the data)
25 recalls (2/19/4) · 36 side effects · 12/36 one company · 75 loads · 121 runs · 14,095 compute-s · last load 129 (18 Nov, 5 pipelines) · costliest load 1,203 (AI reader alone) · AI reader 4,096 over 9 runs · wrote nothing 13 runs ≈ 445.

## Cost drill-down
The boss can find the costliest load in one click (sort by Cost, then Map), its pipeline (AI reader, 100%), and the costliest "incremental" pipeline. But the answer misleads. Every AI reader run was a **hand rebuild**, and 8 of 9 wrote data. That means the LLM cache was busted repeatedly, which contradicts "LLM not re-run needlessly".

**Demo Q&A question:** "Your costliest pipeline is labelled incremental. Why did it rewrite everything 8 times?"

**One recommendation:** fix #1 and #2 first. They are the two places where the screen says something the code does not do.

**Check next:** each AI run's cause (prompt or model bump?) from `PROMPT_VERSION` history.

Assumptions: the NAION date was not verified. Scores cover design E only, not the Foundry build.
