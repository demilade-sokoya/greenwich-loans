import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { delay, http, HttpResponse } from "msw";
import { axe } from "vitest-axe";
import { describe, expect, it } from "vitest";
import { getFlow } from "@/session/loginFlow";
import { nav } from "@/test/router";
import { cssRule } from "@/test/css";
import { requests } from "@/test/scenario";
import { renderAuth } from "@/test/render";
import LoginPage from "./page";

const input = () => screen.getByLabelText("Account number") as HTMLInputElement;
const cont = () => screen.getByRole("button", { name: "Continue" });
const otpCalls = () => requests().filter((r) => r === "POST /auth/otp");
const setup = (opts: Parameters<typeof renderAuth>[1] = {}) => renderAuth(<LoginPage />, { path: "/login", ...opts });

describe("account number field", () => {
  it("has the label above, the hint below, and numeric input", () => {
    setup();
    const field = input();
    expect(field).toHaveAttribute("inputmode", "numeric");
    expect(field).toHaveAttribute("autocomplete", "username");
    const label = screen.getByText("Account number", { selector: "label" });
    const hint = document.getElementById(field.getAttribute("aria-describedby")!.split(" ")[0])!;
    expect(label.compareDocumentPosition(field) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(field.compareDocumentPosition(hint) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(hint).toHaveTextContent(/statement|app/i);
  });

  it("keeps digits only and stops at 10, whether typed or pasted", async () => {
    const user = userEvent.setup();
    setup();
    await user.type(input(), "01a2 3-4567");
    expect(input().value).toBe("01234567");
    await user.clear(input());
    await user.click(input());
    await user.paste("0123 456 789 000");
    expect(input().value).toBe("0123456789");
  });

  it("shows a live counter, announced politely", async () => {
    const user = userEvent.setup();
    setup();
    expect(screen.getByText("0 of 10").closest("[aria-live]")).toHaveAttribute("aria-live", "polite");
    await user.type(input(), "0123456");
    expect(screen.getByText("7 of 10")).toBeInTheDocument();
  });

  it("disables Continue until exactly 10 digits", async () => {
    const user = userEvent.setup();
    setup();
    expect(cont()).toBeDisabled();
    await user.type(input(), "012345678");
    expect(cont()).toBeDisabled();
    await user.type(input(), "9");
    expect(cont()).toBeEnabled();
    await user.type(input(), "{Backspace}");
    expect(cont()).toBeDisabled();
  });

  it("shows Step 1 of 2", () => {
    setup();
    expect(screen.getByText("Step 1 of 2")).toBeInTheDocument();
  });
});

describe("continuing", () => {
  it("posts { accountNumber } once, shows the sending state, and goes to /login/code", async () => {
    const user = userEvent.setup();
    let body: unknown;
    setup({
      override: [
        http.post("/api/auth/otp", async ({ request }) => {
          body = await request.json();
          await delay(100);
          return HttpResponse.json({ challengeId: "c1", maskedPhone: "•••• 4821", expiresAt: "2026-12-14T10:05:00Z", resendAvailableAt: "2026-12-14T10:00:30Z", codeLength: 6, triesAllowed: 3 });
        }),
      ],
    });
    await user.type(input(), "0123456789");
    await user.dblClick(cont());
    const sending = await screen.findByRole("button", { name: "Sending your code…" });
    expect(sending).toBeDisabled();
    expect(sending).toHaveAttribute("aria-busy", "true");
    await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/login/code"));
    expect(body).toEqual({ accountNumber: "0123456789" });
    expect(otpCalls()).toHaveLength(1);
    expect(getFlow().challenge?.challengeId).toBe("c1");
    expect(getFlow().accountNumber).toBe("0123456789");
  });

  it("submits with Enter too", async () => {
    const user = userEvent.setup();
    setup();
    await user.type(input(), "0123456789{Enter}");
    await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/login/code"));
  });

  it("keeps ?next= through to the code step", async () => {
    const user = userEvent.setup();
    setup({ search: "?next=%2Floans" });
    await user.type(input(), "0123456789");
    await user.click(cont());
    await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/login/code?next=%2Floans"));
  });
});

describe("problems (scenario E)", () => {
  it("account_not_found: red 16px error linked to the input, focus stays, and a corrected number works", async () => {
    const user = userEvent.setup();
    setup({ scenario: "E" });
    await user.type(input(), "0000000000");
    await user.click(cont());
    const error = await screen.findByText(/We can't find a Greenwich account with that number/);
    expect(error).toHaveAttribute("role", "alert");
    expect(input()).toHaveAttribute("aria-invalid", "true");
    expect(input().getAttribute("aria-describedby")).toContain(error.id);
    expect(input()).toHaveFocus();
    const rule = cssRule("styles/auth.css", ".field__error");
    expect(rule).toContain("color: var(--color-error)");
    expect(rule).toContain("font-size: var(--text-body)");
    expect(nav.push).not.toHaveBeenCalled();

    await user.clear(input());
    expect(screen.queryByText(/We can't find/)).not.toBeInTheDocument();
    await user.type(input(), "0123456789");
    await user.click(cont());
    await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/login/code"));
  });

  it("no_phone_on_file goes to /login/no-phone and remembers the masked account", async () => {
    const user = userEvent.setup();
    setup({ scenario: "E" });
    await user.type(input(), "0111111111");
    await user.click(cont());
    await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/login/no-phone"));
    expect(getFlow().noPhoneAccount).toBeTruthy();
  });

  it("paused goes to /login/paused and remembers until", async () => {
    const user = userEvent.setup();
    setup({
      override: [http.post("/api/auth/otp", () => HttpResponse.json({ code: "paused", until: "2026-12-24T23:30:00Z", pauseMinutes: 30 }, { status: 423 }))],
    });
    await user.type(input(), "0123456789");
    await user.click(cont());
    await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/login/paused"));
    expect(getFlow().paused).toEqual({ until: "2026-12-24T23:30:00Z", pauseMinutes: 30 });
  });

  it("a server error shows a calm message and lets the customer try again", async () => {
    const user = userEvent.setup();
    setup({ override: [http.post("/api/auth/otp", () => HttpResponse.json({ code: "oops" }, { status: 500 }))] });
    await user.type(input(), "0123456789");
    await user.click(cont());
    expect(await screen.findByText(/Something went wrong/)).toBeInTheDocument();
    expect(cont()).toBeEnabled();
  });
});

describe("links", () => {
  it("point to find-account-number and open-an-account", () => {
    setup();
    expect(screen.getByRole("link", { name: "Forgot your account number?" })).toHaveAttribute("href", "/login/account-number");
    expect(screen.getByRole("link", { name: /Open an account/ })).toHaveAttribute("href", "/open-account");
  });
});

describe("accessibility", () => {
  it("has no axe violations: empty, and with the error", async () => {
    const user = userEvent.setup();
    const { container } = setup({ scenario: "E" });
    expect(await axe(container)).toHaveNoViolations();
    await user.type(input(), "0000000000");
    await user.click(cont());
    await screen.findByRole("alert");
    expect(await axe(container)).toHaveNoViolations();
  });
});
