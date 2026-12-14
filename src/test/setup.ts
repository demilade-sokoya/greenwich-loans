import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, beforeEach, expect, vi } from "vitest";
import * as axeMatchers from "vitest-axe/matchers";
import { resetRequests, server } from "./server";
import { nav } from "./router";
import { endSession } from "@/session/store";
import { clearFlow } from "@/session/loginFlow";

const router = { push: nav.push, replace: nav.replace, back: vi.fn(), forward: vi.fn(), refresh: vi.fn(), prefetch: vi.fn() }; // stable, like the real router

vi.mock("next/navigation", async (orig) => ({
  ...(await orig<typeof import("next/navigation")>()),
  usePathname: () => nav.pathname,
  useSearchParams: () => new URLSearchParams(nav.search),
  useRouter: () => router,
}));

expect.extend(axeMatchers);

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
beforeEach(() => {
  resetRequests();
  nav.pathname = "/home";
  nav.search = "";
  sessionStorage.clear();
  endSession();
  clearFlow();
  nav.push.mockClear();
  nav.replace.mockClear();
});
afterEach(() => {
  cleanup();
  server.resetHandlers();
});
afterAll(() => server.close());
