# Design E — copy rules and generated text

Design E is a tool, so the screen shows **labels, numbers and names**. Nobody writes prose for it. Every changing value is computed from the data after each load by one function, `buildSummary()` (in the prototype: [index.html](index.html); in the app later: `apps/morning-run/src/summary/`). There is no LLM in this step: the output is deterministic, and every number links to the list it counts.

## Rules
| # | Rule | Example (good) | Not allowed |
|---|---|---|---|
| C1 | Labels are noun phrases. Number first | "2 · Class I recalls open" | "2 high-risk recalls affect our drugs." |
| C2 | No first or second person | "Formulary products" | "our drugs", "we", "you", "your" |
| C3 | At most 6 words per visible line | "FDA action, not on label" | sentences in panels |
| C4 | Explanations only in the "?" popover (1–2 lines) and the Help guide | ? → "Class I: could cause serious harm or death." | gloss sentences under headings |
| C5 | Sentence case; no full stop on labels | "Reviewed today" | "Reviewed Today." |
| C6 | One fixed vocabulary | Class I / II / III · Not on label · ≥ N× · Compute-s · Load · Pipeline | "high-risk" and "Class I" mixed |
| C7 | Every number is a link or has a source in its "?" | "25" → Recalls list | bare numbers |
| C8 | Status = colour **and** shape | ● Due today · ▲ Due 3 Dec · ✓ Done | colour only |
| C9 | Examples are marked | `Example` tag | unmarked made-up states |

## Generated blocks (rules → text)
| Block | Rule | Template | Hidden when |
|---|---|---|---|
| Status | S1 | `{n} · Class I recalls open` + one chip per product + `● Due today` | n = 0 → `✓ No Class I recalls open` (green) |
| Highlight H1 | Most recalls | `Most recalls` · `{drug} · {n}` | no recalls |
| Highlight H2 | FDA action not on label | `FDA action, not on label` · `{n}` · sub `{reaction} · {date}` | n = 0 |
| Highlight H3 | Newest data pull | `Newest data pull` · `{days} d ago` · sub `{date} · {n} of 4 sources overdue` (from loads with new source data) | never |
| Highlight H8 | Oldest open recall | `Oldest open recall` · `{Mon YYYY}` · sub `{drug} · {id}` | no recalls |
| Trend T1 | Recalls by FDA report month | bars Dec 2025 – Nov 2026 + `{n} earlier, still open` | no recalls |
| Highlight H4 | Single-source side effects | `One company ≥ 50%` · `{n} / {total}` | n = 0 |
| Cost tile | Last load cost (Cost screen only) | `Last load` · `≈ {cs}` · sub `{date} · {pipelines} pipelines · new data / no new data` | no loads |
| Highlight H6 | Class split | `Opioid / GLP-1 recalls` · `{a} / {b}` | no recalls |
| Cost tile | Costliest change-aware pipeline (Cost screen only) | `Costliest change-aware` · `≈ {cs}` · sub `{name} · {type} · {runs} runs` | no loads |
| Queue header | Q1 | `Unread {u} · Reviewed today {r} · Done {d} / {n}` | — |
| Rail badge | B1 | count of urgent items not yet opened (Class I recalls, FDA-acted side effects, new changes) | 0 |

## Where long text lives
- "?" popover: what this section is, 1–2 lines, plus **Learn more** → Help guide entry.
- Help guide (`#help`): quick start, one entry per screen and panel, FAQs, glossary, sources.
- Both read one `HELP` object, so the popover and the guide never drift.

## Round 2 blocks (A040, A041)
| Block | Rule | Template | Note |
|---|---|---|---|
| Timeline · Recalls open | T-A1 | `{n}` · `{c1} Class I · exact` | report ≤ date and not ended |
| Timeline · FAERS reports received | T-A2 | `{n}` · `formulary · by week` | weeks starting ≤ date; after the newest file: `to {date} · newest file` |
| Timeline · Side effects above bar | T-A3 | `{n}` · `End Q{q} 2026 · approx` | `–` before the first quarter end |
| Spikes | T-S1 | `{drug} · {week} · {n} · {x}×` | week > 3× drug median and ≥ 50; cause only from a reviewer note with its id (e.g. DQ45) |
| Trend tag | T-R1 | `▲ +{p}%` / `▼ {p}%` / `→ {p}%` | latest month vs mean of earlier months; ±25% bands |
| AI reader card | A-1 | Model · Pipeline compute · Model tokens · Total incl. model · Cache −{p}% | pipeline = estimate; tokens = measured |
| Contract rate | D064 | `$ per compute-hour` | 1 compute-hour = 3,600 compute-s |
