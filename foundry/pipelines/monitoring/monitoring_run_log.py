# Run log (Demo 2, T1.2, A022 / D055): "what ran, what changed, and why" in one small dataset.
# One observer transform, not one log per transform: in Foundry a dataset has exactly one producing transform, so a shared
# log that every transform appends to is not possible, and ~30 extra log datasets would add the per-dataset fixed cost that
# T1.4 (O5) showed dominates our builds. Each run writes one row per watched dataset:
#   rows, rows_delta, fingerprint (content hash, pull/build timestamps left out), changed vs the previous run,
#   plus what the dataset reports about its own work: DailyMed pull log (downloads, reused, reason), AI extraction
#   (model calls, tokens, cache hits), FAERS (quarters held).
# Not here: build duration and compute-seconds. Code cannot read them; they live in Foundry (dataset History, Resource
# Management), see A022.
#
# Mirror of Foundry repo Pipelines/pipelines_clean,
#   transforms-python/src/myproject/datasets/monitoring_run_log.py
from datetime import datetime, timezone

import polars as pl
from transforms.api import Input, Output, incremental, transform

RAW = "/kestrel-01f4ab/Medication Safety Signal Monitor/Data/raw/"
CLEAN = "/kestrel-01f4ab/Medication Safety Signal Monitor/Data/clean/"
CURATED = "/kestrel-01f4ab/Medication Safety Signal Monitor/Data/curated/"
MONITOR = "/kestrel-01f4ab/Medication Safety Signal Monitor/Data/monitoring/"
RUN_SCHEMA = {"run_at": pl.Utf8, "stage": pl.Utf8, "dataset": pl.Utf8, "rows": pl.Int64, "rows_delta": pl.Int64,
              "fingerprint": pl.Utf8, "changed": pl.Boolean, "model_calls": pl.Int64, "tokens": pl.Int64,
              "cache_hits": pl.Int64, "detail": pl.Utf8}
TIME_COLS = {"retrieved_at", "built_at", "run_at", "checked_at", "called_at", "latency_ms"}  # differ every pull, not content
WATCH = [("raw", "raw_dailymed_pull_log"), ("raw", "raw_openfda_enforcement"), ("clean", "clean_faers_cases_current"),
         ("clean", "clean_label_versions"), ("clean", "clean_recalls_current"), ("curated", "ai_label_section_extractions"),
         ("curated", "ontology_signal_signals"), ("curated", "ontology_change_events"), ("curated", "ontology_recall_recalls"),
         ("curated", "ontology_label_labels")]


def fingerprint(df):
    """Order-free content hash: the same rows in any order give the same value; timestamp columns are ignored."""
    cols = [c for c in df.columns if c not in TIME_COLS]
    if not df.height or not cols:
        return "empty"
    h = df.select(sorted(cols)).hash_rows(seed=0)
    return f"{df.height}-{int((h % 2_147_483_647).cast(pl.Int64).sum())}"


def self_report(name, df):
    """What a dataset says about its own work: (model_calls, tokens, cache_hits, detail)."""
    if name == "raw_dailymed_pull_log" and df.height:
        last = df.sort("checked_at").row(-1, named=True)
        return None, None, last["n_reused"], (f"last check {last['checked_at']}: {last['reason']}; "
                                              f"{last['n_downloads']} downloads, {last['n_reused']} reused, {last['n_setids']} labels")
    if name == "ai_label_section_extractions" and df.height:
        fresh = df.filter(~pl.col("from_cache"))
        tokens = int((fresh["prompt_tokens"].fill_null(0) + fresh["completion_tokens"].fill_null(0)).sum())
        hits = df.height - fresh.height
        return fresh.height, tokens, hits, f"{fresh.height} model calls, {hits}/{df.height} sections from cache"
    if name == "clean_faers_cases_current" and df.height:
        qs = sorted(df["quarter"].unique().to_list())
        return None, None, None, f"{len(qs)} quarters ({qs[0]}..{qs[-1]})"
    return None, None, None, None


def run_rows(run_at, frames, old):
    """frames: [(stage, name, polars df)]; old: previous run log or None. Returns this run's rows."""
    last = {}
    if old is not None and old.height:
        prev = old.sort("run_at").group_by("dataset").agg(pl.col("rows").last(), pl.col("fingerprint").last())
        last = {r["dataset"]: r for r in prev.to_dicts()}
    rows = []
    for stage, name, df in frames:
        fp, before = fingerprint(df), last.get(name)
        calls, tokens, hits, detail = self_report(name, df)
        rows.append({"run_at": run_at, "stage": stage, "dataset": name, "rows": df.height,
                     "rows_delta": None if before is None else df.height - before["rows"], "fingerprint": fp,
                     "changed": True if before is None else fp != before["fingerprint"],
                     "model_calls": calls, "tokens": tokens, "cache_hits": hits,
                     "detail": detail or ("first run" if before is None else "same content" if fp == before["fingerprint"] else "content changed")})
    return pl.DataFrame(rows, schema=RUN_SCHEMA)


def previous(out):
    try:
        return out.polars(mode="previous")
    except Exception:  # first build
        return None


@incremental(semantic_version=1, snapshot_inputs=[n for _, n in WATCH])
@transform.using(run_log=Output(MONITOR + "monitoring_run_log"),
                 raw_dailymed_pull_log=Input(RAW + "raw_dailymed_pull_log"), raw_openfda_enforcement=Input(RAW + "raw_openfda_enforcement"),
                 clean_faers_cases_current=Input(CLEAN + "clean_faers_cases_current"), clean_label_versions=Input(CLEAN + "clean_label_versions"),
                 clean_recalls_current=Input(CLEAN + "clean_recalls_current"),
                 ai_label_section_extractions=Input(CURATED + "ai_label_section_extractions"),
                 ontology_signal_signals=Input(CURATED + "ontology_signal_signals"), ontology_change_events=Input(CURATED + "ontology_change_events"),
                 ontology_recall_recalls=Input(CURATED + "ontology_recall_recalls"), ontology_label_labels=Input(CURATED + "ontology_label_labels"))
def compute(run_log, raw_dailymed_pull_log, raw_openfda_enforcement, clean_faers_cases_current, clean_label_versions,
            clean_recalls_current, ai_label_section_extractions, ontology_signal_signals, ontology_change_events,
            ontology_recall_recalls, ontology_label_labels):
    inputs = dict(locals())
    run_at = datetime.now(timezone.utc).isoformat()
    frames = [(stage, name, inputs[name].polars()) for stage, name in WATCH]
    old = previous(run_log)
    new = run_rows(run_at, frames, old)
    history = new if old is None else pl.concat([old.select(list(RUN_SCHEMA)).cast(RUN_SCHEMA), new])
    run_log.set_mode("replace")
    run_log.write_table(history)
