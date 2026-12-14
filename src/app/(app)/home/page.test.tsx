import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { axe } from "vitest-axe";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { LoansResponse, Payment, PastLoan } from "@/api/types";
import { fixtures } from "@/mocks/fixtures";
import { fromParts, money } from "@/mocks/fixtures/base";
import { expectEveryAmountExplained } from "@/test/amounts";
import { cssRule } from "@/test/css";
import { renderShell } from "@/test/render";
import { requests } from "@/test/scenario";
import HomePage from "./page";

const NOW = "2026-12-10T07:00:00Z"; // 08:00 in Lagos
const clock = (iso: string) => {
  vi.useFakeTimers({ toFake: ["Date"] }); // only Date, so MSW and Testing Library keep their real timers
  vi.setSystemTime(new Date(iso));
};
afterEach(() => vi.useRealTimers());

const show = (opts: Parameters<typeof renderShell>[1] = {}) => {
  clock(NOW);
  return renderShell(<HomePage />, { path: "/home", ...opts });
};
const api = (path: string, body: unknown, status = 200) => http.get(`/api${path}`, () => HttpResponse.json(body as never, { status }));
const loanCard = () => screen.findByRole("region", { name: "Salary advance" });

describe("D1 greeting (scenario A)", () => {
  it.each([
    ["2026-12-10T07:00:00Z", "Good morning, Tolu"],
    ["2026-12-10T12:00:00Z", "Good afternoon, Tolu"],
    ["2026-12-10T18:00:00Z", "Good evening, Tolu"],
  ])("at %s (Lagos 08:00, 13:00, 19:00) says %s", async (iso, text) => {
    clock(iso);
    renderShell(<HomePage />, { path: "/home" });
    expect(await screen.findByRole("heading", { level: 1, name: text })).toBeInTheDocument();
  });

  it("shows today's date in Lagos time, even when UTC is still the day before", async () => {
    clock("2026-12-10T23:30:00Z");
    renderShell(<HomePage />, { path: "/home" });
    expect(await screen.findByText("Friday, 11 December")).toBeInTheDocument();
  });
});

describe("D1 consent rule (scenario A)", () => {
  it("only asks for /me, /loans, /loans/history and /payments (plus the shell's bell)", async () => {
    show();
    await loanCard();
    await screen.findByText("Digital loan");
    const paths = new Set(requests().map((r) => r.replace(/\?.*$/, "")));
    for (const wanted of ["GET /me", "GET /loans", "GET /loans/history", "GET /payments"]) expect(paths).toContain(wanted);
    const allowed = ["GET /me", "GET /loans", "GET /loans/history", "GET /payments", "GET /notifications"];
    expect([...paths].filter((p) => !allowed.includes(p))).toEqual([]);
    expect([...paths].some((p) => /prequal|credit-score|applications|consents/.test(p))).toBe(false);
  });
});

