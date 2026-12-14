import { expect, test, type Page } from "@playwright/test";
import { expectNoAxeViolations, logIn } from "./helpers";

const region = (page: Page, name: string) => page.getByRole("region", { name, exact: true });

test.beforeEach(async ({ page }) => {
  await logIn(page, "A");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/^Good (morning|afternoon|evening), Tolu$/);
  await expect(region(page, "Salary advance")).toBeVisible();
  await expect(region(page, "Loan history").getByRole("listitem")).toHaveCount(2);
});

test("scenario A lands on Home with the loan, payments and history", async ({ page }) => {
  await expect(region(page, "Salary advance").getByText("₦306,000").first()).toBeVisible();
  await expect(region(page, "Payments")).toBeVisible();
  await expect(region(page, "Credit score")).toBeVisible();
});

test("passes axe", async ({ page }) => {
  await expectNoAxeViolations(page);
});

test("every link and button is at least 44px by 44px", async ({ page }) => {
  const small: string[] = [];
  for (const el of await page.locator("main a:visible, main button:visible, nav a:visible, header a:visible, header button:visible").all()) {
    const box = await el.boundingBox();
    if (box && (box.width < 44 || box.height < 44)) small.push(`${(await el.textContent())?.trim() || (await el.getAttribute("aria-label"))} ${Math.round(box.width)}x${Math.round(box.height)}`);
  }
  expect(small).toEqual([]);
});

test("the side column sits beside the main column only at 960 and up", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "resizes the window itself");
  const loan = region(page, "Salary advance");
  const score = region(page, "Credit score");
  for (const [width, beside] of [[959, false], [960, true], [1440, true]] as const) {
    await page.setViewportSize({ width, height: 900 });
    const a = (await loan.boundingBox())!;
    const b = (await score.boundingBox())!;
    expect(b.x >= a.x + a.width - 1, `at ${width}px`).toBe(beside);
    if (!beside) expect(b.y).toBeGreaterThan(a.y + a.height - 1);
  }
});

test("mobile shows one column in order: loan, payments, history, credit score", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile");
  const ys = await Promise.all(["Salary advance", "Payments", "Loan history", "Credit score"].map(async (n) => (await region(page, n).boundingBox())!.y));
  expect(ys).toEqual([...ys].sort((a, b) => a - b));
});
