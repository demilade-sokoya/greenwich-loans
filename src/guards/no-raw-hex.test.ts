import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SRC, filesUnder, findHex } from "@/test/scan";

describe("scanner", () => {
  it("finds hex colours", () => {
    expect(findHex("color: #144733;")).toEqual(["#144733"]);
    expect(findHex("fill: #FFF; stroke: #aabbccdd")).toHaveLength(2);
  });
  it("ignores anchors and comments", () => {
    expect(findHex('<a href="#main-content">')).toEqual([]);
    expect(findHex("/* #144733 */ a { color: var(--color-brand) }")).toEqual([]);
  });
});

describe("no raw hex outside tokens.css", () => {
  const files = filesUnder(SRC, [".css", ".tsx"]).filter((f) => path.basename(f) !== "tokens.css");
  it("scans real files", () => expect(files.length).toBeGreaterThan(5));
  it("finds none in .css, .module.css or .tsx", () => {
    const hits = files.flatMap((f) => findHex(fs.readFileSync(f, "utf8")).map((h) => `${path.relative(SRC, f)} -> ${h}`));
    expect(hits).toEqual([]);
  });
});