describe("D1 Your loan card (scenario A)", () => {
  it("shows the product name, an Active chip under the title, and what is left to repay", async () => {
    show();
    const card = within(await loanCard());
    const title = card.getByRole("heading", { level: 2, name: "Salary advance" });
    const chip = card.getByText("Active");
    expect(chip).toHaveClass("chip--active");
    expect(title.compareDocumentPosition(chip) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(title.parentElement).not.toContainElement(chip); // under the title, not beside it
    expect(card.getByText("Amount left to repay")).toBeInTheDocument();
    expect(card.getAllByText("₦306,000").length).toBeGreaterThan(0);
    expect(card.getByText(/One repayment, taken from your salary on 25 Dec/)).toBeInTheDocument();
    expect(card.getByText("28 Nov 2026")).toBeInTheDocument();
    expect(card.getByText("₦300,000")).toBeInTheDocument();
  });

  it("shows progress as a progressbar with an accessible value", async () => {
    show();
    const bar = within(await loanCard()).getByRole("progressbar");
    expect(bar).toHaveAttribute("aria-valuemin", "0");
    expect(bar).toHaveAttribute("aria-valuemax", "1");
    expect(bar).toHaveAttribute("aria-valuenow", "0");
    expect(bar).toHaveAccessibleName("Payments made");
    expect(bar).toHaveAttribute("aria-valuetext", "0 of 1 payments made");
  });

  it("links View loan to the loan page, and Make a payment to its pay page", async () => {
    show();
    const card = within(await loanCard());
    expect(card.getByRole("link", { name: "View loan details" })).toHaveAttribute("href", "/loans/loan-salary");
    expect(card.getByRole("link", { name: "Make a payment" })).toHaveAttribute("href", "/loans/loan-salary/pay");
  });

  it("when overdue, shows the error chip and the late fee with its explanation", async () => {
    const overdue: LoansResponse = structuredClone(fixtures.A.loans);
    overdue.loans[0].status = "overdue";
    overdue.loans[0].lateFee = fromParts(306000, { label: "Late fee (1% of the payment)", amount: 306000 });
    show({ override: [api("/loans", overdue)] });
    const card = within(await loanCard());
    expect(card.getByText("Overdue")).toHaveClass("chip--error");
    expect(card.queryByText("Active")).not.toBeInTheDocument();
    expect(card.getByText("Late fee")).toBeInTheDocument();
    await userEvent.setup().hover(card.getByRole("button", { name: "Why is this ₦3,060?" }));
    expect(await screen.findByRole("tooltip")).toHaveTextContent("₦3,060 late fee (1% of the payment)");
  });
});

describe("D1 tooltips (scenario A and B)", () => {
  it("explains every ₦ figure on the page", async () => {
    const { container } = show();
    await loanCard();
    await screen.findByText("Digital loan");
    expect(container.textContent).toContain("₦");
    expectEveryAmountExplained(container);
  });

  it("explains left to repay from the fixture's parts", async () => {
    show();
    const card = within(await loanCard());
    await userEvent.setup().hover(card.getAllByRole("button", { name: "Why is this ₦306,000?" })[0]);
    expect(await screen.findByRole("tooltip")).toHaveTextContent("₦300,000 advance + ₦6,000 fee (2%)");
  });

  it("explains the loan amount with the API's own sentence", async () => {
    show();
    const card = within(await loanCard());
    await userEvent.setup().hover(card.getByRole("button", { name: "Why is this ₦300,000?" }));
    expect(await screen.findByRole("tooltip")).toHaveTextContent("The salary advance you took on 28 Nov 2026.");
  });

  it("explains each history amount", async () => {
    show();
    const card = within(await screen.findByRole("region", { name: "Loan history" }));
    await userEvent.setup().hover(await card.findByRole("button", { name: "Why is this ₦150,000?" }));
    expect(await screen.findByRole("tooltip")).toHaveTextContent("You borrowed ₦150,000 in March 2026.");
  });
});

describe("D1 Payments card", () => {
  it("lists upcoming payments soonest first, each with date, amount and loan (scenario B)", async () => {
    show({ scenario: "B" });
    const list = await screen.findByRole("list", { name: "Upcoming payments" });
    const rows = within(list).getAllByRole("listitem");
    expect(rows.map((r) => r.textContent)).toEqual([
      expect.stringMatching(/^15 Dec.*Digital loan.*₦65,400/),
      expect.stringMatching(/^25 Dec.*Salary advance · from your salary.*₦306,000/),
      expect.stringMatching(/^15 Jan 2027.*Digital loan.*₦65,400/),
    ]);
  });

  it("lists recent payments newest first, each with the loan it belongs to (scenario B)", async () => {
    const older: Payment = { ...fixtures.B.payments![0], id: "pay-0", date: "2026-10-15", loanId: "loan-digital" };
    const newer: Payment = { ...fixtures.B.payments![0], id: "pay-2", date: "2026-12-01", loanId: "loan-salary", amount: money(100000, "Part payment.") };
    show({ scenario: "B", override: [api("/payments", [older, fixtures.B.payments![0], newer])] });
    const rows = within(await screen.findByRole("list", { name: "Recent payments" })).getAllByRole("listitem");
    expect(rows.map((r) => r.textContent)).toEqual([
      expect.stringMatching(/^1 Dec.*Salary advance.*₦1,000/),
      expect.stringMatching(/^15 Nov.*Digital loan.*₦65,400/),
      expect.stringMatching(/^15 Oct.*Digital loan.*₦65,400/),
    ]);
  });

  it("says nothing is paid yet, and links to Payment history (scenario A)", async () => {
    show();
    const card = within(await screen.findByRole("region", { name: "Payments" }));
    expect(await card.findByText("Nothing paid yet. Your first repayment is due on 25 Dec.")).toBeInTheDocument();
    expect(card.getByRole("link", { name: /Payment history/ })).toHaveAttribute("href", "/loans/history");
  });

  it("shows the empty-no-payments illustration and copy when there is no loan (scenario D)", async () => {
    show({ scenario: "D" });
    const card = within(await screen.findByRole("region", { name: "Payments" }));
    expect(await card.findByText("No payments due")).toBeInTheDocument();
    expect(card.getByText("When you take a loan, your repayment dates and amounts show here.")).toBeInTheDocument();
    expect(card.getByRole("presentation", { hidden: true })).toHaveAttribute("src", expect.stringContaining("empty-no-payments"));
  });
});

describe("D1 Loan history card", () => {
  it("lists repaid loans newest first, with product, amount, period and a Repaid chip", async () => {
    const older: PastLoan = { ...fixtures.A.history[1], id: "past-old", repaidOn: "2025-01-10", period: "Jan 2025" };
    const items = [older, ...fixtures.A.history]; // API order is not trusted
    show({ override: [api("/loans/history", items)] });
    const rows = within(await screen.findByRole("list", { name: "Repaid loans" })).getAllByRole("listitem");
    expect(rows.map((r) => r.textContent)).toEqual([
      expect.stringMatching(/Digital loan.*Mar – Jun 2026.*₦150,000.*Repaid/),
      expect.stringMatching(/Salary advance.*Dec 2025.*₦200,000.*Repaid/),
      expect.stringMatching(/Salary advance.*Jan 2025.*Repaid/),
    ]);
  });

  it("has an empty state when nothing is repaid yet", async () => {
    show({ override: [api("/loans/history", [])] });
    const card = within(await screen.findByRole("region", { name: "Loan history" }));
    expect(await card.findByText("No past loans")).toBeInTheDocument();
    expect(card.getByText("Loans you've repaid with Greenwich will be listed here.")).toBeInTheDocument();
  });
});

describe("D1 credit score slot", () => {
  it("is a blurred placeholder with its heading, and asks for no score data", async () => {
    show();
    const card = within(await screen.findByRole("region", { name: "Credit score" }));
    expect(card.getByText("Hidden for your privacy")).toBeInTheDocument();
    expect(card.queryByText(/\d{3}/)).not.toBeInTheDocument();
    expect(requests().some((r) => r.includes("credit-score"))).toBe(false);
  });
});

describe("D1 loading and errors", () => {
  it("shows busy skeletons while loading, with space reserved, then the real cards", async () => {
    show();
    const skeleton = screen.getByRole("region", { name: "Loading your loan" });
    expect(skeleton).toHaveAttribute("aria-busy", "true");
    expect(cssRule("styles/dashboard.css", ".card--loading")).toMatch(/min-height/);
    await loanCard();
    expect(screen.queryByRole("region", { name: "Loading your loan" })).not.toBeInTheDocument();
    await waitFor(() => expect(document.querySelector('[aria-busy="true"]')).toBeNull());
  });

  it("when /loans fails, shows a calm error with Try again that refetches, and the rest still renders", async () => {
    let calls = 0;
    const flaky = http.get("/api/loans", () => (++calls === 1 ? HttpResponse.json({ code: "server_error" }, { status: 500 }) : HttpResponse.json(fixtures.A.loans)));
    show({ override: [flaky] });
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("We couldn't load your loan.");
    expect(await screen.findByRole("region", { name: "Loan history" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Payments" })).toBeInTheDocument();
    await userEvent.setup().click(within(alert).getByRole("button", { name: "Try again" }));
    expect(await loanCard()).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(calls).toBe(2);
  });
});

describe("D1 structure", () => {
  it("has one h1 and an h2 for each card", async () => {
    show();
    await loanCard();
    await screen.findByText("Digital loan");
    const main = within(screen.getByRole("main"));
    expect(main.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(main.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual(["Salary advance", "Payments", "Loan history", "Credit score"]);
  });

  it("has no axe violations", async () => {
    const { container } = show();
    await loanCard();
    await screen.findByText("Digital loan");
    await act(async () => {});
    expect(await axe(container)).toHaveNoViolations();
  });
});
