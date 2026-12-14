import type { ScenarioFixture } from "./types";
import * as b from "./base";

export const J: ScenarioFixture = {
  id: "J", name: "Top-up", products: b.products, notifications: b.notifications, customer: b.customer, session: b.session, auth: b.auth,
  creditScore: b.creditScore, history: [], application: null,
  consents: b.consents(b.ALL_CONSENTS), prequal: b.open(undefined, undefined), loans: b.loansResponse([b.digitalLoan(b.topUpOffer)]),
};
