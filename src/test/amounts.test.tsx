import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Amount } from "@/components/Amount";
import { expectEveryAmountExplained } from "./amounts";

describe("expectEveryAmountExplained", () => {
  it("fails on a bare ₦ figure", () => {
    const { container } = render(<p>You owe ₦500</p>);
    expect(() => expectEveryAmountExplained(container)).toThrow(/₦500/);
  });
  it("fails on a ₦ figure beside an Amount", () => {
    const { container } = render(<p><Amount kobo={100} explanation="x" /> and ₦500</p>);
    expect(() => expectEveryAmountExplained(container)).toThrow();
  });
  it("passes for an Amount", () => {
    const { container } = render(<p>You owe <Amount kobo={50000} explanation="Your advance." /></p>);
    expect(() => expectEveryAmountExplained(container)).not.toThrow();
  });
  it("passes when there is no ₦ at all", () => {
    const { container } = render(<p>Nothing owed</p>);
    expect(() => expectEveryAmountExplained(container)).not.toThrow();
  });
});
