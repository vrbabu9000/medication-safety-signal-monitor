// Exact project compute for one window, read by hand from Foundry Resource Management (read only, 28 Nov 2026):
// Analysis, 10-27 Nov 2026 (UTC days), grouped by source. Saved per dataset in tools/m2_cost/out/. Do not edit by hand
// without a new read; see A035 "S4 result".
window.PROJECT_COMPUTE = {
  window: "2026-11-10..2026-11-27", days: 18,
  parts: [
    { label: "Pipelines", cs: 1703, sub: "builds" },
    { label: "Screen queries", cs: 1441, sub: "app + Explorer" },
    { label: "Indexing", cs: 1411, sub: "objects" },
    { label: "Actions", cs: 279, sub: "case steps" },
    { label: "Checks", cs: 119, sub: "health + SQL" }
  ]
};
