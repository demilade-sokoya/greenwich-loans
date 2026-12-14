import type { ScenarioFixture } from "./types";
import * as b from "./base";

export const A: ScenarioFixture = {
  id: "A", name: "Active loan", products: b.products, notifications: b.notifications, customer: b.customer, session: b.session, auth: b.auth,
  creditScore: b.creditScore, application: null,
  consents: b.consents(b.ALL_CONSENTS), prequal: b.open(undefined, b.HAVE_SALARY),
  loans: b.loansResponse([b.salaryAdvance()]), history: b.history,
};
