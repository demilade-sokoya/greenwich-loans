import type { ScenarioFixture } from "./types";
import * as b from "./base";

export const E: ScenarioFixture = {
  id: "E", name: "Login problems", products: b.products, notifications: b.notifications, customer: b.customer, session: b.session, auth: { ...b.auth, unknownAccounts: ["0000000000"], noPhoneAccounts: ["0111111111"], expiredCode: "999999" },
  creditScore: b.creditScore, history: [], application: null,
  consents: b.consents([]), prequal: b.open(), loans: b.loansResponse([]),
};
