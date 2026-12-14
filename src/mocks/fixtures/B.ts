import type { ScenarioFixture } from "./types";
import * as b from "./base";

export const B: ScenarioFixture = {
  id: "B", name: "Two loans", products: b.products, notifications: b.notifications, customer: b.customer, session: b.session, auth: b.auth,
  creditScore: b.creditScore, application: null,
  consents: b.consents(b.ALL_CONSENTS), prequal: b.open(b.HAVE_DIGITAL, b.HAVE_SALARY),
  loans: b.loansResponse([b.salaryAdvance(), b.digitalLoan()]), history: b.history,
};
