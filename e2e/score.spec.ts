import { expect, test } from "@playwright/test";
import { expectNoAxeViolations, logIn } from "./helpers";

test("Home (A): blurred by default, reveal shows the gauge and band, re-hides, axe clean in both states", async ({ page }) => {
  const asked: string[] = [];
  page.on("request", (r) => /credit-score/.test(r.url()) && asked.push(r.url()));
  await logIn(page, "A");
  const card = page.getByRole("region", { name: "Credit score", exact: true });
  const show = card.getByRole("button", { name: "Show my score" });
  await expect(show).toBeVisible();
  expect(asked).toEqual([]);
  const box = (await show.boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect(box.width).toBeGreaterThanOrEqual(44);
  await expectNoAxeViolations(page);

  await show.click();
  await expect(card.getByRole("img", { name: "Credit score 712 out of 850, Good" })).toBeVisible();
  await expect(card.locator(".score__band")).toHaveText("Good");
  await expect(card.getByText("Your score", { exact: true })).toBeVisible();
  await expect(card.locator(".score__number")).toHaveText("712", { timeout: 5000 }); // after the count-up
  await expectNoAxeViolations(page);
  expect(asked).toHaveLength(1);

  await expect(show).toBeVisible({ timeout: 15_000 }); // re-hides after 10 seconds
  await expect(card.getByRole("img")).toHaveCount(0);
  await expect(show).toBeFocused();
  await expectNoAxeViolations(page);
});

test("Understanding your score (/score) lists the bands and passes axe", async ({ page }) => {
  await logIn(page, "A", "/score");
  await expect(page.getByRole("heading", { level: 1, name: "Understanding your credit score" })).toBeVisible();
  await expect(page.getByRole("list", { name: "Score bands" }).getByRole("listitem")).toHaveCount(5);
  await expectNoAxeViolations(page);
});

test("the Home card links to /score and the back link returns Home", async ({ page }) => {
  await logIn(page, "A");
  await page.getByRole("region", { name: "Credit score", exact: true }).getByRole("link", { name: /Understanding your score/ }).click();
  await expect(page).toHaveURL(/\/score$/);
  await page.getByRole("link", { name: "Home", exact: true }).first().click();
  await expect(page).toHaveURL(/\/home$/);
});
