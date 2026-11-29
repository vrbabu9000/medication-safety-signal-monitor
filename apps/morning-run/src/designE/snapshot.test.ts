import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";
import { DATA_FILE_NAMES, DATA_FILES, parseGlobals } from "./snapshot";

const repo = (p: string) => fileURLToPath(new URL(`../../../../${p}`, import.meta.url));

describe("design E snapshot files (A046)", () => {
  test.each(DATA_FILE_NAMES)("%s parses without eval and sets its globals", (f) => {
    const g = parseGlobals(fs.readFileSync(repo(`docs/02-design-thinking/site-designs-v2/E-tool/${f}`), "utf8"));
    expect(Object.keys(g).sort()).toEqual([...DATA_FILES[f].globals].sort());
  });

  test("code is refused", () => {
    expect(() => parseGlobals('alert("x")')).toThrow();
    expect(() => parseGlobals("window.X = (function(){return 1})();")).toThrow();
    expect(parseGlobals('// c\nwindow.A=[1,2];\nwindow.B = {"x":1};')).toEqual({ A: [1, 2], B: { x: 1 } });
  });
});
