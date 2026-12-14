import { describe, expect, it } from "vitest";
import { explain } from "./explain";

describe("explain", () => {
  it("builds a sentence from API parts", () => {
    expect(
      explain([
        { label: "Advance", amount: 30000000 },
        { label: "Fee (2%)", amount: 600000 },
      ]),
    ).toBe("₦300,000 advance + ₦6,000 fee (2%)");
  });
  it("passes a plain explanation through unchanged", () => {
    expect(explain("Paid from your salary on payday.")).toBe("Paid from your salary on payday.");
  });
  it("throws on empty parts or an empty string", () => {
    expect(() => explain([])).toThrow();
    expect(() => explain("")).toThrow();
  });
});

describe("moneyProps", () => {
  it("prefers parts and falls back to the explanation string", async () => {
    const { moneyProps } = await import("./explain");
    const parts = [{ label: "Advance", amount: 100 }] as [{ label: string; amount: number }];
    expect(moneyProps({ amount: 100, parts })).toEqual({ kobo: 100, explanation: parts });
    expect(moneyProps({ amount: 100, explanation: "Because." })).toEqual({ kobo: 100, explanation: "Because." });
  });
});
