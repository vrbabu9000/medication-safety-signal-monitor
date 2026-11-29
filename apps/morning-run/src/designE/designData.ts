// Design E in the app (A046): live Ontology rows -> the exact shape of design E's data.js (window.RECALLS, window.SIGNALS).
// Two steps, both pure and tested against the 26 Nov files:
//   1. toPull*: Ontology object -> one row of live-data-2026-11-26.json (the read-only pull the snapshot was made from)
//   2. toDesign*: pull rows + hand-written glosses -> data.js rows
// Hand-written text (recall "short" + "why", signal "gloss") is not in Foundry. It is read from the snapshot data.js;
// a recall or signal that is new since the snapshot gets a plain fallback made from the FDA text (marked in `missingGloss`).

/** The Ontology properties used (MssmRecall). Longs arrive as strings from the OSDK, so both are accepted. */
export type RawRecall = {
  recallNumber: string;
  classification?: string;
  searchIngredient?: string;
  recallingFirm?: string;
  productDescription?: string;
  reasonForRecall?: string;
  reportDate?: string;
  recallInitiationDate?: string;
  productQuantity?: string;
  status?: string;
  nMatchedProducts?: number | string;
};

/** The Ontology properties used (MssmSignal). */
export type RawSignal = {
  signalKey?: string;
  ingredientName?: string;
  pt?: string;
  aDrugReaction?: number | string;
  ic025?: number;
  prr?: number | null;
  prrCiLow?: number | null;
  topSender?: string;
  topSenderShare?: number;
  outlierFlags?: string | null;
  labelStatus?: string;
  nReferenceLabels?: number | string;
  aiLabelsChecked?: number | string;
  rankInBucket?: number | string;
  window?: string;
};

export type PullRecall = {
  recall_number: string;
  cls: string;
  drug: string;
  firm: string;
  product_fda_text: string;
  reason_fda_text: string;
  fda_report_date: string;
  recall_start: string;
  quantity: string;
  fda_status: string;
  our_products_matched: string;
};

export type PullSignal = {
  drug: string;
  reaction: string;
  gloss?: string;
  reports: string;
  ic025: number;
  at_least_x_expected: number;
  prr: number | null;
  prr_low: number | null;
  top_sender: string;
  top_sender_share_pct: number;
  flags: string | null;
  few_reports_flag: boolean;
  label_status: string;
  labels_searched: string;
  labels_read_by_ai: string;
  rank_for_drug: string;
  window: string;
};

export type DesignRecall = {
  id: string;
  cls: number;
  drug: string;
  firm: string;
  short: string;
  why: string;
  product: string;
  reason: string;
  report: string;
  start: string;
  qty: string;
  status: string;
  matched: number;
};

export type DesignSignal = {
  key: string;
  drug: string;
  rx: string;
  gloss: string | null; // null = no plain gloss; design E then shows the MedDRA term
  n: number;
  ic: number;
  x: number;
  prr: number | null;
  prrLow: number | null;
  sender: string;
  share: number;
  few: boolean;
  labels: number;
  ai: number;
  rank: number;
};

/** The outlier flag that means "PRR unstable, few reports" (ontology_signals.py). */
export const FEW_FLAG = "prr_unstable_small_c";
const PRODUCT_MAX = 200; // the 26 Nov pull kept the first 200 characters of the FDA product text

const str = (v: unknown): string => (v == null ? "" : String(v));
/**
 * Python's round(x, d) exactly (R9): Python rounds the EXACT binary value of the double, half to even.
 * The exact decimal expansion of a double is finite; toPrecision(60) gives enough digits to decide every tie
 * (a double has at most 17 significant digits of its own, and its exact expansion is what Python compares).
 */
export function pyRound(x: number, d = 0): number {
  if (!Number.isFinite(x)) {
    return x;
  }
  const neg = x < 0;
  const exact = exactDecimal(Math.abs(x)); // "123.4500000000000028421709…"
  const [ip, fp = ""] = exact.split(".");
  const keep = fp.padEnd(d, "0").slice(0, d);
  const rest = fp.slice(d);
  const digits = (ip + keep).replace(/^0+(?=\d)/, "");
  let n = BigInt(digits || "0");
  const first = rest[0] ?? "0";
  const tail = rest.slice(1).replace(/0+$/, "");
  const up = first > "5" || (first === "5" && (tail.length > 0 || n % 2n === 1n));
  if (up) {
    n += 1n;
  }
  const str = n.toString().padStart(d + 1, "0");
  const out = Number(d ? `${str.slice(0, str.length - d)}.${str.slice(str.length - d)}` : str);
  return neg ? -out : out;
}

