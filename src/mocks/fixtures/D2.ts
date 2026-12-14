import type { ScenarioFixture } from "./types";
import * as b from "./base";

export const D2: ScenarioFixture = {
  id: "D2", name: "Different offer", products: b.products, notifications: b.notifications, customer: b.customer, session: b.session, auth: b.auth,
  creditScore: b.creditScore, history: [], application: null,
  consents: b.consents([]), prequal: b.open(), loans: b.loansResponse([]), outcome: "counterOffer",
};
