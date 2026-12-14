import { render, screen } from "@testing-library/react";
import { axe } from "vitest-axe";
import { describe, expect, it } from "vitest";
import { cssRule } from "@/test/css";
import { Card } from "./Card";
import { Chip } from "./Chip";
import { Notice } from "./Notice";

const css = "styles/components.css";

describe("Card", () => {
  it("renders a titled section with its content", () => {
    render(<Card title="Salary advance"><p>Body</p></Card>);
    expect(screen.getByRole("heading", { name: "Salary advance" })).toBeInTheDocument();
    expect(screen.getByText("Body")).toBeInTheDocument();
    expect(cssRule(css, ".card")).toContain("var(--radius-card)");
  });
  it("renders an action beside the title", () => {
    render(<Card title="Salary advance" action={<Chip status="active">Active</Chip>}>x</Card>);
    expect(screen.getByText("Active")).toBeInTheDocument();
  });
});

describe("Chip", () => {
  it.each(["active", "error", "neutral", "pending"] as const)("has a %s variant", (status) => {
    render(<Chip status={status}>Label</Chip>);
    expect(screen.getByText("Label")).toHaveClass(`chip--${status}`);
  });
  it("active is lime fill with dark green text", () => {
    const rule = cssRule(css, ".chip--active");
    expect(rule).toContain("background: var(--chip-active-bg)");
    expect(rule).toContain("color: var(--chip-active-text)");
  });
  it("error is red from the token", () => {
    expect(cssRule(css, ".chip--error")).toContain("var(--chip-error-bg)");
  });
});

describe("Notice", () => {
  it("info uses role=status", () => {
    render(<Notice tone="info">Saved</Notice>);
    expect(screen.getByRole("status")).toHaveTextContent("Saved");
  });
  it("error uses role=alert and the error token", () => {
    render(<Notice tone="error">That code is wrong</Notice>);
    expect(screen.getByRole("alert")).toHaveTextContent("That code is wrong");
    const rule = cssRule(css, ".notice--error");
    expect(rule).toContain("color: var(--color-error)");
    expect(rule).toContain("var(--color-error-tint)");
  });
  it("has no axe violations", async () => {
    const { container } = render(
      <main>
        <Card title="Title"><Chip status="neutral">Repaid</Chip></Card>
        <Notice tone="info">Info</Notice>
        <Notice tone="error">Error</Notice>
      </main>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe(".hit44", () => {
  it("gives a 44px box from the token without changing the visual size", () => {
    const rule = cssRule(css, ".hit44");
    expect(rule).toContain("width: var(--target-min)");
    expect(rule).toContain("height: var(--target-min)");
    expect(rule).toContain("margin: calc(");
  });
});
