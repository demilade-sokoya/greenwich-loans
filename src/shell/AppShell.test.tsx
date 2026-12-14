import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "vitest-axe";
import { describe, expect, it } from "vitest";
import { matchRoute } from "@/app/routeManifest";
import { renderShell } from "@/test/render";

const NAVS = ["Main", "Mobile"];
const current = (nav: string) =>
  within(screen.getByRole("navigation", { name: nav }))
    .getAllByRole("link")
    .filter((a) => a.getAttribute("aria-current") === "page")
    .map((a) => a.textContent);

describe("nav active state", () => {
  it.each([
    ["/home", "Home"],
    ["/loans", "Loans"],
    ["/loans/abc123", "Loans"],
    ["/loans/history", "Loans"],
  ])("%s marks only %s as the current page", (path, label) => {
    renderShell(<p>x</p>, { path });
    for (const nav of NAVS) expect(current(nav)).toEqual([label]);
  });

  it("marks Profile in the mobile nav on /profile, and nothing in the desktop nav", () => {
    renderShell(<p>x</p>, { path: "/profile" });
    expect(current("Mobile")).toEqual(["Profile"]);
    expect(current("Main")).toEqual([]);
  });

  it("marks nothing on /notifications", () => {
    renderShell(<p>x</p>, { path: "/notifications" });
    for (const nav of NAVS) expect(current(nav)).toEqual([]);
  });
});

describe("mobile bottom nav", () => {
  it("has Home, Loans and Profile and no Repayments", () => {
    renderShell();
    const links = within(screen.getByRole("navigation", { name: "Mobile" })).getAllByRole("link");
    expect(links.map((a) => a.textContent)).toEqual(["Home", "Loans", "Profile"]);
    expect(links.map((a) => a.getAttribute("href"))).toEqual(["/home", "/loans", "/profile"]);
  });
});

describe("skip link", () => {
  it("is the first focusable element and moves focus to <main>", async () => {
    const user = userEvent.setup();
    renderShell();
    await user.tab();
    const skip = screen.getByRole("link", { name: "Skip to main content" });
    expect(skip).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("main")).toHaveFocus();
  });
});

describe("links", () => {
  it("every nav and menu link points to a route in the manifest", async () => {
    const user = userEvent.setup();
    renderShell();
    await user.click(await screen.findByRole("button", { name: /account menu/i }));
    const hrefs = [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")!).filter((h) => !h.startsWith("#"));
    expect(hrefs.length).toBeGreaterThanOrEqual(9);
    for (const h of hrefs) expect(matchRoute(h.split("?")[0]), h).toBeDefined();
  });
});

describe("shell accessibility", () => {
  it("has one main landmark, named navigations and no axe violations", async () => {
    const { container } = renderShell();
    expect(screen.getAllByRole("main")).toHaveLength(1);
    expect(screen.getAllByRole("navigation").map((n) => n.getAttribute("aria-label"))).toEqual(["Main", "Mobile"]);
    expect(await axe(container)).toHaveNoViolations();
  });
});
