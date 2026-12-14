import type { ScenarioFixture } from "./types";
import * as b from "./base";

export const G: ScenarioFixture = {
  id: "G", name: "Saved application", products: b.products, notifications: b.notifications, customer: b.customer, session: b.session, auth: b.auth,
  creditScore: b.creditScore, history: [],
  consents: b.consents(b.ALL_CONSENTS), prequal: b.open(), loans: b.loansResponse([]),
  application: b.application({ status: "inProgress", savedStep: "details", savedAt: "2026-12-12T10:00:00Z" }),
};
