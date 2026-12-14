import fs from "node:fs";
import path from "node:path";

/** The declaration block of the first rule whose selector list contains `selector`. */
export function cssRule(file: string, selector: string): string {
  const css = fs.readFileSync(path.resolve(__dirname, "..", file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const re = /([^{}]+)\{([^{}]*)\}/g;
  for (let m = re.exec(css); m; m = re.exec(css)) {
    if (m[1].split(",").some((s) => s.trim() === selector)) return m[2];
  }
  return "";
}
