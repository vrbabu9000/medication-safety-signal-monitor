| Transform | Inputs | Outputs | Jobs | Median job | Compute-s / build |
|---|---|---|---|---|---|
| ai_label_extraction.compute | clean_label_sections, clean_label_versions, LLM: Claude 5.5 Sonnet | ai_label_section_extractions, ontology_labeled_reactions | 8 | 45 s | 480.0 |
| clean_drug_identity.compute_ingredients |  | clean_drug_ingredients | – | – | – |
| clean_drug_identity.compute_identity | raw_rxnorm_related, raw_openfda_drugsfda, raw_openfda_ndc | clean_drug_identity | 2 | 16 s | – |
| clean_drug_identity.compute_product_map | raw_rxnorm_related, raw_openfda_drugsfda | clean_drug_product_map | – | – | – |
| clean_drug_identity.compute_package_map | raw_rxnorm_related, raw_openfda_ndc | clean_drug_package_map | – | – | – |
| clean_faers.compute_faers | raw_faers_quarter_files, clean_drug_identity | clean_faers_cases_current, clean_faers_case_reactions, clean_faers_drug_reaction | 3 | 29 s | 169.5 |
| clean_faers_incremental.compute_state | raw_faers_quarter_files, clean_drug_identity | clean_faers_inc_state_cases, clean_faers_inc_state_suspects, clean_faers_inc_state_reactions, clean_faers_inc_log | – | – | – |
| clean_faers_incremental.compute_outputs | clean_faers_inc_state_cases, clean_faers_inc_state_suspects, clean_faers_inc_state_reactions | clean_faers_inc_cases_current, clean_faers_inc_case_reactions, clean_faers_inc_drug_reaction | – | – | – |
| clean_faers_senders.compute_senders | raw_faers_quarter_files, clean_faers_cases_current | clean_faers_case_senders | 1 | 20 s | – |
| clean_label_product_map.compute | raw_dailymed_spl_xml, raw_openfda_drugsfda | clean_label_product_map | 3 | 18 s | 27.1 |
| clean_labels.compute_label_versions | raw_dailymed_spl_index, raw_dailymed_spl_xml | clean_label_versions | 5 | 23 s | 23.8 |
| clean_labels.compute_label_sections | raw_dailymed_spl_xml | clean_label_sections | 5 | 23 s | 38.0 |
| clean_recalls.compute_recalls_current | raw_openfda_enforcement | clean_recalls_current | 2 | 22 s | – |
| clean_recalls.compute_recall_product_match | clean_recalls_current, clean_drug_package_map, clean_drug_ingredients | clean_recall_product_match | 2 | 22 s | 48.1 |
| monitoring.compute | ontology_signal_signals, ontology_recall_recalls, ontology_label_labels, ontology_change_events, ai_label_section_extractions, clean_faers_cases_current, clean_faers_inc_log | monitoring_checks, monitoring_drift | 3 | 37 s | 97.9 |
| ontology_changes.compute_changes | ontology_signal_signals, ontology_recall_recalls, ontology_label_labels, ontology_link_drug_product, ontology_link_product_label, ontology_drug_drugs | ontology_change_events, ontology_change_snapshot | 5 | 26 s | 75.4 |
| ontology_changes.compute_source_status | clean_faers_cases_current, ontology_recall_recalls, ontology_label_labels, clean_drug_identity, raw_rxnorm_lookup | ontology_source_status | 5 | 26 s | 41.7 |
| ontology_objects.compute_drugs | clean_drug_ingredients, clean_drug_product_map, clean_recall_product_match, clean_faers_drug_reaction | ontology_drug_drugs | 3 | 33 s | 46.5 |
| ontology_objects.compute_products | clean_drug_product_map, clean_label_product_map | ontology_product_products, ontology_link_drug_product | – | – | – |
| ontology_objects.compute_labels | clean_label_versions, clean_label_sections, clean_label_product_map, clean_drug_product_map | ontology_label_labels, ontology_link_product_label | 3 | 33 s | 26.5 |
| ontology_objects.compute_recalls | clean_recalls_current, clean_recall_product_match | ontology_recall_recalls, ontology_link_recall_product, ontology_link_recall_drug | 3 | 33 s | 24.3 |
| ontology_objects.compute_triage_seed |  | ontology_triage_decisions | – | – | – |
| ontology_signals.compute | clean_faers_cases_current, clean_faers_case_reactions, clean_faers_drug_reaction, clean_drug_ingredients, ontology_link_drug_product, ontology_product_products, clean_label_sections, ontology_labeled_reactions, clean_faers_case_senders | ontology_ae_stats, ontology_signal_signals, ontology_label_synonyms | 8 | 32 s | 113.9 |
| raw_dailymed_spl.compute |  | raw_dailymed_spl_index, raw_dailymed_spl_xml | 3 | 113 s | 350.5 |
| raw_faers_quarters.compute |  | raw_faers_quarter_files, raw_faers_quarter_manifest | 1 | 254 s | 795.6 |
| raw_openfda_enforcement.compute |  | raw_openfda_enforcement | 3 | 53 s | 146.2 |
| raw_openfda_products.compute_drugsfda |  | raw_openfda_drugsfda | 2 | 56 s | 221.1 |
| raw_openfda_products.compute_ndc |  | raw_openfda_ndc | 2 | 62 s | 238.1 |
| raw_rxnorm.compute |  | raw_rxnorm_lookup, raw_rxnorm_related | – | – | – |

| Raw source transform | Transforms that rerun | Compute-s per change (known parts) | Sum of median job times |
|---|---|---|---|
| raw_dailymed_spl.compute | 11 (10 measured) | 1,275 | 376 s |
| raw_faers_quarters.compute | 10 (7 measured) | 1,341 | 457 s |
| raw_openfda_enforcement.compute | 8 (7 measured) | 480 | 252 s |
| raw_openfda_products.compute_drugsfda | 15 (9 measured) | 820 | 326 s |
| raw_openfda_products.compute_ndc | 14 (9 measured) | 855 | 336 s |
| raw_rxnorm.compute | 17 (9 measured) | 644 | 307 s |