/** Exact decimal expansion of a non-negative finite double (no exponent). */
function exactDecimal(x: number): string {
  if (x === 0) {
    return "0";
  }
  // x = m * 2^e with integer m: read the bits.
  const buf = new DataView(new ArrayBuffer(8));
  buf.setFloat64(0, x);
  const hi = buf.getUint32(0);
  const lo = buf.getUint32(4);
  const expBits = (hi >>> 20) & 0x7ff;
  let m = (BigInt(hi & 0xfffff) << 32n) | BigInt(lo);
  let e: number;
  if (expBits === 0) {
    e = -1074;
  } else {
    m |= 1n << 52n;
    e = expBits - 1075;
  }
  if (e >= 0) {
    return (m << BigInt(e)).toString();
  }
  // m / 2^-e = m * 5^-e / 10^-e
  const k = -e;
  const scaled = (m * 5n ** BigInt(k)).toString().padStart(k + 1, "0");
  return `${scaled.slice(0, scaled.length - k)}.${scaled.slice(scaled.length - k)}`;
}

/** Python's round(x, d) on the same double. */
const roundTo = (x: number, d: number): number => pyRound(x, d);
/** Python round(x) to an integer: half to even. */
export const roundHalfEven = (x: number): number => pyRound(x, 0);

// --- step 1: Ontology -> pull row ----------------------------------------------------------------------
export function toPullRecall(r: RawRecall): PullRecall {
  return {
    recall_number: r.recallNumber,
    cls: str(r.classification),
    drug: str(r.searchIngredient),
    firm: str(r.recallingFirm),
    product_fda_text: str(r.productDescription).slice(0, PRODUCT_MAX),
    reason_fda_text: str(r.reasonForRecall),
    fda_report_date: str(r.reportDate),
    recall_start: str(r.recallInitiationDate),
    quantity: str(r.productQuantity),
    fda_status: str(r.status),
    our_products_matched: str(r.nMatchedProducts),
  };
}

export function toPullSignal(s: RawSignal): PullSignal {
  const flags = s.outlierFlags ? s.outlierFlags : null;
  const ic025 = Number(s.ic025);
  return {
    drug: str(s.ingredientName),
    reaction: str(s.pt),
    reports: str(s.aDrugReaction),
    ic025: roundTo(ic025, 2),
    at_least_x_expected: Math.floor(2 ** ic025),
    prr: s.prr == null ? null : roundTo(s.prr, 1),
    prr_low: s.prrCiLow == null ? null : roundTo(s.prrCiLow, 1),
    top_sender: str(s.topSender),
    top_sender_share_pct: roundHalfEven(Number(s.topSenderShare ?? 0) * 100),
    flags,
    few_reports_flag: !!flags && flags.split(/[,;| ]+/).includes(FEW_FLAG),
    label_status: str(s.labelStatus),
    labels_searched: str(s.nReferenceLabels),
    labels_read_by_ai: str(s.aiLabelsChecked),
    rank_for_drug: str(s.rankInBucket),
    window: str(s.window),
  };
}

// --- step 2: pull row -> data.js row -------------------------------------------------------------------
/** R10: one rule with the payload builder: an unknown or blank class = 0 ("Not yet classified"), never Class III. */
export const CLS: Record<string, number> = { "Class I": 1, "Class II": 2, "Class III": 3 };
export const UNCLASSIFIED = 0;
/** R2: ids go into design E's HTML and URLs; anything outside these shapes is dropped (and counted). */
export const RECALL_ID = /^[A-Z]-\d{4}-\d{4}$/;
export const SIGNAL_KEY = /^[a-z0-9-]{1,120}$/;

/** "625500 syringes" -> "625,500 syringes"; a trailing full stop goes ("10,953 cartons." -> "10,953 cartons"). */
export function cleanQty(q: string): string {
  return q
    .trim()
    .replace(/\.$/, "")
    .replace(/^\d{4,}/, (n) => Number(n).toLocaleString("en-US"));
}

/** openFDA sends some degree signs as "¿" (bad encoding): "25¿C" -> "25°C". */
export const cleanFdaText = (t: string): string => t.trim().replace(/¿(?=[CF]\b)/g, "°");

