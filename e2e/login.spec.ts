import { expect, test } from "@playwright/test";
import { expectNoAxeViolations, logIn } from "./helpers";

const account = (p: import("@playwright/test").Page) => p.getByLabel("Account number");
const cont = (p: import("@playwright/test").Page) => p.getByRole("button", { name: "Continue" });

test("A: account number, then code, then /home", async ({ page }, info) => {
  await page.goto("/login?scenario=A");
  await expect(page.getByRole("heading", { level: 1, name: "Log in to Greenwich" })).toBeVisible();
  await expect(cont(page)).toBeDisabled();
  await expectNoAxeViolations(page);

  const panel = page.getByRole("complementary");
  if (info.project.name === "desktop") await expect(panel).toBeVisible();
  else await expect(panel).toBeHidden();

  await account(page).fill("0123456789");
  await cont(page).click();
  await expect(page).toHaveURL(/\/login\/code/);
  await expect(page.getByText("Step 2 of 2")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Check your phone" })).toBeVisible();
  await expectNoAxeViolations(page);

  await page.getByLabel("Digit 1 of 6").click();
  await page.keyboard.type("123456");
  await expect(page).toHaveURL(/\/home$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/^Good (morning|afternoon|evening), Tolu$/);
});

test("A: a signed-out visit to a signed-in page returns there after login", async ({ page }) => {
  await page.goto("/profile?scenario=A");
  await expect(page).toHaveURL(/\/login\?next=%2Fprofile/);
  await logIn(page, "A", "/profile");
  await expect(page).toHaveURL(/\/profile$/);
});

test("E: unknown account shows an inline error, then a correct number works", async ({ page }) => {
  await page.goto("/login?scenario=E");
  await account(page).fill("0000000000");
  await cont(page).click();
  await expect(page.locator("main").getByRole("alert")).toContainText("We can't find a Greenwich account");
  await expect(account(page)).toBeFocused();
  await expectNoAxeViolations(page);
  await account(page).fill("0123456789");
  await cont(page).click();
  await expect(page).toHaveURL(/\/login\/code/);
});

test("E: no phone on file", async ({ page }) => {
  await page.goto("/login?scenario=E");
  await account(page).fill("0111111111");
  await cont(page).click();
  await expect(page).toHaveURL(/\/login\/no-phone/);
  await expect(page.getByRole("heading", { level: 1, name: "We can't text you a code" })).toBeVisible();
  await expectNoAxeViolations(page);
});

test("E: wrong code shows tries left, then too many tries pauses login", async ({ page }) => {
  await page.goto("/login?scenario=E");
  await account(page).fill("0123456789");
  await cont(page).click();
  await page.getByLabel("Digit 1 of 6").click();
  await page.keyboard.type("000000");
  await expect(page.locator("main").getByRole("alert")).toContainText("2 tries left");
  await expect(page.getByLabel("Digit 1 of 6")).toBeFocused();
  await expectNoAxeViolations(page);
  await page.keyboard.type("000001");
  await expect(page.locator("main").getByRole("alert")).toContainText("1 try left");
  await page.keyboard.type("000002");
  await expect(page).toHaveURL(/\/login\/paused/);
  await expect(page.getByText(/Try again after/)).toBeVisible();
  await expectNoAxeViolations(page);
});

test("E: expired code offers a new one", async ({ page }) => {
  await page.goto("/login?scenario=E");
  await account(page).fill("0123456789");
  await cont(page).click();
  await page.getByLabel("Digit 1 of 6").click();
  await page.keyboard.type("999999");
  await expect(page.getByText("This code has expired")).toBeVisible();
  await expectNoAxeViolations(page);
  await page.getByRole("button", { name: "Send a new code" }).click();
  await expect(page.getByText("This code has expired")).toBeHidden();
});

test("F: new to bank goes to the hand-off", async ({ page }) => {
  await page.goto("/login?scenario=F");
  await page.getByRole("link", { name: /Open an account/ }).click();
  await expect(page).toHaveURL(/\/open-account/);
  await expect(page.getByRole("heading", { level: 1, name: "Open a Greenwich account first" })).toBeVisible();
  await expectNoAxeViolations(page);
});

test("find your account number and logged out pages pass axe", async ({ page }) => {
  await page.goto("/login/account-number");
  await expect(page.getByRole("heading", { level: 1, name: "Find your account number" })).toBeVisible();
  await expectNoAxeViolations(page);
  await page.goto("/logged-out?reason=timeout");
  await expect(page.getByRole("heading", { level: 1, name: "You've been logged out" })).toBeVisible();
  await expectNoAxeViolations(page);
});

test("log out from the app lands on /logged-out", async ({ page }, info) => {
  await logIn(page, "A");
  await expect(page).toHaveURL(/\/home$/);
  if (info.project.name === "desktop") {
    await page.getByRole("button", { name: /account menu/i }).click();
    await page.getByRole("menuitem", { name: "Log out" }).click();
  } else {
    await page.goto("/profile");
    await page.getByRole("button", { name: "Log out" }).click();
  }
  await expect(page).toHaveURL(/\/logged-out\?reason=you/);
});

test("interactive targets on the log-in pages are at least 44px", async ({ page }) => {
  await page.goto("/login?scenario=A");
  for (const el of await page.locator("main a, main button, main input").all()) {
    const box = await el.boundingBox();
    if (box) expect(box.height, await el.innerText().catch(() => "")).toBeGreaterThanOrEqual(44);
  }
});
