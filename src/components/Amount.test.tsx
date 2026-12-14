import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "vitest-axe";
import { describe, expect, it } from "vitest";
import { cssRule } from "@/test/css";
import { Amount } from "./Amount";

describe("Amount", () => {
  it("renders the formatted figure with a tooltip trigger named for it", () => {
    render(<Amount kobo={30600000} explanation="Your advance plus the fee." />);
    expect(screen.getByText("₦306,000")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Why is this ₦306,000?" })).toBeInTheDocument();
  });

  it("explains itself from plain text", async () => {
    render(<Amount kobo={30600000} explanation="Your advance plus the fee." />);
    await userEvent.setup().hover(screen.getByRole("button"));
    expect(screen.getByRole("tooltip")).toHaveTextContent("Your advance plus the fee.");
  });

  it("explains itself from API parts", async () => {
    render(
      <Amount
        kobo={30600000}
        explanation={[
          { label: "Advance", amount: 30000000 },
          { label: "Fee (2%)", amount: 600000 },
        ]}
      />,
    );
    await userEvent.setup().hover(screen.getByRole("button"));
    expect(screen.getByRole("tooltip")).toHaveTextContent("₦300,000 advance + ₦6,000 fee (2%)");
  });

  it("uses tabular numerals", () => {
    render(<Amount kobo={100} explanation="x" />);
    expect(cssRule("styles/components.css", ".amount")).toContain("tabular-nums");
    expect(screen.getByText("₦1").closest(".amount")).not.toBeNull();
  });

  it("throws when rendered without an explanation", () => {
    const quiet = () => {};
    const spy = console.error;
    console.error = quiet; // React logs the error it rethrows
    try {
      // @ts-expect-error explanation is required
      expect(() => render(<Amount kobo={100} />)).toThrow(/explanation/i);
      expect(() => render(<Amount kobo={100} explanation="" />)).toThrow(/explanation/i);
      expect(() => render(<Amount kobo={100} explanation={[]} />)).toThrow();
    } finally {
      console.error = spy;
    }
  });

  it("has no axe violations", async () => {
    const { container } = render(<p>Left to repay <Amount kobo={30600000} explanation="x" /></p>);
    expect(await axe(container)).toHaveNoViolations();
  });
});