export const signalKey = (drug: string, reaction: string): string =>
  `${drug}-${reaction}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export type Glosses = {
  recalls: Map<string, { short: string; why: string }>;
  signals: Map<string, string | null>;
  /** Snapshot order of recall ids (data.js lists Class I first, then a hand-picked order inside a class). */
  recallOrder: string[];
  /** Snapshot order of signal keys (breaks ties of equal rounded IC025 the same way). */
  signalOrder: string[];
};

export function glossesFrom(snapshot: { RECALLS?: unknown; SIGNALS?: unknown }): Glosses {
  const R = (Array.isArray(snapshot.RECALLS) ? snapshot.RECALLS : []) as DesignRecall[];
  const S = (Array.isArray(snapshot.SIGNALS) ? snapshot.SIGNALS : []) as DesignSignal[];
  return {
    recalls: new Map(R.map((r) => [r.id, { short: r.short, why: r.why }])),
    signals: new Map(S.map((s) => [s.key, s.gloss])),
    recallOrder: R.map((r) => r.id),
    signalOrder: S.map((s) => s.key),
  };
}

const cap = (s: string): string => (s ? s[0].toUpperCase() + s.slice(1) : s);
/** Fallback "short" for a recall with no hand-written name: drug + the firm. */
const fallbackShort = (p: PullRecall): string => `${cap(p.drug)} (${p.firm.split(/[,.]/)[0].trim()})`;
/** Fallback "why": the first clause of the FDA reason. */
const fallbackWhy = (p: PullRecall): string => {
  const first = cleanFdaText(p.reason_fda_text).split(/[;:]/)[0].trim();
  return first.length > 60 ? `${first.slice(0, 57).trim()}…` : first;
};

export type DesignData = { RECALLS: DesignRecall[]; SIGNALS: DesignSignal[]; missingGloss: string[]; dropped: string[] };

export function toDesign(pull: { recalls: PullRecall[]; signals: PullSignal[] }, g: Glosses): DesignData {
  const missingGloss: string[] = [];
  const dropped: string[] = [];
  const rank = new Map(g.recallOrder.map((id, i) => [id, i]));
  const okRecalls = pull.recalls.filter((p) => RECALL_ID.test(p.recall_number) || (dropped.push(`recall ${p.recall_number.slice(0, 40)}`), false));
  const recalls = okRecalls.map((p): DesignRecall => {
    const gl = g.recalls.get(p.recall_number);
    if (!gl) {
      missingGloss.push(p.recall_number);
    }
    return {
      id: p.recall_number,
      cls: CLS[p.cls] ?? UNCLASSIFIED,
      drug: p.drug,
      firm: p.firm,
      short: gl?.short ?? fallbackShort(p),
      why: gl?.why ?? fallbackWhy(p),
      product: cleanFdaText(p.product_fda_text),
      reason: cleanFdaText(p.reason_fda_text),
      report: p.fda_report_date,
      start: p.recall_start,
      qty: cleanQty(p.quantity),
      status: p.fda_status,
      matched: Number(p.our_products_matched),
    };
  });
  // Class first; inside a class the snapshot order, then new recalls newest report first.
  const BIG = Number.MAX_SAFE_INTEGER;
  recalls.sort(
    (a, b) => a.cls - b.cls || (rank.get(a.id) ?? BIG) - (rank.get(b.id) ?? BIG) || b.report.localeCompare(a.report),
  );

  const okSignals = pull.signals.filter((p) => SIGNAL_KEY.test(signalKey(p.drug, p.reaction)) || (dropped.push(`signal ${p.drug.slice(0, 40)}`), false));
  const signals = okSignals.map((p): DesignSignal => {
    const key = signalKey(p.drug, p.reaction);
    // A signal new since the snapshot has no hand-written gloss: null, and design E shows the MedDRA term.
    const known = g.signals.has(key);
    if (!known) {
      missingGloss.push(key);
    }
    const gloss = known ? (g.signals.get(key) ?? null) : (p.gloss ?? null);
    return {
      key,
      drug: p.drug,
      rx: p.reaction,
      gloss,
      n: Number(p.reports),
      ic: p.ic025,
      x: p.at_least_x_expected,
      prr: p.prr,
      prrLow: p.prr_low,
      sender: p.top_sender,
      share: p.top_sender_share_pct,
      few: p.few_reports_flag,
      labels: Number(p.labels_searched),
      ai: Number(p.labels_read_by_ai),
      rank: Number(p.rank_for_drug),
    };
  });
  const srank = new Map(g.signalOrder.map((k, i) => [k, i]));
  // Strongest first; ties keep the snapshot order, new ones by key.
  signals.sort((a, b) => b.ic - a.ic || (srank.get(a.key) ?? BIG) - (srank.get(b.key) ?? BIG) || a.key.localeCompare(b.key));
  return { RECALLS: recalls, SIGNALS: signals, missingGloss, dropped };
}

/** Both steps: live Ontology objects -> data.js globals. */
export const designFromOntology = (recalls: RawRecall[], signals: RawSignal[], g: Glosses): DesignData =>
  toDesign({ recalls: recalls.map(toPullRecall), signals: signals.map(toPullSignal) }, g);
