import fs from "node:fs";
import path from "node:path";

/** Contents of the `@media (min-width: Npx) { ... }` block, found by brace matching. */
function mediaBlock(css: string, minWidth: number): string {
  const start = css.indexOf(`@media (min-width: ${minWidth}px)`);
  if (start < 0) return "";
  let depth = 0;
  for (let i = css.indexOf("{", start); i < css.length; i++) {
    if (css[i] === "{") depth++;
    if (css[i] === "}" && --depth === 0) return css.slice(css.indexOf("{", start) + 1, i);
  }
  return "";
}

/** The declaration block of the first rule whose selector list contains `selector`. With `minWidth`, looks inside that min-width media query only. */
export function cssRule(file: string, selector: string, minWidth?: number): string {
  let css = fs.readFileSync(path.resolve(__dirname, "..", file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  if (minWidth !== undefined) css = mediaBlock(css, minWidth);
  const re = /([^{}]+)\{([^{}]*)\}/g;
  for (let m = re.exec(css); m; m = re.exec(css)) {
    if (m[1].split(",").some((s) => s.trim() === selector)) return m[2];
  }
  return "";
}
