/*
 * API types for every response in docs/API_CONTRACT.md.
 * PROPOSED: the back end decides the final shape. Money is kobo (integer).
 * Explanations use approach A ("Parts") from the contract: every displayed money value
 * carries the parts it is built from, or a plain explanation string.
 */

export type Kobo = number;
export type IsoDate = string; // 2026-12-25
export type IsoDateTime = string; // 2026-12-24T23:30:00Z

export interface Part {
  label: string;
  amount: Kobo;
}

/** PROPOSED: a displayed money value and why it is that value. */
export type Money = { amount: Kobo } & (
  | { parts: [Part, ...Part[]]; explanation?: string }
  | { explanation: string; parts?: Part[] }
);

export interface ApiErrorBody {
  code: string;
  message?: string;
  [extra: string]: unknown; // attemptsLeft, until, ...
}

export type ProductId = "salary" | "digital";

/* ---------- Public ---------- */

export interface Product {
  id: ProductId;
  name: string;
  minAmount: Kobo;
  maxAmount: Kobo;
  tenorOptionsDays?: number[];
  repayment?: "nextPayday";
  pricing: {
    feePercent?: number;
    monthlyRatePercent?: number;
    insurancePercent?: number;
    lateFeePercent: number;
  };
  requirements: string[];
}

export interface Quote {
  product: ProductId;
  amount: Kobo;
  tenorMonths?: number;
  interest: Money;
  fee: Money;
  totalToRepay: Money;
  breakdown: Part[];
}

export interface Branch {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
}
export interface GeocodeResult {
  label: string;
  lat: number;
  lng: number;
}
export interface Faq {
  id: string;
  question: string;
  answer: string;
}

/* ---------- Auth ---------- */

export interface OtpChallenge {
  challengeId: string;
  maskedPhone: string;
  expiresAt: IsoDateTime;
  resendAvailableAt: IsoDateTime;
  codeLength: number;
  triesAllowed: number;
}
export interface Session {
  sessionId: string;
  expiresAt: IsoDateTime;
  idleTimeoutSeconds: number;
  idleWarningSeconds: number;
}
export interface KeepAlive {
  expiresAt: IsoDateTime;
}

/* ---------- Customer, consent, pre-qual ---------- */

export interface Customer {
  firstName: string;
  /** PROPOSED: shown on the Profile page. */
  fullName: string;
  initials: string;
  maskedAccount: string;
  maskedPhone: string;
  dob: IsoDate;
  maskedBvn: string;
  ninOnFile: boolean;
  employer: string;
  salaryAccount: string;
}
export interface RevealedValue {
  value: string;
}

export type ConsentId = "eligibility" | "bureau" | "identity" | "data" | "terms";
export interface ConsentItem {
  id: ConsentId;
  given: boolean;
  givenAt?: IsoDateTime;
  textVersion: string;
  title: string;
  body: string;
  ifNo: string;
}
export interface ConsentState {
  items: ConsentItem[];
}
export interface ConsentRecord {
  saved: boolean;
  items: ConsentId[];
  textVersion: string;
  timestamp: IsoDateTime;
}

export interface ProductPrequal {
  product: ProductId;
  available: boolean;
  limit?: Money;
  heldReason?: string;
  topUpAvailable?: boolean;
}
export interface Prequal {
  products: ProductPrequal[];
}

export interface ScoreBand {
  id: "poor" | "fair" | "good" | "verygood" | "excellent";
  label: string;
  min: number;
  max: number;
}
export interface CreditScore {
  score: number;
  min: number;
  max: number;
  band: ScoreBand["id"];
  bands: ScoreBand[];
  updatedAt: IsoDateTime;
  source: string;
}

/* ---------- Loans and servicing ---------- */

