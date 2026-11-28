# AI label reader: cost, rebuilds and pipeline types (v1, 2026-11-27)

🤖 AI/LLM Engineer view · Design-thinking stage: **Test** · Data for the Design E cost screen: [ai_reader.js](../02-design-thinking/site-designs-v2/E-tool/ai_reader.js)

**TL;DR**
- The AI reader (`ai_label_extraction.compute`) is the costliest pipeline in the ledger: **4,096 compute-s over 9 runs (29% of 14,095)**. Compute-s = Foundry's unit of compute use.
- That figure is **Foundry transform compute only**. The model's tokens are billed on top: **2,310 compute-s** (Resource Management, 30 days to 9 Nov). With them, the AI reader is about **6,400 compute-s**. This total is our estimate.
- All 9 runs were started by hand. 3 runs called the model on purpose: the first run, the prompt change p1 → p2, and adding the semaglutide labels. 5 runs were fully cached (0 model calls). 1 run failed during setup.
- The cache works: a cached run costs **about 80% less** (avg 202 vs 991 compute-s) and uses 0 tokens. But a cached run still **rewrites** its outputs. It never skips.

## 1. Model and spend

| Item | Value | Measured or estimated | Source |
|---|---|---|---|
| Model | Claude Sonnet 5.5 through AIP, RID `ri.language-model-service..language-model.anthropic-claude-5-5-sonnet`, `MODEL_ID = "claude-sonnet-5.5"` | Fact (code) | [ai_label_extraction.py](../../foundry/pipelines/ai/ai_label_extraction.py) |
| Prompt / parser | `PROMPT_VERSION = "p2"` (one reaction per item; p1 used on 4 Nov only) · `PARSER_VERSION = "x1"` | Fact (code, git log) | commit `8336348` |
| Cache key | setid + label version + section code + section text SHA-256 + parser + prompt + model | Fact (code) | `cache_key()` |
| What it reads | 5 labels (`PILOT_SETIDS`): 2 oxycodone, 3 semaglutide → **21 safety sections**, one model call per section. Before 6 Nov: 2 labels, 9 sections | Fact | [README](../../foundry/pipelines/ai/README.md), [A019](../05-approaches/A019-widen-ai-to-semaglutide.md) |
| Output size | 21 sections → 745 reactions, 745/745 quotes found word for word | Measured | [eval](../../eval/ai-eval-v1.md) |
| Tokens per fresh run | p1 run: 41,704 in / 29,072 out · p2 run: 44.6k / 45.2k (rounded) · widening (12 sections): 44,869 / 26,226 | **Measured** (model `token_usage`) | [A011](../05-approaches/A011-ai-label-extraction-pilot.md), [O1b](../08-optimization-log/optimization-log.md) |
| Tokens on cached runs | 0 (`from_cache = true`, `called_at` unchanged) | **Measured** | O1, O1b |
| Tokens, all runs | ≈ 131k in + ≈ 100k out ≈ **232k** | Sum of measured values | this note |
| LLM compute | **2,310 compute-s** for "Anthropic Claude 5.5 Sonnet", 30 days to 9 Nov | **Measured** (Resource Management) | [A022](../05-approaches/A022-compute-cost-observability.md) |
| LLM rate | ≈ **10 compute-s per 1K tokens**, blended in + out (2,310 ÷ 232k) | **Estimate** (Foundry prices in and out separately; split not seen) | this note |
| Transform compute | 4,096 compute-s, 9 runs | **Estimate per run**: job seconds × 5.3 calibrated rate (3,840 exact compute-s ÷ 725 job s, before 10 Nov) | [ledger](../../tools/m2_cost/ledger_2026-11-26.json), [A035](../05-approaches/A035-compute-ledger.md) |
| Dollars | None shown on Developer Tier | Fact | DECISIONS learning 2026-11-09 |

**Correction found:** A022 says the 2,310 LLM compute-s came from "≈ 142K tokens", giving 16 compute-s per 1K. 142K is the p1 run + the widening run only (70,776 + 71,095). It leaves out the p2 run (≈ 89.8k tokens). With it: about 10 per 1K. A022 already called 16 "an upper bound", so this fits.

## 2. Why 9 rebuilds

All times UTC. "cs" = transform compute-s from the ledger. Every row has ledger cause "Rebuild by hand". There are no schedules in the pilot.

