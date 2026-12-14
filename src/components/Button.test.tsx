import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "vitest-axe";
import { describe, expect, it, vi } from "vitest";
import { cssRule } from "@/test/css";
import { Button } from "./Button";

const css = "styles/components.css";

describe("Button variants", () => {
  it("primary is dark green", () => {
    render(<Button variant="primary">Make a payment</Button>);
    expect(screen.getByRole("button", { name: "Make a payment" })).toHaveClass("btn--primary");
    expect(cssRule(css, ".btn--primary")).toContain("var(--color-primary)");
  });
  it("secondary is outlined", () => {
    render(<Button variant="secondary">View loan details</Button>);
    expect(screen.getByRole("button")).toHaveClass("btn--secondary");
    expect(cssRule(css, ".btn--secondary")).toContain("var(--color-surface)");
  });
  it("cta-on-dark is lime on dark green", () => {
    render(<Button variant="cta-on-dark">Check what you can borrow</Button>);
    expect(screen.getByRole("button")).toHaveClass("btn--cta-on-dark");
    const rule = cssRule(css, ".btn--cta-on-dark");
    expect(rule).toContain("var(--color-accent)");
    expect(rule).toContain("var(--color-primary)");
  });
  it("is at least 44px tall", () => {
    expect(cssRule(css, ".btn")).toContain("var(--target-min)");
  });
});

describe("Button loading", () => {
  it("sets aria-busy, disables itself and ignores clicks", async () => {
    const onClick = vi.fn();
    render(<Button loading onClick={onClick}>Accept offer</Button>);
    const b = screen.getByRole("button", { name: "Accept offer" });
    expect(b).toHaveAttribute("aria-busy", "true");
    expect(b).toBeDisabled();
    await userEvent.setup().click(b);
    expect(onClick).not.toHaveBeenCalled();
  });
  it("blocks a double click while an async handler is in flight", async () => {
    let finish!: () => void;
    const onClick = vi.fn(() => new Promise<void>((r) => (finish = r)));
    render(<Button onClick={onClick}>Pay</Button>);
    const user = userEvent.setup();
    await user.dblClick(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button")).toHaveAttribute("aria-busy", "true");
    finish();
    await screen.findByRole("button", { name: "Pay" });
    await vi.waitFor(() => expect(screen.getByRole("button")).not.toHaveAttribute("aria-busy", "true"));
  });
  it("calls onClick normally otherwise", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Go</Button>);
    await userEvent.setup().click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe("Button as a link", () => {
  it("renders a link when given href", () => {
    render(<Button href="/loans">View loans</Button>);
    expect(screen.getByRole("link", { name: "View loans" })).toHaveAttribute("href", "/loans");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("Button accessibility", () => {
  it("has no axe violations", async () => {
    const { container } = render(
      <div>
        <Button>One</Button>
        <Button variant="secondary" href="/x">Two</Button>
        <Button loading>Three</Button>
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
