"""A035 / S2 — dataset registry for the compute ledger.

Joins (1) our 48 Foundry dataset RIDs (read from the project folders on 2026-11-26, read-only),
(2) the lineage from our transform code (tools/m2_cost/lineage_cost.py: which transform writes which dataset,
and which raw source feeds it) and (3) the exact 30-day compute-seconds per dataset read from Resource
Management on 9 Nov (foundry_usage_2026-11-09.csv).
Writes apps/morning-run/src/cost/registry.json, which the app's ledger reads. Read-only towards Foundry.
Run:  python3 -I tools/m2_cost/ledger_registry.py
"""
import csv
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools/m2_cost"))
from lineage_cost import transforms  # noqa: E402

RIDS = """
raw_dailymed_pull_log 34e32f8e-a557-4542-b994-4b0480c5d13a
raw_dailymed_spl_index 3c7c4178-33b8-4061-bdcd-a8f600ecb26c
raw_dailymed_spl_xml 72097730-4717-4853-a711-4be8e27efb13
raw_faers_quarter_files de0e0c09-28ee-480c-9296-e96f127f9532
raw_faers_quarter_manifest 539ccd4c-55b3-48cc-924e-baf55d5da0ce
raw_openfda_drugsfda 23a81f16-a77e-40ad-bb1b-4548bf5ded23
raw_openfda_enforcement 467890f6-bd3a-4088-b3ce-b6645498e65d
raw_openfda_enforcement_access_test b1b1999d-7d65-4010-b2ff-28449a50cf1e
raw_openfda_ndc 8c02f006-233d-4d81-a6a8-f5e432cecb37
raw_rxnorm_lookup a4c560f0-baad-449d-a258-b0adfc868541
raw_rxnorm_related 9b0fd337-15db-45dd-a4da-5c39cf05f18a
clean_drug_identity fb64198f-7b8b-4c95-a26b-580a347071fa
clean_drug_ingredients 13768528-5de2-41f7-8847-640f721b15fc
clean_drug_package_map 7a29f351-8847-47ac-b7e8-22c21d9a6a69
clean_drug_product_map 39544a6a-e39a-40ef-8da4-012f7322723b
clean_faers_cases_current cf4d8b32-006e-42ab-8a4b-8b02b5a9fe56
clean_faers_case_reactions e2bbab66-b5ce-4a85-a5b4-e095731da488
clean_faers_case_senders 449a3ea6-a17d-4b4d-ad10-223a883e581a
clean_faers_drug_reaction ee3b0d07-4751-4402-80db-2c6d9b3d8667
clean_faers_inc_cases_current 6d4dab6d-7452-4593-8f40-21590b72915c
clean_faers_inc_case_reactions ba1eb19b-929d-49a8-98d9-cd262df2afe8
clean_faers_inc_drug_reaction 6e1cb820-9946-4291-b120-c790080e9cb6
clean_faers_inc_log 2b2605de-f75f-41cc-92ff-5476f79d3baa
clean_faers_inc_state_cases db19968f-49fe-4e20-8957-c3fe6278b87e
clean_faers_inc_state_reactions f7b2ffac-c6be-4573-9c81-46a86e7f2255
clean_faers_inc_state_suspects 880805a4-3dc9-4960-be9e-926a3b17b354
clean_label_product_map 9f37f742-13b7-4f79-bdc3-4d08f0527f40
clean_label_sections 11d2cc25-d4c8-4f24-b5de-0ac4cdfddd22
clean_label_versions e87ac84a-8b77-4c8f-938d-9e0d3559c1ce
clean_recalls_current 3f5dce51-9412-4892-85b5-436e97f64e15
clean_recall_product_match 4144615f-e80b-491f-ae26-b4a8d2023f6d
ai_label_section_extractions 48f642bc-e242-429d-ae71-f93cb5400b02
ontology_ae_stats 1c1d39d3-c423-471c-9822-52c2a7db1093
ontology_change_events 24b62cd5-d58c-4946-a914-a23f177cb5c3
ontology_change_snapshot 81fdc4cd-ad2d-47a8-80f6-9f0bda42d329
ontology_drug_drugs 5f757c65-2871-4287-a626-36cb105085a6
ontology_labeled_reactions 407104e1-6078-4eb9-b2b5-d02933261cbf
ontology_label_labels 42a0f5f1-c37f-4b45-ae0d-a6cdf40410da
ontology_label_synonyms ca8e2e25-2e74-496f-a8f0-f1b0420c49ee
ontology_link_drug_product 8d1377f5-954c-49e7-abf8-8e5a053c27ef
ontology_link_product_label 4db5d0d7-e786-461b-b664-429b4a92d3b7
ontology_link_recall_drug a49f8d73-8f31-43e2-b1bd-027b769a2d25
ontology_link_recall_product 53604667-d496-47cd-9fb1-033ede3b6f84
ontology_product_products 33f79c11-4199-4b6b-9b5e-89c413921bba
ontology_recall_recalls c13cd5e7-ec0a-4497-8aa3-9f1663908080
ontology_signal_signals 1ece78d5-f17c-4b18-96cd-2b7ae43dafd7
ontology_source_status 48885d15-2894-485b-8c49-c7bc7c590a04
ontology_triage_decisions 88c5b012-c746-47ea-b6fd-230c18d7da70
monitoring_checks 4f55f918-be88-4fd7-9dc0-8b918091f91d
monitoring_drift 5958ed29-6448-4750-a1b7-e2d2e8c29e0c
monitoring_run_log e9f2d0ae-d341-4f6f-8276-7b460dbc7ea5
"""

