import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { axe } from "vitest-axe";
import { describe, expect, it, vi } from "vitest";
import { OtpInput } from "./OtpInput";

function Harness({ length = 6, onComplete = () => {}, disabled = false }: { length?: number; onComplete?: (c: string) => void; disabled?: boolean }) {
  const [digits, setDigits] = useState<string[]>(Array(length).fill(""));
  return <OtpInput legend="One-time code" length={length} digits={digits} onChange={setDigits} onComplete={onComplete} disabled={disabled} />;
}
const boxes = () => screen.getAllByRole("textbox") as HTMLInputElement[];
const values = () => boxes().map((b) => b.value).join("");

describe("OtpInput", () => {
  it("renders `length` labelled boxes in a group, with numeric input and one-time-code autocomplete", () => {
    render(<Harness length={6} />);
    expect(screen.getByRole("group", { name: "One-time code" })).toBeInTheDocument();
    expect(boxes()).toHaveLength(6);
    boxes().forEach((b, i) => {
      expect(b).toHaveAccessibleName(`Digit ${i + 1} of 6`);
      expect(b).toHaveAttribute("inputmode", "numeric");
      expect(b).toHaveAttribute("autocomplete", "one-time-code");
    });
  });

  it("takes its length from the prop, not a constant", () => {
    render(<Harness length={4} />);
    expect(boxes()).toHaveLength(4);
    expect(boxes()[3]).toHaveAccessibleName("Digit 4 of 4");
  });

  it("advances as you type, ignores non-digits, and calls onComplete once with the full code", async () => {
    const done = vi.fn();
    const user = userEvent.setup();
    render(<Harness onComplete={done} />);
    await user.click(boxes()[0]);
    await user.keyboard("1a2");
    expect(values()).toBe("12");
    expect(boxes()[2]).toHaveFocus();
    await user.keyboard("3456");
    expect(values()).toBe("123456");
    expect(done).toHaveBeenCalledTimes(1);
    expect(done).toHaveBeenCalledWith("123456");
  });

  it("Backspace on an empty box goes back and clears the previous digit", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(boxes()[0]);
    await user.keyboard("12");
    expect(boxes()[2]).toHaveFocus();
    await user.keyboard("{Backspace}");
    expect(boxes()[1]).toHaveFocus();
    expect(values()).toBe("1");
  });

  it("Backspace on a filled box clears it and stays", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(boxes()[0]);
    await user.keyboard("1");
    await user.click(boxes()[0]);
    await user.keyboard("{Backspace}");
    expect(values()).toBe("");
    expect(boxes()[0]).toHaveFocus();
  });

  it("arrow keys move between boxes", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(boxes()[2]);
    await user.keyboard("{ArrowLeft}");
    expect(boxes()[1]).toHaveFocus();
    await user.keyboard("{ArrowRight}{ArrowRight}");
    expect(boxes()[3]).toHaveFocus();
  });

  it("pasting a whole code fills every box and completes", async () => {
    const done = vi.fn();
    const user = userEvent.setup();
    render(<Harness onComplete={done} />);
    await user.click(boxes()[0]);
    await user.paste("123456");
    expect(values()).toBe("123456");
    expect(done).toHaveBeenCalledWith("123456");
  });

  it("pasting with spaces or dashes keeps the digits", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(boxes()[0]);
    await user.paste("12 34-56");
    expect(values()).toBe("123456");
  });

  it("an autofill that drops the whole code into one box spreads across the boxes", () => {
    const done = vi.fn();
    render(<Harness onComplete={done} />);
    fireEvent.change(boxes()[0], { target: { value: "654321" } });
    expect(values()).toBe("654321");
    expect(done).toHaveBeenCalledWith("654321");
  });

  it("disables every box when disabled", () => {
    render(<Harness disabled />);
    boxes().forEach((b) => expect(b).toBeDisabled());
  });

  it("has no axe violations", async () => {
    const { container } = render(<Harness />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
