import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { logIn } from "./helpers";

const mobileNav = (page: import("@playwright/test").Page) => page.getByRole("navigation", { name: "Mobile" });
const topNav = (page: import("@playwright/test").Page) => page.getByRole("navigation", { name: "Main" });

test.beforeEach(async ({ page }) => {
  await logIn(page, "A");
  await expect(page).toHaveURL(/\/home$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/^Good (morning|afternoon|evening), Tolu$/);
});

test("passes axe on /home", async ({ page }) => {
  await expect(page.getByRole("button", { name: /account menu/i }).or(mobileNav(page))).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);
});

test("mobile: bottom nav, no top nav or avatar; desktop: the reverse", async ({ page }, info) => {
  const avatar = page.getByRole("button", { name: /account menu/i });
  if (info.project.name === "mobile") {
    await expect(mobileNav(page)).toBeVisible();
    await expect(topNav(page)).toBeHidden();
    await expect(avatar).toBeHidden();
    for (const link of await mobileNav(page).getByRole("link").all()) {
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
  } else {
    await expect(topNav(page)).toBeVisible();
    await expect(avatar).toBeVisible();
    await expect(mobileNav(page)).toBeHidden();
  }
});

test("page content is not hidden behind the bottom nav", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile");
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const last = await page.evaluate(() => {
    const main = document.querySelector("main")!;
    const el = main.lastElementChild ?? main;
    return el.getBoundingClientRect().bottom;
  });
  const navTop = (await mobileNav(page).boundingBox())!.y;
  expect(last).toBeLessThanOrEqual(navTop);
});

test("avatar menu opens on desktop", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop");
  await page.getByRole("button", { name: /account menu/i }).click();
  await expect(page.getByRole("menuitem")).toHaveText(["Profile", "Settings", "Help", "Log out"]);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);
});
