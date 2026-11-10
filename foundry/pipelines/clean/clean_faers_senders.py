# FAERS (silver), D052: who sent each current case. One row per current case: the manufacturer/sender code (`mfr_sndr`)
# of the report version that clean_faers_cases_current kept. Used by ontology_signals to spot single-source clusters
# (one sender filing most reports for one drug + reaction, DQ44, A021).
# Kept as its own small dataset so clean_faers and the incremental FAERS state (A015, D044) stay unchanged.
#
# Mirror of Foundry repo Pipelines/pipelines_clean,
#   transforms-python/src/myproject/datasets/clean_faers_senders.py
import polars as pl
from transforms.api import Input, Output, transform

try:
    from myproject.datasets.clean_faers import quarter_files, read_table
except ImportError:  # local run: the module sits next to this file
    import importlib.util, os
    _spec = importlib.util.spec_from_file_location("clean_faers", os.path.join(os.path.dirname(os.path.abspath(__file__)), "clean_faers.py"))
    _mod = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(_mod)
    quarter_files, read_table = _mod.quarter_files, _mod.read_table

RAW = "/kestrel-01f4ab/Medication Safety Signal Monitor/Data/raw/"
CLEAN = "/kestrel-01f4ab/Medication Safety Signal Monitor/Data/clean/"


@transform.using(senders_out=Output(CLEAN + "clean_faers_case_senders"), files=Input(RAW + "raw_faers_quarter_files"),
                 cases=Input(CLEAN + "clean_faers_cases_current"))
def compute_senders(senders_out, files, cases):
    fs, quarters = quarter_files(files)
    current = cases.polars().select("primaryid", "caseid")
    demo = pl.concat([read_table(fs, p["DEMO"], ["primaryid", "mfr_sndr"]) for p in quarters.values()]).unique("primaryid", keep="last")
    out = current.join(demo, on="primaryid", how="left").with_columns(
        pl.when(pl.col("mfr_sndr").fill_null("") == "").then(pl.lit("(none)")).otherwise(pl.col("mfr_sndr")).alias("mfr_sndr"))
    senders_out.write_table(out.select("caseid", "primaryid", "mfr_sndr"))
