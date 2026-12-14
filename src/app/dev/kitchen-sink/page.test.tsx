import { afterEach, describe, expect, it, vi } from "vitest";
import KitchenSink from "./page";

afterEach(() => vi.unstubAllEnvs());

describe("/dev/kitchen-sink", () => {
  it("404s in production builds", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(() => KitchenSink()).toThrowError(expect.objectContaining({ digest: expect.stringContaining("404") }));
  });
  it("renders in development", () => {
    vi.stubEnv("NODE_ENV", "development");
    expect(() => KitchenSink()).not.toThrow();
  });
});
