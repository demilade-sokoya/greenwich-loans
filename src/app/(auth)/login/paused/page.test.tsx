import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { formatDateTime } from "@/lib/format";
import { setPaused } from "@/session/loginFlow";
import { renderAuth } from "@/test/render";
import PausedPage from "./page";

describe("logging in is paused", () => {
  it("shows the until time from the API in Lagos time, and the pause length it was given", async () => {
    const until = "2026-12-24T10:20:00Z";
    setPaused({ until, pauseMinutes: 30 });
    const { container } = renderAuth(<PausedPage />, { path: "/login/paused" });
    expect(screen.getByRole("heading", { level: 1, name: "Logging in is paused" })).toBeInTheDocument();
    expect(screen.getByText(/paused logging in for 30 minutes/)).toBeInTheDocument();
    expect(screen.getByText(/Try again after/)).toHaveTextContent(formatDateTime(until));
    expect(screen.getByText(/11:20 AM/)).toBeInTheDocument(); // 10:20Z is 11:20 in Lagos (UTC+1)
    expect(screen.getByRole("link", { name: "Back to homepage" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Get help" })).toHaveAttribute("href", "/help");
    expect(await axe(container)).toHaveNoViolations();
  });

  it("copes without a stored pause (reload): still explains, no invented time", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    renderAuth(<PausedPage />, { path: "/login/paused" });
    expect(screen.getByRole("heading", { level: 1, name: "Logging in is paused" })).toBeInTheDocument();
    expect(screen.queryByText(/Try again after/)).not.toBeInTheDocument();
  });
});
