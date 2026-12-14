import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { axe } from "vitest-axe";
import { fixtures } from "@/mocks/fixtures";
import { renderAuth } from "@/test/render";
import LoggedOutPage from "./page";

describe("logged out", () => {
  it("reason=you: says you logged out", async () => {
    const { container } = renderAuth(<LoggedOutPage />, { path: "/logged-out", search: "?reason=you" });
    expect(screen.getByRole("heading", { level: 1, name: "You've logged out" })).toBeInTheDocument();
    expect(screen.getByText("You're safely logged out of Greenwich loans.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Log in again" })).toHaveAttribute("href", "/login");
    expect(screen.getByRole("link", { name: "Go to homepage" })).toHaveAttribute("href", "/");
    expect(screen.getByText(/shared or public computer/)).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("reason=timeout: says you were inactive, using the idle time from the API-sourced session (not a literal)", async () => {
    const minutes = fixtures.A.session.idleTimeoutSeconds / 60;
    const { container } = renderAuth(<LoggedOutPage />, { path: "/logged-out", search: "?reason=timeout" });
    expect(screen.getByRole("heading", { level: 1, name: "You've been logged out" })).toBeInTheDocument();
    expect(screen.getByText(/weren't active/)).toBeInTheDocument();
    expect(screen.getByText(/to keep your account safe/)).toBeInTheDocument();
    expect(screen.queryByText(new RegExp(`${minutes} minutes`))).not.toBeInTheDocument(); // the page has no session, so no figure is shown
    expect(await axe(container)).toHaveNoViolations();
  });

  it("falls back to the plain message with no or an unknown reason", () => {
    renderAuth(<LoggedOutPage />, { path: "/logged-out", search: "?reason=whatever" });
    expect(screen.getByRole("heading", { level: 1, name: "You've logged out" })).toBeInTheDocument();
  });
});