| # | Day · start | Job s | cs | Trigger (what we did) | Cause type | Model calls | Tokens in / out |
|---|---|---|---|---|---|---|---|
| 1 | 4 Nov 19:41 | 21 | 111 | First build of the new transform | **Setup error** (failed, wrote nothing). Logged problems that day: model not imported (`AccessWithoutImportDenied`) and previous-output schema error. Which one hit this run is not recorded | ? | null |
| 2 | 4 Nov 19:45 | 166 | 880 | Run 1 after the fix | **First run**, p1, no cache yet | 9 | 41,704 / 29,072 |
| 3 | 4 Nov 19:58 | 38 | 201 | Forced upstream label rebuild, same text | **Manual rerun** (cache test O1) | 0 (9/9 cached) | 0 / 0 |
| 4 | 4 Nov 21:41 | 227 | **1,203** | `PROMPT_VERSION` p1 → p2 | **Prompt change** → new cache key | 9 | 44.6k / 45.2k |
| 5 | 5 Nov 02:44 | 36 | 191 | Step 9: labels widened to 13 drugs, chain rebuilt | **Upstream change**, AI list unchanged | 0 | 0 / 0 |
| 6 | 5 Nov 07:43 | 20 | 106 | Baseline gate: full downstream rebuild (numbers captured 07:50) | **Manual rerun** (gate) | 0 (9/9 cached) | 0 / 0 |
| 7 | 6 Nov 14:20 | 168 | 890 | D041 v2: +3 semaglutide setids | **Code change** (`PILOT_SETIDS`, commit `eb62b0a`) | 12 (9 cached) | 44,869 / 26,226 |
| 8 | 6 Nov 14:41 | 49 | 260 | Build ▾ → Force on the dataset | **Manual rerun** (cache test O1b) | 0 (21/21 cached) | 0 / 0 |
| 9 | 10 Nov 15:07 | 48 | 254 | New tramadol label sent downstream by hand | **Upstream change** outside the AI list | 0 (21/21 cached) | 0 / 0 |

Matching runs to events: from the ACTIVITY-LOG entries of 4–10 Nov, the baseline-gate time stamp and job lengths (run 2 = "job 2 m 43 s"; run 4 = 202 s of model time). Runs 5 and 6 are matched by time and by "AI 0 model calls" in the log. That match is likely but not proven by a build ID.

**Did the cache help? Yes, measured.**

| | Runs | cs total | cs per run | Model calls | LLM compute-s (estimate, ≈ 10 per 1K tokens) |
|---|---|---|---|---|---|
| Fresh (model called) | 3 | 2,973 (73%) | 880–1,203, avg 991 | 30 | ≈ 2,310 in total |
| Cached (0 calls) | 5 | 1,012 (25%) | 106–260, avg 202 | 0 | 0 |
| Failed | 1 | 111 (3%) | 111 | ? | ? |

- Without the cache, each of the 5 cached runs would have called the model again: ≈ 790 cs more each plus ≈ 700–900 LLM compute-s. That is roughly **8,000 compute-s avoided** (estimate).
- A fresh run is mostly waiting on the model: 143 of 166 s (run 2) and 202 of 227 s (run 4). The calls run one after another, and the Foundry job is billed while it waits.
- A cached run still costs 20–49 s (container start, read the previous output, write both outputs). The code always uses `set_mode("replace")`, so a cached run makes new dataset versions. Downstream jobs and the Labeled Reaction index see a "change" that is not real.

## 3. Do the pipeline types really happen in Foundry?

| Type (UI tag) | Pipeline | Evidence | Proven? |
|---|---|---|---|
| Skips if unchanged | `raw_dailymed_spl.compute` | 10 Nov 00:56 forced run, no change: index + XML **Aborted**, 62 s / 162 cs, vs 88 s / 231 cs at 00:52 when 1 new label was written. 0 downstream reruns ([O4](../08-optimization-log/optimization-log.md), [A035](../05-approaches/A035-compute-ledger.md)) | ✅ Yes, by one forced test. ⚠️ The ledger shows `wrote=true` because `raw_dailymed_pull_log` commits one row every run. So the ledger's "wrote" flag cannot show this skip. Foundry History does |
| Skips if unchanged | `ontology_objects.compute_*` (5 jobs) | 18 Nov 23:19: 5/5 SUCCEEDED, `wrote=false`, 15–45 cs each (130 total), vs 10 Nov 15:08 `wrote=true`, 30–82 cs (255 total). 23:11: first try failed safely (per-output abort not supported on lightweight transforms) ([O7](../08-optimization-log/optimization-log.md), [A026](../05-approaches/A026-ontology-write-on-change.md)) | ✅ Yes (ledger + History). Next-day indexing saving not yet confirmed |
| Cached | `ai_label_extraction.compute` | 5 cached runs: 106–260 cs, 0 model calls (`from_cache`). 3 fresh runs: 880–1,203 cs | ✅ Yes for model calls. ⚠️ It never skips: every success has `wrote=true` |
| New data only | `clean_faers_incremental.compute_state` | 5 Nov 06:00 (30 s) loaded Q1. 06:03 (61 s) read only Q2 (422,459 of 819,683 DEMO rows) plus the state. Outputs equal the full rebuild (EXCEPT ALL both ways = 0) ([A015](../05-approaches/A015-incremental-faers.md), [O2](../08-optimization-log/optimization-log.md)) | ✅ Yes, by the quarter log and Foundry SQL. Not by the ledger: it has times only, no row counts |
| New data only (no new quarter) | same | Never run: only 2 runs ever, and the path is no longer built (D054) | ❌ **Not proven.** A cheap no-op run is a claim from the code only |
| Full rebuild | e.g. `clean_faers.compute_faers` | 3 runs, 166–171 cs, `wrote=true` every time, also on 5 Nov 06:11 with the same 2 quarters | ✅ Yes |

