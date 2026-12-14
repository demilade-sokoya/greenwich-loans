import { screen, within } from "@testing-library/react";
import { axe } from "vitest-axe";
import { describe, expect, it } from "vitest";
import { renderShell } from "@/test/render";
import ProfilePage from "./page";

describe("Profile page (mobile list)", () => {
  it("shows the customer and lists Settings, Help and Log out", async () => {
    renderShell(<ProfilePage />, { path: "/profile" });
    const main = within(screen.getByRole("main"));
    expect(await main.findByRole("heading", { name: "Tolu Adeyemi" })).toBeInTheDocument();
    expect(main.getByText(/Account •••• 6789 · Phone •••• 4821/)).toBeInTheDocument();
    expect(main.getByRole("link", { name: /Settings/ })).toHaveAttribute("href", "/settings");
    expect(main.getByRole("link", { name: /Help/ })).toHaveAttribute("href", "/help");
    expect(main.getByRole("button", { name: "Log out" })).toBeInTheDocument();
  });

  it("has no axe violations", async () => {
    const { container } = renderShell(<ProfilePage />, { path: "/profile" });
    await screen.findByRole("heading", { name: "Tolu Adeyemi" });
    expect(await axe(container)).toHaveNoViolations();
  });
});
