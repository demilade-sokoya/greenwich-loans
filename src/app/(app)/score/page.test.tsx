import { screen, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { axe } from "vitest-axe";
import { describe, expect, it } from "vitest";
import { creditScore } from "@/mocks/fixtures/base";
import { cssRule } from "@/test/css";
import { renderShell } from "@/test/render";
import ScorePage from "./page";

const show = (opts: Parameters<typeof renderShell>[1] = {}) => renderShell(<ScorePage />, { path: "/score", ...opts });

describe("D3 Understanding your score", () => {
  it("has the page heading and a back link to Home", async () => {
    show();
    expect(await screen.findByRole("heading", { level: 1, name: "Understanding your credit score" })).toBeInTheDocument();
    const back = screen.getAllByRole("link", { name: "Home" }).find((a) => a.closest(".read"));
    expect(back).toHaveAttribute("href", "/home");
  });

  it("lists the bands and ranges from the API, Excellent first", async () => {
    const custom = { ...creditScore, bands: [{ id: "poor", label: "Low", min: 300, max: 600 }, { id: "fair", label: "Fair", min: 601, max: 850 }] };
    show({ override: [http.get("/api/credit-score", () => HttpResponse.json(custom))] });
    const list = await screen.findByRole("list", { name: "Score bands" });
    const rows = within(list).getAllByRole("listitem");
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveTextContent("Fair");
    expect(rows[0]).toHaveTextContent("601–850");
    expect(rows[1]).toHaveTextContent("Low");
    expect(rows[1]).toHaveTextContent("300–600");
  });

  it("shows all five default bands and never shows the customer's own score", async () => {
    show();
    const list = await screen.findByRole("list", { name: "Score bands" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(5);
    expect(screen.queryByText("Your score")).not.toBeInTheDocument();
    expect(document.body.textContent).not.toContain(String(creditScore.score));
  });

  it("has the explainer sections from the prototype", async () => {
    show();
    await screen.findByRole("list", { name: "Score bands" });
    for (const h of ["Score bands", "What moves your score", "What doesn't affect it", "Where it comes from"]) {
      expect(screen.getByRole("heading", { level: 2, name: h })).toBeInTheDocument();
    }
    expect(screen.getByText(/Updated 1 Dec 2026/)).toBeInTheDocument();
  });

  it("caps text at 70ch", () => {
    expect(cssRule("styles/score.css", ".read")).toMatch(/max-width:\s*70ch/);
  });

  it("explains calmly if the bands can't load", async () => {
    show({ override: [http.get("/api/credit-score", () => HttpResponse.json({ code: "server_error" }, { status: 500 }))] });
    expect(await screen.findByText(/couldn't load the score bands/i)).toBeInTheDocument();
  });

  it("passes axe", async () => {
    const { container } = show();
    await screen.findByRole("list", { name: "Score bands" });
    expect(await axe(container)).toHaveNoViolations();
  });
});
