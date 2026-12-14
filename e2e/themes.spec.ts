import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const open = async (page: import("@playwright/test").Page) => {
  await page.goto("/dev/kitchen-sink");
  await expect(page.getByRole("heading", { name: "Kitchen sink", level: 1 })).toBeVisible();
};

for (const theme of ["light", "dark"] as const) {
  test(`kitchen sink passes axe in the ${theme} theme`, async ({ page }) => {
    await open(page);
    if (theme === "dark") await page.getByRole("button", { name: "Switch theme" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations).toEqual([]);
  });
}

test("data-theme=dark switches --color-bg, and the page background follows it", async ({ page }) => {
  await open(page);
  // The dark palette is pending, so prove the wiring with a sentinel override for the dark selector.
  await page.addStyleTag({ content: '[data-theme="dark"] { --color-bg: rgb(1, 2, 3); }' });
  const read = () =>
    page.evaluate(() => ({
      token: getComputedStyle(document.documentElement).getPropertyValue("--color-bg").trim(),
      background: getComputedStyle(document.documentElement).backgroundColor,
    }));
  const before = await read();
  await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  const after = await read();
  expect(before.token).not.toBe(after.token);
  expect(after.token).toBe("rgb(1, 2, 3)");
  expect(after.background).toBe("rgb(1, 2, 3)");
});

test("defaults to light and declares color-scheme", async ({ page }) => {
  await open(page);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)).toBe("light");
});

test("a saved dark theme is applied before first paint (no flash)", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("theme", "dark");
    const seen: (string | null)[] = [];
    (window as unknown as { __themes: typeof seen }).__themes = seen;
    new MutationObserver(() => seen.push(document.documentElement.getAttribute("data-theme"))).observe(document, {
      subtree: true,
      attributes: true,
      attributeFilter: ["data-theme"],
    });
  });
  await open(page);
  const seen = await page.evaluate(() => (window as unknown as { __themes: (string | null)[] }).__themes);
  expect(seen.length).toBeGreaterThan(0);
  expect(seen).not.toContain("light");
  expect(seen[0]).toBe("dark");
});
