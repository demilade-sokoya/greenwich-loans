import type { ScenarioFixture } from "./types";
import * as b from "./base";

export const F: ScenarioFixture = {
  id: "F", name: "New to bank", products: b.products, notifications: b.notifications, customer: b.customer, session: b.session, auth: { ...b.auth, unknownAccounts: ["*"] },
  creditScore: b.creditScore, history: [], application: null,
  consents: b.consents([]), prequal: b.open(), loans: b.loansResponse([]),
};