SOURCE_OF_RAW = {  # raw transform file → the public source in plain words
    "raw_dailymed_spl": "Drug labels (DailyMed)",
    "raw_faers_quarters": "FDA side-effect reports (FAERS)",
    "raw_openfda_enforcement": "FDA recalls (openFDA)",
    "raw_openfda_products": "Drug products (openFDA)",
    "raw_rxnorm": "Drug names (RxNorm)",
    "raw_openfda_enforcement_access_test": "Access test",
}


def main():
    rid = {n: "ri.foundry.main.dataset." + r for n, r in (line.split() for line in RIDS.strip().splitlines())}
    ts = transforms()
    producer = {o: t for t in ts for o in t["outputs"]}
    exact = {}
    for r in csv.DictReader(open(ROOT / "tools/m2_cost/foundry_usage_2026-11-09.csv")):
        if r["compute_s_30d"]:
            exact[r["dataset"]] = float(r["compute_s_30d"])

    def sources(name, seen=None):
        seen = seen or set()
        t = producer.get(name)
        if not t or t["transform"] in seen:
            return set()
        seen.add(t["transform"])
        stem = t["transform"].split(".")[0]
        if t["file"].startswith("foundry/pipelines/raw/"):
            return {SOURCE_OF_RAW.get(stem, stem)}
        out = set()
        for i in t["inputs"]:
            out |= sources(i, seen)
        return out

    rows = []
    for name, r in rid.items():
        t = producer.get(name)
        stage = name.split("_")[0] if name.split("_")[0] in ("raw", "clean", "ontology", "monitoring") else "ai"
        rows.append({
            "name": name, "rid": r, "stage": stage,
            "transform": t["transform"] if t else None,
            "sources": sorted(sources(name)) or (["Access test (step 1)"] if "access_test" in name else ["(none: seed or written by Actions)"]),
            "exact_30d_cs_9nov": exact.get(name),
        })
    dest = ROOT / "apps/morning-run/src/cost/registry.json"
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(json.dumps({"made": "2026-11-26", "exact_window_end_utc": "2026-11-10T00:00:00Z", "datasets": rows}, indent=1))
    miss = [x["name"] for x in rows if not x["transform"]]
    print(f"{len(rows)} datasets · {sum(1 for x in rows if x['exact_30d_cs_9nov'])} with exact 9 Nov compute · no producer in our code: {miss}")


if __name__ == "__main__":
    main()
