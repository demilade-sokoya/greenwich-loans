import { vi } from "vitest";

/** Controls the mocked next/navigation: set nav.pathname, assert on nav.push. */
export const nav = { pathname: "/home", push: vi.fn(), replace: vi.fn() };
