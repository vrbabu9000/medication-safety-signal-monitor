# FAERS (silver), F-A2 (A042 slice 3 → Foundry): outcomes and indications of each current case.
#   clean_faers_case_outcomes     one row per current case that has outcome rows: all outcome codes + the worst one
#                                 (death > hospital or life-threat > other serious; D069 F-S1).
#   clean_faers_drug_indications  one row per current case × formulary suspect ingredient × indication term (INDI),
#                                 joined on the drug row's drug_seq. Ingredients resolved exactly like clean_faers
#                                 (D020: exact after salt strip, never substring); suspect roles PS, SS, I (D021).
# Own small file, like clean_faers_senders: clean_faers.py and the incremental FAERS state stay unchanged.
#
# Mirror of Foundry repo Pipelines/pipelines_clean,
#   transforms-python/src/myproject/datasets/clean_faers_outcomes.py
import re

import polars as pl
from transforms.api import Input, Output, transform

try:
    from myproject.datasets.clean_faers import read_table, resolver, SUSPECT_ROLES
except ImportError:  # local run: the module sits next to this file
    import importlib.util, os
    _spec = importlib.util.spec_from_file_location("clean_faers", os.path.join(os.path.dirname(os.path.abspath(__file__)), "clean_faers.py"))
    _mod = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(_mod)
    read_table, resolver, SUSPECT_ROLES = _mod.read_table, _mod.resolver, _mod.SUSPECT_ROLES

RAW = "/kestrel-01f4ab/Medication Safety Signal Monitor/Data/raw/"
CLEAN = "/kestrel-01f4ab/Medication Safety Signal Monitor/Data/clean/"
# D069 F-S1: worst outcome wins. 0 = death, 1 = hospital or life-threatening, 2 = other serious.
RANK = {"DE": 0, "LT": 1, "HO": 1, "DS": 2, "CA": 2, "RI": 2, "OT": 2}
WORST = {0: "death", 1: "hospital_or_life_threat", 2: "other_serious"}
UNKNOWN_INDICATION = "Product used for unknown indication"


def quarter_tables(files, kinds=("DRUG", "OUTC", "INDI")):
    """{quarter: {kind: path}} for the tables this file reads (clean_faers.quarter_files only lists DEMO/DRUG/REAC/DELETE)."""
    fs = files.filesystem()
    out = {}
    for f in fs.ls():
        m = re.match(r"(\d{4}q\d)/.*?/(" + "|".join(kinds) + r")\d\dQ\d\.txt$", f.path, re.I)
        if m:
            out.setdefault(m.group(1).lower(), {})[m.group(2).upper()] = f.path
    return fs, dict(sorted(out.items()))


@transform.using(outcomes_out=Output(CLEAN + "clean_faers_case_outcomes"), indications_out=Output(CLEAN + "clean_faers_drug_indications"),
                 files=Input(RAW + "raw_faers_quarter_files"), cases=Input(CLEAN + "clean_faers_cases_current"),
                 identity=Input(CLEAN + "clean_drug_identity"))
def compute_outcomes(outcomes_out, indications_out, files, cases, identity):
    fs, quarters = quarter_tables(files)
    current = cases.polars().select("primaryid", "caseid", "quarter")

    # Outcomes: only the report version that is current for the case (its primaryid).
    outc = pl.concat([read_table(fs, p["OUTC"], ["primaryid", "outc_cod"]) for p in quarters.values() if "OUTC" in p])
    outc = outc.join(current.select("primaryid", "caseid"), on="primaryid").filter(pl.col("outc_cod").is_in(list(RANK)))
    outc = outc.with_columns(pl.col("outc_cod").replace_strict(RANK, return_dtype=pl.Int64).alias("rank"))
    outcomes = outc.group_by(["caseid", "primaryid"]).agg(
        pl.col("outc_cod").unique().sort().str.join("+").alias("outc_codes"), pl.col("rank").min().alias("worst_rank"))
    outcomes = outcomes.with_columns(pl.col("worst_rank").replace_strict(WORST, return_dtype=pl.Utf8).alias("worst"))
    outcomes_out.write_table(outcomes.select("caseid", "primaryid", "outc_codes", "worst_rank", "worst").sort("caseid"))

    # Indications: suspect drug rows of current reports → ingredient (D020) → INDI rows on the same drug_seq.
    resolve = resolver(identity)
    drugs, indis = [], []
    for q, p in quarters.items():
        keep = current.filter(pl.col("quarter") == q).select("primaryid", "caseid")
        if "DRUG" in p:
            drugs.append(read_table(fs, p["DRUG"], ["primaryid", "drug_seq", "role_cod", "drugname", "prod_ai"]).join(keep, on="primaryid"))
        if "INDI" in p:
            indis.append(read_table(fs, p["INDI"], ["primaryid", "indi_drug_seq", "indi_pt"]).join(keep, on="primaryid"))
    drug = pl.concat(drugs).filter(pl.col("role_cod").is_in(SUSPECT_ROLES))
    parts = drug.with_columns(pl.when(pl.col("prod_ai") != "").then(pl.col("prod_ai").str.split("\\"))
                              .otherwise(pl.concat_list([pl.col("drugname")])).alias("part")).explode("part")
    lookup = {s: resolve(s)[0] for s in parts["part"].unique().to_list()}
    lk = pl.DataFrame({"part": list(lookup), "ingredient_rxcui": list(lookup.values())}, schema={"part": pl.Utf8, "ingredient_rxcui": pl.Utf8})
    seq = parts.join(lk, on="part").filter(pl.col("ingredient_rxcui").is_not_null()).select("primaryid", "caseid", "drug_seq", "ingredient_rxcui").unique()
    indi = pl.concat(indis).filter(pl.col("indi_pt") != "").rename({"indi_drug_seq": "drug_seq"})
    ind = seq.join(indi.select("primaryid", "drug_seq", "indi_pt"), on=["primaryid", "drug_seq"]).select("caseid", "ingredient_rxcui", "indi_pt").unique()
    ind = ind.with_columns((pl.col("indi_pt") == UNKNOWN_INDICATION).alias("unknown"))
    indications_out.write_table(ind.sort(["ingredient_rxcui", "caseid", "indi_pt"]))
