import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SRC, filesUnder, findHex, stripComments } from "@/test/scan";

// Raw brand variables (--green-900, --lime-500, --score-poor-500 ...) belong to tokens.css only.
const RAW_VAR = /var\(\s*--(?:green|lime|neutral|red|score-[a-z]+)-\d+/g;
const findRawVars = (source: string) => stripComments(source).match(RAW_VAR) ?? [];

describe("scanner", () => {
  it("finds raw brand variables", () => {
    expect(findRawVars("a { color: var(--green-900); }")).toHaveLength(1);
    expect(findRawVars("a { color: var( --score-poor-500 ); }")).toHaveLength(1);
  });
  it("lets semantic tokens through", () => {
    expect(findRawVars("a { color: var(--color-primary); border-color: var(--chip-border) }")).toEqual([]);
  });
});

describe("components use semantic tokens only", () => {
  const files = filesUnder(SRC, [".css", ".tsx"]).filter((f) => path.basename(f) !== "tokens.css");
  it("scans real files", () => expect(files.length).toBeGreaterThan(5));
  it("finds no raw brand variables or hex values in any component or module CSS", () => {
    const hits = files.flatMap((f) => {
      const src = fs.readFileSync(f, "utf8");
      return [...findRawVars(src), ...findHex(src)].map((h) => `${path.relative(SRC, f)} -> ${h}`);
    });
    expect(hits).toEqual([]);
  });
});
