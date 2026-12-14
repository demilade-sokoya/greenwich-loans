import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { axe } from "vitest-axe";
import { renderAuth } from "@/test/render";
import FindAccountNumberPage from "./page";

describe("find your account number", () => {
  it("lists where to find it, with the dial code from config, and links back", async () => {
    const { container } = renderAuth(<FindAccountNumberPage />, { path: "/login/account-number" });
    expect(screen.getByRole("heading", { level: 1, name: "Find your account number" })).toBeInTheDocument();
    for (const t of ["In the Greenwich app", "On a statement or alert", "At any branch"]) expect(screen.getByText(t)).toBeInTheDocument();
    expect(screen.getByText(/^Dial /)).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Back to log in" }).every((a) => a.getAttribute("href") === "/login")).toBe(true);
    expect(screen.getByRole("link", { name: "Find a branch" })).toHaveAttribute("href", "/branches");
    expect(await axe(container)).toHaveNoViolations();
  });
});
