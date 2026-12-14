import type { ScenarioFixture } from "./types";
import * as b from "./base";

export const B: ScenarioFixture = {
  id: "B", name: "Two loans", products: b.products, notifications: b.notifications, customer: b.customer, session: b.session, auth: b.auth,
  creditScore: b.creditScore, application: null,
  consents: b.consents(b.ALL_CONSENTS), prequal: b.open(b.HAVE_DIGITAL, b.HAVE_SALARY),
  loans: b.loansResponse([b.salaryAdvance(), b.digitalLoan()]), history: b.history,
  payments: [{ id: "pay-1", loanId: "loan-digital", date: "2026-11-15", amount: b.fromParts(6540000, { label: "Loan share", amount: 6000000 }, { label: "Interest (3% a month)", amount: 540000 }), receiptUrl: "/receipts/pay-1.pdf" }],
};
