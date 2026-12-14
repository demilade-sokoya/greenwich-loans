import type {
  NotificationsResponse, Application, ConsentItem, CreditScore, Customer, Decision, LoansResponse, PastLoan, Payment, Prequal, Product, Session,
} from "@/api/types";

export const SCENARIO_IDS = ["A", "B", "C", "D", "D2", "D3", "D4", "E", "F", "G", "H", "J", "K"] as const;
export type ScenarioId = (typeof SCENARIO_IDS)[number];

/** Everything one scenario's API returns. Typed against src/api/types.ts so tsc catches drift. */
export interface ScenarioFixture {
  id: ScenarioId;
  name: string;
  products: Product[];
  customer: Customer;
  session: Session;
  auth: {
    /** Account numbers that 404. "*" means every account (scenario F). */
    unknownAccounts: string[];
    noPhoneAccounts: string[];
    correctCode: string;
    expiredCode?: string;
  };
  consents: ConsentItem[];
  prequal: Prequal;
  creditScore: CreditScore;
  loans: LoansResponse;
  history: PastLoan[];
  /** Payments already made, newest first. Omitted means none yet. */
  payments?: Payment[];
  notifications: NotificationsResponse;
  application: Application | null;
  /** Where the application flow ends once submitted (scenarios D to H). */
  outcome?: Decision["outcome"];
}
