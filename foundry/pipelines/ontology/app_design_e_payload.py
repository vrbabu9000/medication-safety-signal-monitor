# Curated (gold), app feed: everything the design E prototype reads as window globals, built in Foundry.
#   app_design_e_payload   one row per window global:
#     key        "FA" | "TL" | "ASOF_DATA" | "RCODES"
#     json       the exact object assigned to window.<key> (compact JSON text)
#     rows_hint  size hint: drugs (FA, TL), recalls (ASOF_DATA), recalls with codes (RCODES)
#     built_from comma list of the input dataset names
# Contract (app team): json.loads(json) deep-equals the object in E-tool/<file>.js, apart from the build date
# ("generated" in FA, notes.generated in TL). The builders live in app_design_e_build.py; this file only wires datasets.
# No local paths, no network: every input is a Foundry dataset.
#
# Mirror of Foundry repo Pipelines/pipelines_clean,
#   transforms-python/src/myproject/datasets/app_design_e_payload.py
import datetime
import json

import polars as pl
from transforms.api import Input, Output, transform

try:
    from myproject.datasets import app_design_e_build as build
except ImportError:  # local run: the module sits next to this file
    import importlib.util, os
    _spec = importlib.util.spec_from_file_location("app_design_e_build", os.path.join(os.path.dirname(os.path.abspath(__file__)), "app_design_e_build.py"))
    build = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(build)

RAW = "/kestrel-01f4ab/Medication Safety Signal Monitor/Data/raw/"
CLEAN = "/kestrel-01f4ab/Medication Safety Signal Monitor/Data/clean/"
CURATED = "/kestrel-01f4ab/Medication Safety Signal Monitor/Data/curated/"


def dumps(obj):
    return json.dumps(obj, separators=(",", ":"), ensure_ascii=False, sort_keys=False)


@transform.using(payload_out=Output(CURATED + "app_design_e_payload"),
                 cases=Input(CLEAN + "clean_faers_cases_current"), drug_reaction=Input(CLEAN + "clean_faers_drug_reaction"),
                 case_reactions=Input(CLEAN + "clean_faers_case_reactions"), senders=Input(CLEAN + "clean_faers_case_senders"),
                 outcomes=Input(CLEAN + "clean_faers_case_outcomes"), indications=Input(CLEAN + "clean_faers_drug_indications"),
                 ingredients=Input(CLEAN + "clean_drug_ingredients"), product_match=Input(CLEAN + "clean_recall_product_match"),
                 signals=Input(CURATED + "ontology_signal_signals"), recalls=Input(CURATED + "ontology_recall_recalls"),
                 change_events=Input(CURATED + "ontology_change_events"),
                 manifest=Input(RAW + "raw_faers_quarter_manifest"), enforcement=Input(RAW + "raw_openfda_enforcement"))
def compute_design_e_payload(payload_out, cases, drug_reaction, case_reactions, senders, outcomes, indications, ingredients,
                             product_match, signals, recalls, change_events, manifest, enforcement):
    today = datetime.date.today().isoformat()
    shown = build.shown_signals(signals)        # the 36 side effects on screen (was E-tool/data.js window.SIGNALS)
    shown_rec = build.shown_recalls(recalls)    # the 25 open formulary recalls (was E-tool/data.js window.RECALLS)
    cases_df = build.load_cases(cases)

    fa = build.build_fa(cases_df, drug_reaction, senders, ingredients, outcomes, indications, shown, today)
    tl = build.build_tl(cases_df, drug_reaction, case_reactions, ingredients, recalls, shown, shown_rec, today)
    asof = build.build_asof(recalls, product_match, change_events, manifest)
    rcodes = build.build_rcodes(enforcement, asof)

    rows = [
        {"key": "FA", "json": dumps(fa), "rows_hint": len(fa["drugs"]),
         "built_from": "clean_faers_cases_current,clean_faers_drug_reaction,clean_faers_case_senders,clean_faers_case_outcomes,"
                       "clean_faers_drug_indications,clean_drug_ingredients,ontology_signal_signals"},
        {"key": "TL", "json": dumps(tl), "rows_hint": len(tl["drugs"]),
         "built_from": "clean_faers_cases_current,clean_faers_drug_reaction,clean_faers_case_reactions,clean_drug_ingredients,"
                       "ontology_signal_signals,ontology_recall_recalls"},
        {"key": "ASOF_DATA", "json": dumps(asof), "rows_hint": len(asof["recalls"]),
         "built_from": "ontology_recall_recalls,clean_recall_product_match,ontology_change_events,raw_faers_quarter_manifest"},
        {"key": "RCODES", "json": dumps(rcodes), "rows_hint": len(rcodes),
         "built_from": "raw_openfda_enforcement,ontology_recall_recalls,clean_recall_product_match"},
    ]
    payload_out.write_table(pl.DataFrame(rows, schema={"key": pl.Utf8, "json": pl.Utf8, "rows_hint": pl.Int64, "built_from": pl.Utf8}))
