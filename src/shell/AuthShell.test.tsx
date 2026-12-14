import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { axe } from "vitest-axe";
import { content } from "@/content";
import { cssRule } from "@/test/css";
import { renderAuth } from "@/test/render";

describe("AuthShell", () => {
  it("has a logo link home, a Homepage link, a main landmark, a footer and a skip link inside the header", async () => {
    const { container } = renderAuth(<h1>Hi</h1>, { path: "/login" });
    const header = screen.getByRole("banner");
    expect(within(header).getByRole("link", { name: content.shell.logoToHomepage })).toHaveAttribute("href", "/");
    expect(within(header).getByRole("link", { name: /Back to homepage|Homepage/ })).toHaveAttribute("href", "/");
    expect(within(header).getByRole("link", { name: "Skip to main content" })).toBeInTheDocument();
    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toHaveTextContent(/Secured by Greenwich Bank/);
    expect(await axe(container)).toHaveNoViolations();
  });

  it("shows the desktop side panel on login steps: rows with Done / Now, and the checklist", () => {
    renderAuth(<h1>Hi</h1>, { path: "/login" });
    const panel = screen.getByRole("complementary");
    expect(within(panel).getByRole("heading", { name: "Log in in about a minute" })).toBeInTheDocument();
    const rows = within(panel).getAllByRole("listitem");
    expect(rows[0]).toHaveTextContent("Confirm your account number");
    expect(rows[0]).toHaveTextContent("Now");
    expect(within(panel).getByText("Once you're in, you can")).toBeInTheDocument();
    expect(within(panel).getByText(/See what you owe/)).toBeInTheDocument();
  });

  it("marks the first row Done on the code step", () => {
    renderAuth(<h1>Hi</h1>, { path: "/login/code" });
    const rows = within(screen.getByRole("complementary")).getAllByRole("listitem");
    expect(rows[0]).toHaveTextContent("Done");
    expect(rows[1]).toHaveTextContent("Now");
  });

  it("has no side panel on other auth pages", () => {
    renderAuth(<h1>Hi</h1>, { path: "/logged-out" });
    expect(screen.queryByRole("complementary")).not.toBeInTheDocument();
  });

  it("hides the panel on mobile and shows it from 960px, using the ring as supplied", () => {
    expect(cssRule("styles/auth.css", ".auth__panel")).toContain("display: none");
    expect(cssRule("styles/auth.css", ".auth__panel", 960)).toContain("display: block");
    renderAuth(<h1>Hi</h1>, { path: "/login" });
    expect(document.querySelector('img[src="/ring-outline.svg"]')).not.toBeNull();
  });
});
