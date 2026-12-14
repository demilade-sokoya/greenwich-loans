import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { afterEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { postAction } from "@/api/client";
import type { OtpChallenge } from "@/api/types";
import { clearFlow, getFlow, saveChallenge } from "@/session/loginFlow";
import { getSession } from "@/session/store";
import { nav } from "@/test/router";
import { renderAuth } from "@/test/render";
import { requests, scenario } from "@/test/scenario";
import type { ScenarioId } from "@/mocks/fixtures";
import CodePage from "./page";

const ACCOUNT = "0123456789";
const setup = (opts: Parameters<typeof renderAuth>[1] = {}) => renderAuth(<CodePage />, { path: "/login/code", scenario: null, ...opts });
/** A real challenge from the scenario's handlers, so verify works. */
async function startLogin(id: ScenarioId = "A", account = ACCOUNT) {
  scenario(id);
  const c = await postAction<OtpChallenge>("/auth/otp", { accountNumber: account });
  saveChallenge(c, account);
  return c;
}
const boxes = () => screen.getAllByRole("textbox") as HTMLInputElement[];
const type = async (code: string) => {
  const user = userEvent.setup();
  await user.click(boxes()[0]);
  await user.keyboard(code);
};
const verifies = () => requests().filter((r) => r === "POST /auth/otp/verify");

afterEach(() => vi.useRealTimers());

describe("one-time code step", () => {
  it("shows the masked phone from the API, Step 2 of 2, and the never-share warning", async () => {
    const c = await startLogin();
    setup();
    expect(screen.getByText("Step 2 of 2")).toBeInTheDocument();
    expect(screen.getByText(c.maskedPhone)).toBeInTheDocument();
    expect(screen.getByText(/Greenwich will never ask for this code/)).toBeInTheDocument();
    expect(screen.getByText(/Don't share it with anyone, including our staff/)).toBeInTheDocument();
  });

  it("takes the code length from the challenge", async () => {
    const c = await startLogin();
    saveChallenge({ ...c, codeLength: 4 }, ACCOUNT);
    setup();
    expect(boxes()).toHaveLength(4);
    expect(screen.getByText(/4-digit code/)).toBeInTheDocument();
  });

  it("redirects to /login when there is no challenge", () => {
    setup();
    expect(nav.replace).toHaveBeenCalledWith("/login");
    expect(boxes).toThrow();
  });

  it("keeps ?next= when redirecting to /login", () => {
    setup({ search: "?next=%2Floans" });
    expect(nav.replace).toHaveBeenCalledWith("/login?next=%2Floans");
  });
});

describe("entering the code", () => {
  it("verifies automatically once, shows Checking your code, stores the session and goes to /home", async () => {
    await startLogin();
    setup();
    await type("123456");
    expect(await screen.findByText("Checking your code…")).toBeInTheDocument();
    await waitFor(() => expect(nav.replace).toHaveBeenCalledWith("/home"));
    expect(verifies()).toHaveLength(1);
    expect(getSession()?.sessionId).toBeTruthy();
    expect(getSession()?.idleTimeoutSeconds).toBeGreaterThan(0);
    expect(getFlow().challenge).toBeUndefined();
  });

  it("goes to ?next= after login (in-app paths only)", async () => {
    await startLogin();
    setup({ search: "?next=%2Floans%2Fabc" });
    await type("123456");
    await waitFor(() => expect(nav.replace).toHaveBeenCalledWith("/loans/abc"));
  });

  it("ignores an unsafe ?next=", async () => {
    await startLogin();
    setup({ search: "?next=%2F%2Fevil.example" });
    await type("123456");
    await waitFor(() => expect(nav.replace).toHaveBeenCalledWith("/home"));
  });

  it("a pasted code verifies too", async () => {
    await startLogin();
    setup();
    const user = userEvent.setup();
    await user.click(boxes()[0]);
    await user.paste("123456");
    await waitFor(() => expect(nav.replace).toHaveBeenCalledWith("/home"));
  });

  it("wrong_code shows tries left from the API, clears the boxes and focuses the first", async () => {
    await startLogin();
    setup();
    await type("000000");
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("That code doesn't match. Check the text we sent and try again. You have 2 tries left.");
    expect(boxes().map((b) => b.value).join("")).toBe("");
    expect(boxes()[0]).toHaveFocus();
    expect(boxes()[0].closest("[role=group]")!.getAttribute("aria-describedby")).toContain(alert.id);
    await type("000001");
    expect(await screen.findByText(/You have 1 try left/)).toBeInTheDocument();
    expect(nav.replace).not.toHaveBeenCalledWith("/home");
  });

  it("too many wrong codes (423 paused) goes to /login/paused", async () => {
    await startLogin();
    setup();
    for (const code of ["000000", "000001"]) {
      await type(code);
      await screen.findByRole("alert");
      await waitFor(() => expect(boxes().every((b) => !b.disabled)).toBe(true));
    }
    await type("000002");
    await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/login/paused"));
    expect(getFlow().paused?.until).toBeTruthy();
  });

  it("410 code_expired shows the expired state with a way to send a new code", async () => {
    await startLogin("E");
    setup();
    await type("999999");
    expect(await screen.findByText("This code has expired")).toBeInTheDocument();
    expect(screen.getByText(/Codes last 5 minutes/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Send a new code" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Verify" })).not.toBeInTheDocument();
  });

  it("another kind of failure shows a calm message and keeps the boxes usable", async () => {
    await startLogin();
    setup({ override: [http.post("/api/auth/otp/verify", () => HttpResponse.json({ code: "oops" }, { status: 500 }))] });
    await type("123456");
    expect(await screen.findByText(/Something went wrong/)).toBeInTheDocument();
    await waitFor(() => expect(boxes()[0]).not.toBeDisabled());
  });
});

describe("timers (fake clock)", () => {
  const START = new Date("2026-12-14T10:00:00Z");
  const seed = (expiresInS: number, resendInS: number, extra: Partial<OtpChallenge> = {}) =>
    saveChallenge(
      {
        challengeId: "c-seed", maskedPhone: "•••• 4821", codeLength: 6, triesAllowed: 3,
        expiresAt: new Date(START.getTime() + expiresInS * 1000).toISOString(),
        resendAvailableAt: new Date(START.getTime() + resendInS * 1000).toISOString(),
        ...extra,
      },
      ACCOUNT,
    );
  const fake = () => {
    scenario("A");
    vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
    vi.setSystemTime(START);
  };
  const tick = (s: number) => act(() => void vi.advanceTimersByTime(s * 1000));

  it("counts down to expiry from expiresAt, then shows the expired state", () => {
    fake();
    seed(300, 45);
    setup();
    expect(screen.getByText("5:00")).toBeInTheDocument();
    tick(1);
    expect(screen.getByText("4:59")).toBeInTheDocument();
    tick(298);
    expect(screen.getByText("0:01")).toBeInTheDocument();
    expect(screen.queryByText("This code has expired")).not.toBeInTheDocument();
    tick(1);
    expect(screen.getByText("This code has expired")).toBeInTheDocument();
  });

  it("keeps Resend disabled, with a countdown, until resendAvailableAt", () => {
    fake();
    seed(300, 45);
    setup();
    const resend = () => screen.getByRole("button", { name: /Resend code/ });
    expect(resend()).toBeDisabled();
    expect(resend()).toHaveTextContent("Resend code in 0:45");
    tick(44);
    expect(resend()).toBeDisabled();
    expect(resend()).toHaveTextContent("Resend code in 0:01");
    tick(1);
    expect(resend()).toBeEnabled();
    expect(resend()).toHaveTextContent(/^Resend code$/);
  });

  it("Resend posts /auth/otp again and restarts both timers from the new response", async () => {
    fake();
    seed(300, 5, { challengeId: "old" });
    setup();
    tick(5);
    tick(100);
    expect(screen.getByText("3:15")).toBeInTheDocument();
    screen.getByRole("button", { name: "Resend code" }).click();
    await waitFor(() => expect(requests()).toContain("POST /auth/otp"));
    await waitFor(() => expect(getFlow().challenge?.challengeId).not.toBe("old"));
    expect(await screen.findByText("5:00")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Resend code in/ })).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent(/new code/i);
  });

  it("Send a new code in the expired state does the same", async () => {
    fake();
    seed(2, 1);
    setup();
    tick(3);
    screen.getByRole("button", { name: "Send a new code" }).click();
    await waitFor(() => expect(requests()).toContain("POST /auth/otp"));
    expect(await screen.findByText("5:00")).toBeInTheDocument();
    expect(screen.queryByText("This code has expired")).not.toBeInTheDocument();
    expect(boxes()[0]).toBeEnabled();
  });
});

describe("leaving", () => {
  it("Use a different account number goes back to /login and clears the challenge", async () => {
    await startLogin();
    setup();
    await userEvent.setup().click(screen.getByRole("link", { name: "Use a different account number" }));
    expect(screen.getByRole("link", { name: "Use a different account number" })).toHaveAttribute("href", "/login");
    expect(getFlow().challenge).toBeUndefined();
    expect(getFlow().accountNumber).toBeUndefined();
  });
});

describe("accessibility", () => {
  it("has no axe violations: entering, wrong code, expired", async () => {
    await startLogin("E");
    const { container } = setup();
    expect(await axe(container)).toHaveNoViolations();
    await type("000000");
    await screen.findByRole("alert");
    expect(await axe(container)).toHaveNoViolations();
    await type("999999");
    await screen.findByText("This code has expired");
    expect(await axe(container)).toHaveNoViolations();
    clearFlow();
  });
  it("announces the status text politely", async () => {
    await startLogin();
    setup();
    await type("123456");
    expect(within(await screen.findByRole("status")).getByText("Checking your code…")).toBeInTheDocument();
  });
});
