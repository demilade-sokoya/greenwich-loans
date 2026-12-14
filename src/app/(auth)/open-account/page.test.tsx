import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { axe } from "vitest-axe";
import { config } from "@/config";
import { renderAuth } from "@/test/render";
import OpenAccountPage from "./page";

describe("open an account hand-off", () => {
  it("explains the hand-off and continues to the bank's URL from config", async () => {
    const { container } = renderAuth(<OpenAccountPage />, { path: "/open-account" });
    expect(screen.getByRole("heading", { level: 1, name: "Open a Greenwich account first" })).toBeInTheDocument();
    const go = screen.getByRole("link", { name: "Continue to account opening" });
    expect(config.openAccountUrl).toMatch(/^https?:\/\//);
    expect(go).toHaveAttribute("href", config.openAccountUrl);
    expect(screen.getByRole("link", { name: "Back to homepage" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Back" })).toHaveAttribute("href", "/login");
    expect(await axe(container)).toHaveNoViolations();
  });
});
