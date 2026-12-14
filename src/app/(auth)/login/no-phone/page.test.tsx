import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { axe } from "vitest-axe";
import { setNoPhone } from "@/session/loginFlow";
import { renderAuth } from "@/test/render";
import NoPhonePage from "./page";

describe("no phone on file", () => {
  it("explains, shows the masked account from the flow, and offers a branch and another account number", async () => {
    setNoPhone("•••••• 6789");
    const { container } = renderAuth(<NoPhonePage />, { path: "/login/no-phone" });
    expect(screen.getByRole("heading", { level: 1, name: "We can't text you a code" })).toBeInTheDocument();
    expect(screen.getByText("•••••• 6789")).toBeInTheDocument();
    expect(screen.getByText("Step 1 of 2")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Find a branch" })).toHaveAttribute("href", "/branches");
    expect(screen.getByRole("link", { name: "Try another account number" })).toHaveAttribute("href", "/login");
    expect(screen.getByRole("link", { name: "Contact us" })).toHaveAttribute("href", "/help");
    expect(await axe(container)).toHaveNoViolations();
  });
});
