import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";
import {
  cleanFdaText,
  cleanQty,
  designFromOntology,
  type DesignRecall,
  type DesignSignal,
  glossesFrom,
  type PullRecall,
  type PullSignal,
  type RawRecall,
  type RawSignal,
  pyRound,
  RECALL_ID,
  roundHalfEven,
  signalKey,
  toDesign,
  toPullRecall,
  toPullSignal,
} from "./designData";
import { parseGlobals } from "./snapshot";

const repo = (p: string) => fileURLToPath(new URL(`../../../../${p}`, import.meta.url));
const E = "docs/02-design-thinking/site-designs-v2/E-tool/";
const snap = parseGlobals(fs.readFileSync(repo(`${E}data.js`), "utf8")) as { RECALLS: DesignRecall[]; SIGNALS: DesignSignal[] };
const pull26 = JSON.parse(fs.readFileSync(repo("docs/02-design-thinking/site-designs-v2/live-data-2026-11-26.json"), "utf8")) as {
  recalls: PullRecall[];
  signals: PullSignal[];
};

// Raw Ontology objects as the OSDK returns them (longs as strings), read live on 28 Nov 2026 via /design-data.
const RAW_RECALL: RawRecall = {
  recallNumber: "D-0788-2026",
  classification: "Class I",
  searchIngredient: "morphine",
  recallingFirm: "Fresenius Kabi USA, LLC",
  productDescription:
    "Morphine Sulfate Injection, USP, 2 mg /mL, 1 mL single-dose Simplist prefilled syringes, For Intramuscular or Intravenous use, Rx only, Fresenius Kabi, Lake Zurich, IL. Unit of Use NDC Number 76045-004-01; Unit of Sale NDC Number 76045-004-11",
  reasonForRecall: "Labeling: Label Mixup: MicroVault labeled as Morphine 2 mg/1 mL, contains a Prefilled Syringe of Dilaudid 0.5 mg/0.5 mL.",
  reportDate: "2026-08-26",
  recallInitiationDate: "2026-08-04",
  productQuantity: "625500 syringes",
  status: "Ongoing",
  nMatchedProducts: "1",
};
const RAW_SIGNALS: RawSignal[] = [
  {
    signalKey: "7052|Ewing's sarcoma|prr_evans_v2",
    ingredientName: "morphine",
    pt: "Ewing's sarcoma",
    aDrugReaction: "26",
    ic025: 4.8765605778540735,
    prr: 1684.1294487667606,
    prrCiLow: 731.9728845131357,
    topSender: "SANDOZ",
    topSenderShare: 0.19230769230769232,
    outlierFlags: "",
    labelStatus: "not_in_label",
    nReferenceLabels: "19",
    aiLabelsChecked: "0",
    rankInBucket: "1",
    window: "FAERS 2026Q1-2026Q2",
  },
  {
    // no PRR (unstable, few reports): the OSDK leaves prr / prrCiLow out
    signalKey: "4337|Trigemino-cardiac reflex|prr_evans_v2",
    ingredientName: "fentanyl",
    pt: "Trigemino-cardiac reflex",
    aDrugReaction: "12",
    ic025: 3.5744590681354693,
    topSender: "AUROBINDO",
    topSenderShare: 0.08333333333333333,
    outlierFlags: "prr_unstable_small_c",
    labelStatus: "not_in_label",
    nReferenceLabels: "6",
    aiLabelsChecked: "0",
    rankInBucket: "1",
    window: "FAERS 2026Q1-2026Q2",
  },
];

