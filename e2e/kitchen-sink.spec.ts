import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/dev/kitchen-sink");
  await expect(page.getByRole("heading", { name: "Kitchen sink", level: 1 })).toBeVisible();
});

test("passes axe", async ({ page }) => {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);
});

test("opens a tooltip with a tap or click on an amount", async ({ page }) => {
  await page.getByRole("button", { name: /^Why is this/ }).first().click();
  await expect(page.getByRole("tooltip")).toBeVisible();
});

test("every button, link and input is at least 44x44", async ({ page }) => {
  const small = await page.$$eval("main button, main a[href], main input, main select, main textarea, main [role=button]", (els) =>
    els
      .map((el) => ({ el, r: el.getBoundingClientRect() }))
      .filter(({ r }) => r.width > 0 && (r.width < 43.5 || r.height < 43.5))
      .map(({ el, r }) => `${el.outerHTML.slice(0, 80)} ${Math.round(r.width)}x${Math.round(r.height)}`),
  );
  expect(small).toEqual([]);
});
