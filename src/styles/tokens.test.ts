import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const file = path.resolve(__dirname, "tokens.css");
const source = fs.readFileSync(file, "utf8");
const css = source.replace(/\/\*[\s\S]*?\*\//g, "");

function blocks(selector: string): Map<string, string>[] {
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter((m) => m[1].trim() === selector)
    .map((m) => new Map([...m[2].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((d) => [d[1], d[2].trim()])));
}
const merge = (list: Map<string, string>[]) => new Map(list.flatMap((m) => [...m]));
const light = merge(blocks(":root"));
const dark = merge(blocks('[data-theme="dark"]'));

const RAW = /^--(green|lime|neutral|red|score-[a-z]+)-\d+$/;
const SEMANTIC = [
  "--color-bg", "--color-surface", "--color-surface-soft", "--color-tint",
  "--color-text", "--color-text-secondary", "--color-text-muted", "--color-text-hint",
  "--color-border", "--color-divider", "--color-control-border",
  "--color-primary", "--color-primary-hover", "--color-on-primary", "--color-on-primary-text",
  "--color-on-primary-muted", "--color-on-primary-divider",
  "--color-accent", "--color-error", "--color-error-tint", "--color-focus",
  "--chip-active-bg", "--chip-active-text", "--chip-error-bg", "--chip-error-text",
  "--chip-neutral-bg", "--chip-neutral-text", "--chip-pending-bg", "--chip-border",
  ...["poor", "fair", "good", "verygood", "excellent"].flatMap((b) => [`--band-${b}-fill`, `--band-${b}-tint`, `--band-${b}-text`]),
  "--band-unfilled",
];

describe("tokens.css raw layer", () => {
  const raw = [...light].filter(([k]) => RAW.test(k));
  it("holds the brand values as raw hex", () => {
    expect(light.get("--green-900")).toBe("#144733");
    expect(light.get("--lime-500")).toBe("#84CA23");
    expect(raw.length).toBeGreaterThan(15);
    expect(raw.every(([, v]) => /^#[0-9A-Fa-f]{6}$/.test(v))).toBe(true);
  });
  it("has score band raw values", () => {
    expect(raw.filter(([k]) => k.startsWith("--score-")).length).toBe(15);
  });
});

describe("tokens.css semantic layer", () => {
  it("defines every semantic token in :root, pointing at tokens, never at hex", () => {
    for (const name of SEMANTIC) {
      expect(light.get(name), name).toMatch(/^var\(--[\w-]+\)$/);
    }
  });
  it("repeats every semantic token under [data-theme=\"dark\"] with the light values for now", () => {
    expect(dark.size).toBeGreaterThan(0);
    for (const name of SEMANTIC) expect(dark.get(name), name).toBe(light.get(name));
  });
  it("maps Active chips to lime fill with dark green text", () => {
    expect(light.get("--chip-active-bg")).toBe("var(--color-accent)");
    expect(light.get("--chip-active-text")).toBe("var(--color-primary)");
  });
  it("marks the dark block as pending design sign-off", () => {
    expect(source).toContain("/* TODO dark palette - pending design sign-off */");
  });
  it("sets color-scheme in both", () => {
    expect(light.get("color-scheme") ?? css.match(/:root\s*\{[^}]*color-scheme:/)?.[0]).toBeTruthy();
    expect(css).toMatch(/\[data-theme="dark"\]\s*\{[^}]*color-scheme:/);
  });
  it("leaves no old brand-named tokens behind", () => {
    expect([...light.keys()].filter((k) => /^--color-(brand|page|ink|line|on-brand)/.test(k))).toEqual([]);
  });
});