describe("design E data.js from the Ontology (A046)", () => {
  test("26 Nov pull + snapshot glosses -> exactly data.js (RECALLS and SIGNALS, order included)", () => {
    const out = toDesign(pull26, glossesFrom(snap));
    expect(out.missingGloss).toEqual([]);
    expect(out.RECALLS).toEqual(snap.RECALLS);
    expect(out.SIGNALS).toEqual(snap.SIGNALS);
    expect(out.RECALLS).toHaveLength(25);
    expect(out.SIGNALS).toHaveLength(36);
  });

  test("raw Ontology recall -> the 26 Nov pull row", () => {
    const want = pull26.recalls.find((r) => r.recall_number === "D-0788-2026")!;
    expect(toPullRecall(RAW_RECALL)).toEqual(want);
  });

  test("raw Ontology signals -> the 26 Nov pull rows (gloss is hand-written, not from Foundry)", () => {
    for (const raw of RAW_SIGNALS) {
      const { gloss: _gloss, ...want } = pull26.signals.find((s) => s.drug === raw.ingredientName && s.reaction === raw.pt)!;
      void _gloss;
      expect(toPullSignal(raw)).toEqual(want);
    }
  });

  test("both steps on raw objects give the data.js rows", () => {
    const out = designFromOntology([RAW_RECALL], RAW_SIGNALS, glossesFrom(snap));
    expect(out.RECALLS[0]).toEqual(snap.RECALLS.find((r) => r.id === "D-0788-2026"));
    expect(out.SIGNALS).toEqual(snap.SIGNALS.filter((s) => s.key === "morphine-ewing-s-sarcoma" || s.key === "fentanyl-trigemino-cardiac-reflex"));
  });

  test("a recall new since the snapshot gets plain fallback names and sorts by class, then newest", () => {
    const fresh: RawRecall = { ...RAW_RECALL, recallNumber: "D-9999-2026", classification: "Class II", reportDate: "2026-11-27", reasonForRecall: "cGMP Deviations: something" };
    const out = designFromOntology([fresh, RAW_RECALL], [], glossesFrom(snap));
    expect(out.missingGloss).toEqual(["D-9999-2026"]);
    expect(out.RECALLS.map((r) => r.id)).toEqual(["D-0788-2026", "D-9999-2026"]);
    expect(out.RECALLS[1].short).toBe("Morphine (Fresenius Kabi USA)");
    expect(out.RECALLS[1].why).toBe("cGMP Deviations");
  });

  test("text clean-ups", () => {
    expect(cleanQty("625500 syringes")).toBe("625,500 syringes");
    expect(cleanQty("10,953 cartons.")).toBe("10,953 cartons");
    expect(cleanQty("2591 100-count boxes")).toBe("2,591 100-count boxes");
    expect(cleanQty("N/A")).toBe("N/A");
    expect(cleanQty("820 vials")).toBe("820 vials");
    expect(cleanFdaText("stability (25¿C/60%RH). ")).toBe("stability (25°C/60%RH).");
    expect(signalKey("morphine", "Ewing's sarcoma")).toBe("morphine-ewing-s-sarcoma");
    expect(roundHalfEven(12.5)).toBe(12);
    expect(roundHalfEven(13.5)).toBe(14);
    expect(roundHalfEven(54.5454)).toBe(55);
  });

  test("R9: Python's round, exactly (half to even on the exact binary value)", () => {
    // python3 -c "print(round(2.25,1), round(68.5), round(69.5), round(0.125,2), round(2.675,2), round(68.50000000000001), round(-2.5), round(1e-7,3))"
    expect(pyRound(2.25, 1)).toBe(2.2);
    expect(roundHalfEven(68.5)).toBe(68);
    expect(roundHalfEven(69.5)).toBe(70);
    expect(pyRound(0.125, 2)).toBe(0.12);
    expect(pyRound(2.675, 2)).toBe(2.67);
    expect(roundHalfEven(68.50000000000001)).toBe(69);
    expect(roundHalfEven(-2.5)).toBe(-2);
    expect(pyRound(1e-7, 3)).toBe(0);
    expect(pyRound(1684.14, 1)).toBe(1684.1);
    expect(pyRound(3.35, 1)).toBe(3.4); // 3.35 is stored just above the tie
  });

  test("R10 + R2: unknown class = 0 (not Class III); rows with a bad id are dropped and counted", () => {
    const g = glossesFrom({});
    const base = toPullRecall(RAW_RECALL);
    const d = toDesign(
      {
        recalls: [
          { ...base, recall_number: "D-0001-2026", cls: "Not Yet Classified" },
          { ...base, recall_number: "D-0002-2026'); alert(1);//" },
        ],
        signals: [],
      },
      g,
    );
    expect(d.RECALLS.map((r) => [r.id, r.cls])).toEqual([["D-0001-2026", 0]]);
    expect(d.dropped).toHaveLength(1);
    expect(RECALL_ID.test("D-0788-2026")).toBe(true);
  });
});
