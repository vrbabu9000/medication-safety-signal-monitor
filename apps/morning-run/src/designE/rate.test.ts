// Round 6 (QA N-02): the Cost rate box saves only a whole, valid rate. parseRate lives in design E (E-tool/rate.js).
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

type Parsed = { ok: boolean; v?: number; empty?: boolean; msg?: string };
const code = fs.readFileSync(path.resolve(__dirname, "../../../../docs/02-design-thinking/site-designs-v2/E-tool/rate.js"), "utf8");
const win: { parseRate?: (t: unknown) => Parsed } = {};
new Function("window", code)(win);
const parseRate = win.parseRate!;

describe("parseRate (rate box)", () => {
  it("accepts plain decimals in range", () => {
    expect(parseRate("0.05")).toEqual({ ok: true, v: 0.05 });
    expect(parseRate("$60")).toEqual({ ok: true, v: 60 });
    expect(parseRate("1000")).toEqual({ ok: true, v: 1000 });
  });
  it("rejects what a keystroke-by-keystroke save let through", () => {
    expect(parseRate("1e9").ok).toBe(false); // the full text, not its first keystroke "1"
    expect(parseRate("1000000000").ok).toBe(false);
    expect(parseRate("0").ok).toBe(false);
    expect(parseRate("-5").ok).toBe(false);
    expect(parseRate("abc").ok).toBe(false);
  });
  it("treats empty as reset to the placeholder", () => {
    expect(parseRate(" ")).toEqual({ ok: false, empty: true });
  });
});
