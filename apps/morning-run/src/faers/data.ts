// FAERS drug analytics: read the two F-A1 datasets from Foundry (read-only) with the public Datasets API (readTable, CSV).
// Scope: api:use-datasets-read (already granted for the A035 ledger). No Ontology objects needed for this screen.
import type { Client } from "@osdk/client";
import { Datasets } from "@osdk/foundry";
import { buildDrugs, parseCsv, type Row } from "./rules";

// Data/curated in the project (F-A1, built 28 Nov 2026). Columns are named so a later column change fails loudly.
export const DATASETS = {
  weekly: {
    name: "ontology_faers_drug_weekly",
    rid: "ri.foundry.main.dataset.11ec8fdd-62db-4c19-b455-38de744248f6",
    columns: ["drug", "ingredient_rxcui", "week", "reports", "median_week", "x_median", "top_sender", "top_sender_pct", "usual_pct", "is_spike", "is_batch"],
  },
  profile: {
    name: "ontology_faers_drug_profile",
    rid: "ri.foundry.main.dataset.12ffec3f-94e8-4495-9a12-9fcae1dca4c7",
    columns: ["drug", "ingredient_rxcui", "window", "reports", "people", "serious_death", "serious_hospital", "serious_other", "serious_none",
      "rep_hcp", "rep_consumer", "rep_lawyer", "rep_not_stated", "top_sender", "top_sender_pct", "lag_median_days", "lag_filled_pct", "us_pct",
      "ind_with_row", "ind_unknown", "ind_top_json"],
  },
} as const;

async function readCsv(client: Client, rid: string, columns: readonly string[]): Promise<Row[]> {
  const res = await Datasets.Datasets.readTable(client, rid, { format: "CSV", columns: [...columns] });
  if (!res.ok) {
    throw new Error(`readTable ${rid}: HTTP ${res.status}`);
  }
  return parseCsv(await res.text());
}

export async function loadDrugAnalytics(client: Client) {
  const t0 = performance.now();
  const [weekly, profile] = await Promise.all([
    readCsv(client, DATASETS.weekly.rid, DATASETS.weekly.columns),
    readCsv(client, DATASETS.profile.rid, DATASETS.profile.columns),
  ]);
  return { drugs: buildDrugs(weekly, profile), rows: { weekly: weekly.length, profile: profile.length }, ms: Math.round(performance.now() - t0) };
}
