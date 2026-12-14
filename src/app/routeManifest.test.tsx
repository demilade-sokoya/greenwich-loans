import fs from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import type { ComponentType } from "react";
import { describe, expect, it } from "vitest";
import { PublicShell } from "@/shell/PublicShell";
import { AppShell } from "@/shell/AppShell";
import { AuthShell } from "@/shell/AuthShell";
import { nav } from "@/test/router";
import { scenario } from "@/test/scenario";
import { startSession } from "@/session/store";
import { fixtures } from "@/mocks/fixtures";
import { matchRoute, routes, type RouteEntry } from "./routeManifest";

const screens = fs.readFileSync(path.resolve(__dirname, "../../docs/SCREENS.md"), "utf8");
const inventory = screens.split("## Screen inventory")[1].split("## Suggested build order")[0].split("### Global")[0];
const inventoryRows = [...inventory.matchAll(/^\| ([PDA]\d+) \|[^|]*\| ([^|]*) \|/gm)].map((m) => ({ id: m[1], route: m[2].trim() }));
const withRoute = inventoryRows.filter((r) => r.route.includes("`/")); // A0, A15 and D2 have no route of their own

const sample = (p: string) => p.replace(/\[[^\]]+\]/g, "abc123");

describe("matchRoute", () => {
  it("matches static, dynamic and nested paths, preferring static", () => {
    expect(matchRoute("/home")?.ids).toContain("D1");
    expect(matchRoute("/loans/history")?.ids).toContain("D6");
    expect(matchRoute("/loans/abc123")?.ids).toContain("D5");
    expect(matchRoute("/loans/abc123/pay")?.ids).toContain("D8");
    expect(matchRoute("/nope")).toBeUndefined();
  });
});

describe("route manifest", () => {
  it("lists every screen with a route in the SCREENS.md inventory", () => {
    expect(withRoute.length).toBeGreaterThanOrEqual(38);
    const listed = new Set(routes.flatMap((r) => r.ids));
    expect(withRoute.map((r) => r.id).filter((id) => !listed.has(id))).toEqual([]);
  });
  it("has unique paths, each with a name and a layout", () => {
    expect(new Set(routes.map((r) => r.path)).size).toBe(routes.length);
    for (const r of routes) {
      expect(r.name, r.path).toBeTruthy();
      expect(["app", "public", "auth"]).toContain(r.layout);
    }
  });
  it("never has a Repayments route", () => {
    expect(routes.filter((r) => /repayments/i.test(r.path + r.name))).toEqual([]);
  });
  it("marks the Profile page as built", () => {
    expect(matchRoute("/profile")?.built).toBe(true);
  });
});

const pages = import.meta.glob("/src/app/**/page.tsx") as Record<string, () => Promise<{ default: ComponentType }>>;
const pageFor = (r: RouteEntry) => {
  const file = `/src/app/(${r.layout})${r.path === "/" ? "" : r.path}/page.tsx`;
  return pages[file] ?? (r.layout === "app" ? pages["/src/app/(app)/[...slug]/page.tsx"] : undefined);
};

describe("every route in the manifest renders without errors", () => {
  it("has a page for every route (explicit file, or the signed-in catch-all)", () => {
    expect(routes.length).toBeGreaterThanOrEqual(38);
    expect(routes.filter((r) => !pageFor(r)).map((r) => r.path)).toEqual([]);
  });

  it.each(routes.map((r) => [r.path, r] as const))("%s", async (_p, route) => {
    scenario("A");
    startSession(fixtures.A.session);
    nav.pathname = sample(route.path);
    const Page = (await pageFor(route)!()).default;
    const Shell = { app: AppShell, public: PublicShell, auth: AuthShell }[route.layout];
    render(
      <Shell>
        <Page />
      </Shell>,
    );
    expect(screen.getByRole("main")).toBeInTheDocument();
    if (!route.built) {
      expect(screen.getByRole("heading", { level: 1, name: `${route.ids.join(", ")} ${route.name}: to be built` })).toBeInTheDocument();
    }
  });
});
