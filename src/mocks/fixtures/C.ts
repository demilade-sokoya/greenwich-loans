import type { ScenarioFixture } from "./types";
import * as b from "./base";

export const C: ScenarioFixture = {
  id: "C", name: "Application in progress", products: b.products, notifications: b.notifications, customer: b.customer, session: b.session, auth: b.auth,
  creditScore: b.creditScore, history: [],
  consents: b.consents(b.ALL_CONSENTS), prequal: b.open(b.IN_PROGRESS, b.IN_PROGRESS), loans: b.loansResponse([]),
  application: b.application({ status: "underReview", timeline: b.timeline(2) }),
};
