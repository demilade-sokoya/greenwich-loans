import fs from "node:fs";
import path from "node:path";

export const SRC = path.resolve(__dirname, "..");

export function filesUnder(dir: string, exts: string[]): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return filesUnder(p, exts);
    return exts.some((x) => e.name.endsWith(x)) ? [p] : [];
  });
}

export const stripComments = (s: string) =>
  s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");

const FIGURES: [string, RegExp][] = [
  ["currency", /₦|\bNGN\b/],
  ["thousands separator", /\b\d{1,3}(?:,\d{3})+\b/],
  ["numeric separator", /\b\d{1,3}(?:_\d{3})+\b/],
  ["4+ digit number or year", /\b\d{4,}\b/],
  ["percentage", /\b\d+(?:\.\d+)?\s?%/],
];

/** Money-, date- or rate-looking literals in source text (comments ignored). */
export function findFigures(source: string): string[] {
  const code = stripComments(source);
  return FIGURES.flatMap(([name, re]) => {
    const m = code.match(new RegExp(re.source, "g"));
    return m ? m.map((x) => `${name}: ${x}`) : [];
  });
}

const HEX = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/g;
export const findHex = (source: string): string[] => stripComments(source).match(HEX) ?? [];
