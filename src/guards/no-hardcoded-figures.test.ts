import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SRC, filesUnder, findFigures } from "@/test/scan";

// Placeholder figures live in src/mocks and tests only. src/lib/constants.ts is the one
// allow-listed place for small UI numbers (breakpoints, timeouts). format.ts holds the ₦ symbol.
const EXEMPT = [
  /^mocks\//,
  /^test\//,
  /^guards\//,
  /\.test\.tsx?$/,
  /^lib\/format\.ts$/,
  /^lib\/constants\.ts$/,
  /^shell\/icons\.tsx$/, // SVG path data, not figures
];

describe("scanner", () => {
  it("catches money, dates, rates and years in literals", () => {
    expect(findFigures('const a = "₦500"')).not.toEqual([]);
    expect(findFigures("const a = <p>NGN 5</p>")).not.toEqual([]);
    expect(findFigures("const a = 300000")).not.toEqual([]);
    expect(findFigures('const a = "30,600"')).not.toEqual([]);
    expect(findFigures('const a = "2026-12-25"')).not.toEqual([]);
    expect(findFigures('const a = "2% fee"')).not.toEqual([]);
  });
  it("lets small UI numbers and comments through", () => {
    expect(findFigures("const a = 44; const b = 200; // ₦500 in 2026")).toEqual([]);
    expect(findFigures("/* NGN 5000 */ const a = 1")).toEqual([]);
  });
});

describe("no hard-coded figures in src/", () => {
  const files = filesUnder(SRC, [".ts", ".tsx"]).filter((f) => {
    const rel = path.relative(SRC, f).split(path.sep).join("/");
    return !EXEMPT.some((re) => re.test(rel));
  });

  it("scans real files", () => expect(files.length).toBeGreaterThan(5));

  it("finds no ₦, NGN, money, date or rate literals in components, content or app code", () => {
    const hits = files.flatMap((f) => findFigures(fs.readFileSync(f, "utf8")).map((h) => `${path.relative(SRC, f)} -> ${h}`));
    expect(hits).toEqual([]);
  });
});
