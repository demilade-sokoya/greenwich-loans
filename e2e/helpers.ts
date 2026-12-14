import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

export const expectNoAxeViolations = async (page: Page) => expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

/** Logs in through the real screens against a mock scenario. Test values only: the mock accepts this account and code. */
export async function logIn(page: Page, scenarioId = "A", next?: string) {
  await page.goto(`/login?scenario=${scenarioId}${next ? `&next=${encodeURIComponent(next)}` : ""}`);
  await page.getByLabel("Account number").fill("0123456789");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("Digit 1 of 6").click();
  await page.keyboard.type("123456");
  // The first visit to a page compiles it in dev, so allow longer.
  await expect(page).toHaveURL(new RegExp(`${next ?? "/home"}$`), { timeout: 30_000 });
}
