import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "vitest-axe";
import { describe, expect, it } from "vitest";
import { cssRule } from "@/test/css";
import { Tooltip } from "./Tooltip";

const setup = () =>
  render(
    <div>
      <Tooltip label="Why is this ₦306,000?" content="₦300,000 advance + ₦6,000 fee (2%)" />
      <button>Elsewhere</button>
    </div>,
  );
const trigger = () => screen.getByRole("button", { name: "Why is this ₦306,000?" });

describe("Tooltip", () => {
  it("has a button trigger with an accessible name and is closed at first", () => {
    setup();
    expect(trigger()).toBeInTheDocument();
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("opens on hover and closes on unhover", async () => {
    const user = userEvent.setup();
    setup();
    await user.hover(trigger());
    expect(screen.getByRole("tooltip")).toHaveTextContent("₦300,000 advance + ₦6,000 fee (2%)");
    await user.unhover(trigger());
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("opens on keyboard focus and closes on blur", async () => {
    const user = userEvent.setup();
    setup();
    await user.tab();
    expect(trigger()).toHaveFocus();
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
    await user.tab();
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("opens on tap and stays open after the pointer leaves", async () => {
    const user = userEvent.setup();
    setup();
    await user.click(trigger());
    await user.unhover(trigger());
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
  });

  it("a second tap closes it", async () => {
    const user = userEvent.setup();
    setup();
    await user.click(trigger());
    await user.click(trigger());
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("closes on Escape", async () => {
    const user = userEvent.setup();
    setup();
    await user.tab();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("closes on tapping outside", async () => {
    const user = userEvent.setup();
    setup();
    await user.click(trigger());
    await user.click(document.body);
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("links the content to the trigger with aria-describedby", async () => {
    const user = userEvent.setup();
    setup();
    await user.hover(trigger());
    expect(trigger()).toHaveAttribute("aria-describedby", screen.getByRole("tooltip").id);
  });

  it("has an invisible 44px hit area and a quiet icon", () => {
    setup();
    expect(trigger()).toHaveClass("hit44");
    const icon = cssRule("styles/components.css", ".tip__icon");
    expect(icon).toContain("var(--color-control-border)");
    expect(cssRule("styles/components.css", ".tip__trigger:hover .tip__icon")).toContain("var(--color-primary)");
    expect(cssRule("styles/components.css", ".tip__trigger:focus-visible .tip__icon")).toContain("var(--color-primary)");
  });

  it("has no axe violations, closed or open", async () => {
    const user = userEvent.setup();
    const { container } = setup();
    expect(await axe(container)).toHaveNoViolations();
    await user.hover(trigger());
    expect(await axe(container)).toHaveNoViolations();
  });
});