export interface ScheduleItem {
  date: IsoDate;
  amount: Money;
  state: "paid" | "due" | "overdue";
}
export interface Loan {
  id: string;
  reference: string;
  product: ProductId;
  /** PROPOSED: display name of the product ("Salary advance"), so the dashboard needs no /products call. */
  productName: string;
  status: "active" | "overdue" | "settled";
  amount: Money;
  startedOn: IsoDate;
  endsOn: IsoDate;
  leftToRepay: Money;
  nextPayment: { date: IsoDate; amount: Money; source: string };
  paymentsMade: number;
  paymentsTotal: number;
  schedule: ScheduleItem[];
  fees: Money;
  lateFee?: Money;
  topUp?: { available: boolean; maxAmount: Money };
}
export interface LoansResponse {
  loans: Loan[];
  totals: { leftToRepay: Money; dueNext30Days: Money };
}
export interface LoanDetail extends Loan {
  documents: { id: string; name: string; url: string }[];
}
export interface PastLoan {
  id: string;
  product: ProductId;
  /** PROPOSED: display name of the product. */
  productName: string;
  /** PROPOSED: when it was fully repaid, for newest-first ordering. */
  repaidOn: IsoDate;
  period: string;
  amount: Money;
  repaid: Money;
}
export interface Payment {
  id: string;
  loanId: string;
  date: IsoDate;
  amount: Money;
  receiptUrl: string;
}
export interface PaymentOptions {
  next: Money;
  payOff: Money;
  minOther: Money;
  maxOther: Money;
  accountBalance: Money;
}
export interface Receipt {
  reference: string;
  paidAt: IsoDateTime;
  amount: Money;
  receiptUrl: string;
}
export interface EarlyRepaymentQuote {
  payOff: Money;
  interestRebate: Money;
  expiresAt: IsoDateTime;
}
export interface Statement {
  url: string;
}

/* ---------- Application ---------- */

export type ApplicationStatus =
  | "inProgress"
  | "received"
  | "checkingDetails"
  | "actionNeeded"
  | "underReview"
  | "approvedWithConditions"
  | "offerReady"
  | "alternativeOffer"
  | "declined"
  | "reconsiderationRequested"
  | "settingUpRepayment"
  | "sendingMoney"
  | "disbursed"
  | "paymentDelayed"
  | "deferred";

export interface TimelineStep {
  id: string;
  label: string;
  state: "done" | "now" | "next";
}
export interface Application {
  id: string;
  product: ProductId;
  status: ApplicationStatus;
  requestedAmount: Money;
  tenorMonths?: number;
  savedStep?: string;
  savedAt?: IsoDateTime;
  offerExpiresAt?: IsoDateTime;
  needs?: { identity?: boolean; documents?: boolean };
  timeline: TimelineStep[];
  missing: string[];
}
export interface OfferAlternative {
  id: string;
  amount: Money;
  tenorMonths?: number;
}
export interface Offer {
  id: string;
  product: ProductId;
  amount: Money;
  tenorMonths?: number;
  ratePercent: number;
  ratePer?: "month";
  fee: Money;
  interest: Money;
  insurance: Money;
  totalCost: Money;
  totalToRepay: Money;
  schedule: ScheduleItem[];
  alternatives: OfferAlternative[];
  topUp?: { owedNow: Money; newBalance: Money; paymentsWas: Money[]; paymentsNow: Money[] };
  mandateAccount: string;
  expiresAt: IsoDateTime;
}
export interface Agreement {
  version: string;
  sections: { title: string; body: string }[];
  downloadUrl: string;
}
export interface AcceptResult {
  accepted: boolean;
}
export interface ApplicationStatusResponse {
  status: ApplicationStatus;
  timeline: TimelineStep[];
}
export interface Decision {
  outcome: "approved" | "conditional" | "counterOffer" | "referred" | "declined" | "deferred";
  reasons: string[];
  nextSteps: string[];
  reapplyDate?: IsoDate;
  missing: string[];
}
export interface Disbursement {
  status: "sending" | "sent" | "delayed";
  amount: Money;
  account: string;
  sentAt?: IsoDateTime;
}

/* ---------- Account, help ---------- */

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  at: IsoDateTime;
  read: boolean;
}
export interface NotificationsResponse {
  notifications: AppNotification[];
  unreadCount: number;
}
export interface Settings {
  notifications: { paymentReminders: boolean; offers: boolean; news: boolean };
  locked: { paymentReminders: boolean };
}
export interface ComplaintReceipt {
  reference: string;
  timeline: { label: string; when: string }[];
}
