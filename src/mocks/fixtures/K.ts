import type { ScenarioFixture } from "./types";
import * as b from "./base";

export const K: ScenarioFixture = {
  id: "K", name: "Other loan type", products: b.products, notifications: b.notifications, customer: b.customer, session: b.session, auth: b.auth,
  creditScore: b.creditScore, history: [], application: null,
  consents: b.consents(b.ALL_CONSENTS), prequal: b.open(undefined, b.HAVE_SALARY), loans: b.loansResponse([b.salaryAdvance()]),
};