## 4. Model swap (future scope, estimates only)

Models seen in the AIP picker on our Developer Tier on 4 Nov ([access results](../10-delivery/2026-11-04-foundry-access-results.md)): Claude Opus 4.8, Claude Sonnet 4.6, Gemini 3.5 Flash, Gemini 3.1 Flash Lite, Gemini 3 Flash (Preview), GPT-5.6 Luna, GPT-5.4 mini, Grok 4.5. **Not checked for any of them:** the AIP rate per token, and whether the model can be imported into a Python transform (`GenericCompletionLanguageModelInput`) like Sonnet 5.5.

| Candidate | Why try it | Status |
|---|---|---|
| Gemini 3.1 Flash Lite | Smallest listed; likely the lowest rate | Future scope · unverified rate |
| Gemini 3.5 Flash | Fast; less model wait would also cut transform compute-s | Future scope · unverified rate |
| GPT-5.4 mini | Small model with JSON output | Future scope · unverified rate |
| Claude Sonnet 4.6 | Same family, closest behaviour to today's prompt | Future scope · "cheaper" is an assumption |

**How to test a swap against the gold set:**
1. On a Foundry branch, change `MODEL_ID` and the RID. The cache key changes, so all 21 sections are read again: 21 calls, about 90–160k tokens (estimate from the 3 measured runs).
2. Score the 4 short sections with `check_gold.py --strict` against the frozen key [step7-pilot-gold-v1.json](../../eval/gold-set/step7-pilot-gold-v1.json) (35 items).
3. Pass rule: F1 ≥ 0.85 (D015), F1 drop ≤ 0.05 against Sonnet 5.5's 0.97 (drift rule in the eval), grounded quotes ≥ 0.95 (`ai.grounded_rate`), 0 section errors.
4. On the 17 sections with no key, compare the reaction list with Sonnet 5.5's (overlap, new terms, dropped terms) and check the differences by hand.
5. Cost: read the AIP usage export per model per day. Report tokens, LLM compute-s and transform compute-s before and after.

⚠️ The gold set is small (35 items) and was written by Claude. It may favour Claude-style terms, and a fair comparison needs the pharmacist key.

## Risks
- **Prompt text is not in the cache key.** Only `PROMPT_VERSION` is. If someone edits the prompt and forgets to bump the version, old answers are reused without warning. A hash of `SYSTEM` + `USER` in the key would close this.
- **The ledger misses the LLM.** The 29% share leaves out 2,310 LLM compute-s. If we add them, the AI reader is about 39% of 16,405 (estimate; the two windows overlap but are not identical).
- **The rate per run is spread by time.** 5.3 cs per second is one average over 8 jobs. A cached run might really cost less or more than shown.
- **Assumption:** Resource Management splits one job's compute across its two outputs (1,910 + 1,930), so adding them does not count twice. The three FAERS outputs show the same pattern (3 × 169.47).

## Recommendation (one)
Give the AI reader the same "skip if unchanged" step as the app objects (D057 R1). When every section comes from the cache and the rows match the last version, call `ctx.abort_job()`. This removes the false "changed" on cached runs (5 of 9 runs so far, ≈ 200 cs each, plus re-indexing Labeled Reactions). It is also the common case once DailyMed runs daily.

## What I'd check next
1. Download the AIP token usage export (per model per day) to get the true LLM compute-s per run and the in/out rates.
2. Add `hash(SYSTEM + USER)` to the cache key (it forces one fresh run, about 21 calls).
3. Time parallel model calls (e.g. 4 at once) on a branch. Fresh runs are about 85% waiting.
4. Run one FAERS incremental build with no new quarter, to prove the "New data only" no-op (or mark that path retired in the UI).
