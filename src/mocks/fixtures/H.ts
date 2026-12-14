import type { ScenarioFixture } from "./types";
import * as b from "./base";

export const H: ScenarioFixture = {
  id: "H", name: "Deferred", products: b.products, notifications: b.notifications, customer: b.customer, session: b.session, auth: b.auth,
  creditScore: b.creditScore, history: [],
  consents: b.consents(b.ALL_CONSENTS), prequal: b.open(b.IN_PROGRESS, b.IN_PROGRESS), loans: b.loansResponse([]), outcome: "deferred",
  application: b.application({ status: "deferred", timeline: b.timeline(2), missing: ["Payslip", "Proof of address"] }),
};
