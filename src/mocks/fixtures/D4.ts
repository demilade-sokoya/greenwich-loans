import type { ScenarioFixture } from "./types";
import * as b from "./base";

export const D4: ScenarioFixture = {
  id: "D4", name: "Declined", products: b.products, notifications: b.notifications, customer: b.customer, session: b.session, auth: b.auth,
  creditScore: b.creditScore, history: [], application: null,
  consents: b.consents([]), prequal: b.open(undefined, "A salary advance is not available to you right now."), loans: b.loansResponse([]), outcome: "declined",
};
