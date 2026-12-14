// Placeholder figures from docs/DECISIONS.md section 12, in kobo. Mock fixtures and tests only.
import type {
  NotificationsResponse, Application, ConsentId, ConsentItem, CreditScore, Customer, Loan, LoansResponse, Money, Part, PastLoan, Prequal, Product,
  ProductPrequal, Session, TimelineStep,
} from "@/api/types";

export const money = (amount: number, explanation: string): Money => ({ amount, explanation });
export const fromParts = (amount: number, ...parts: [Part, ...Part[]]): Money => ({ amount, parts });

export const products: Product[] = [
  {
    id: "salary", name: "Salary advance", minAmount: 5000000, maxAmount: 50000000, repayment: "nextPayday",
    pricing: { feePercent: 2, insurancePercent: 1, lateFeePercent: 1 },
    requirements: ["A salary paid into your Greenwich account", "Your BVN or NIN"],
  },
  {
    id: "digital", name: "Digital loan", minAmount: 1000000, maxAmount: 20000000, tenorOptionsDays: [30, 60, 90],
    pricing: { monthlyRatePercent: 3, insurancePercent: 1, lateFeePercent: 1 },
    requirements: ["A Greenwich account with regular income", "Your BVN or NIN"],
  },
];

export const customer: Customer = {
  firstName: "Tolu", fullName: "Tolu Adeyemi", initials: "TA", maskedAccount: "•••• 6789", maskedPhone: "•••• 4821",
  dob: "1990-04-12", maskedBvn: "•••••••8841", ninOnFile: true, employer: "Example Employer Ltd", salaryAccount: "•••• 6789",
};

export const session: Session = { sessionId: "mock-session", expiresAt: "2026-12-14T12:00:00Z", idleTimeoutSeconds: 300, idleWarningSeconds: 30 };

export const auth = { unknownAccounts: [] as string[], noPhoneAccounts: [] as string[], correctCode: "123456" };

const CONSENT_COPY: Record<ConsentId, Pick<ConsentItem, "title" | "body" | "ifNo">> = {
  eligibility: { title: "Check my Greenwich account data", body: "We look at your account to work out what you can borrow.", ifNo: "We can't show you what you could borrow." },
  bureau: { title: "Check my credit record", body: "We ask a credit bureau for your record. This is noted on your credit file.", ifNo: "We can't make a decision on a loan." },
  identity: { title: "Confirm my identity with BVN or NIN", body: "We check your BVN or NIN matches your account.", ifNo: "We can't confirm it's you, so we can't continue." },
  data: { title: "Use and keep my application data", body: "We keep what you give us while we handle your application.", ifNo: "We can't process your application." },
  terms: { title: "Application terms", body: "The terms that apply to applying.", ifNo: "You can't apply." },
};

export const consents = (given: ConsentId[]): ConsentItem[] =>
  (Object.keys(CONSENT_COPY) as ConsentId[]).map((id) => ({
    id, ...CONSENT_COPY[id], textVersion: "v1", given: given.includes(id), ...(given.includes(id) ? { givenAt: "2026-12-01T09:00:00Z" } : {}),
  }));
export const ALL_CONSENTS: ConsentId[] = ["eligibility", "bureau", "identity", "data", "terms"];

export const creditScore: CreditScore = {
  score: 712, min: 300, max: 850, band: "good", updatedAt: "2026-12-01T09:00:00Z", source: "Credit bureau",
  bands: [
    { id: "poor", label: "Poor", min: 300, max: 579 }, { id: "fair", label: "Fair", min: 580, max: 669 },
    { id: "good", label: "Good", min: 670, max: 739 }, { id: "verygood", label: "Very good", min: 740, max: 799 },
    { id: "excellent", label: "Excellent", min: 800, max: 850 },
  ],
};

const salaryLimit = fromParts(45000000, { label: "Your salary advance limit", amount: 45000000 });
const digitalLimit = fromParts(15000000, { label: "Your digital loan limit", amount: 15000000 });

export const open = (heldDigital?: string, heldSalary?: string): Prequal => ({
  products: [
    heldSalary ? { product: "salary", available: false, heldReason: heldSalary } : ({ product: "salary", available: true, limit: salaryLimit } satisfies ProductPrequal),
    heldDigital ? { product: "digital", available: false, heldReason: heldDigital } : ({ product: "digital", available: true, limit: digitalLimit } satisfies ProductPrequal),
  ],
});

export const HAVE_SALARY = "You already have a salary advance. You can get another once it's repaid on 25 Dec.";
export const HAVE_DIGITAL = "You already have a digital loan.";
export const IN_PROGRESS = "Application in progress";

export const salaryAdvance = (): Loan => ({
  id: "loan-salary", reference: "SA-0001", product: "salary", productName: "Salary advance", status: "active",
  amount: money(30000000, "The salary advance you took on 28 Nov 2026."),
  startedOn: "2026-11-28", endsOn: "2026-12-25",
  leftToRepay: fromParts(30600000, { label: "Advance", amount: 30000000 }, { label: "Fee (2%)", amount: 600000 }),
  nextPayment: {
    date: "2026-12-25", source: "your salary",
    amount: fromParts(30600000, { label: "Advance", amount: 30000000 }, { label: "Fee (2%)", amount: 600000 }),
  },
  paymentsMade: 0, paymentsTotal: 1,
  schedule: [{ date: "2026-12-25", state: "due", amount: fromParts(30600000, { label: "Advance", amount: 30000000 }, { label: "Fee (2%)", amount: 600000 }) }],
  fees: fromParts(600000, { label: "Fee (2%)", amount: 600000 }),
});

const monthly = () => fromParts(6540000, { label: "Loan share", amount: 6000000 }, { label: "Interest (3% a month)", amount: 540000 });
export const digitalLoan = (topUp?: Loan["topUp"]): Loan => ({
  id: "loan-digital", reference: "DL-0001", product: "digital", productName: "Digital loan", status: "active",
  amount: money(18000000, "The digital loan you took on 15 Oct 2026."),
  startedOn: "2026-10-15", endsOn: "2027-01-15",
  leftToRepay: fromParts(13080000, { label: "Payment on 15 Dec 2026", amount: 6540000 }, { label: "Payment on 15 Jan 2027", amount: 6540000 }),
  nextPayment: { date: "2026-12-15", source: "your Greenwich account", amount: monthly() },
  paymentsMade: 1, paymentsTotal: 3,
  schedule: [
    { date: "2026-11-15", state: "paid", amount: monthly() },
    { date: "2026-12-15", state: "due", amount: monthly() },
    { date: "2027-01-15", state: "due", amount: monthly() },
  ],
  fees: fromParts(1620000, { label: "Interest (3% a month for 3 months)", amount: 1620000 }),
  ...(topUp ? { topUp } : {}),
});

export const topUpOffer: Loan["topUp"] = {
  available: true,
  maxAmount: money(6500000, "The digital loan limit minus what you owe now, rounded down to the nearest ₦5,000."),
};

export const loansResponse = (loans: Loan[]): LoansResponse => ({
  loans,
  totals: {
    leftToRepay: loans.length ? fromParts(loans.reduce((s, l) => s + l.leftToRepay.amount, 0), ...(loans.map((l) => ({ label: l.product === "salary" ? "Salary advance" : "Digital loan", amount: l.leftToRepay.amount })) as [Part, ...Part[]])) : money(0, "You don't owe anything."),
    dueNext30Days: loans.length ? fromParts(loans.reduce((s, l) => s + l.nextPayment.amount.amount, 0), ...(loans.map((l) => ({ label: l.product === "salary" ? "Salary advance payment" : "Digital loan payment", amount: l.nextPayment.amount.amount })) as [Part, ...Part[]])) : money(0, "Nothing is due in the next 30 days."),
  },
});

export const history: PastLoan[] = [
  { id: "past-1", product: "digital", productName: "Digital loan", repaidOn: "2026-06-15", period: "Mar – Jun 2026", amount: money(15000000, "You borrowed ₦150,000 in March 2026."), repaid: money(16350000, "You repaid it in full in June 2026.") },
  { id: "past-2", product: "salary", productName: "Salary advance", repaidOn: "2025-12-25", period: "Dec 2025", amount: money(20000000, "You took a ₦200,000 salary advance in December 2025."), repaid: money(20400000, "Repaid in full from your salary on 25 Dec 2025.") },
];

const STEPS = ["Offer accepted", "Checking your credit record", "Verifying your salary and account", "Final decision", "Sending your money"];
export const timeline = (nowIndex: number): TimelineStep[] =>
  STEPS.map((label, i) => ({ id: `step-${i}`, label, state: i < nowIndex ? "done" : i === nowIndex ? "now" : "next" }));

export const application = (a: Partial<Application> & Pick<Application, "status">): Application => ({
  id: "app-1", product: "digital", requestedAmount: money(15000000, "The amount you asked for."), timeline: [], missing: [], ...a,
});

export const notifications: NotificationsResponse = {
  unreadCount: 2,
  notifications: [
    { id: "n1", title: "Payment due 25 Dec", body: "Your payment will be taken from your salary on 25 Dec 2026.", at: "2026-12-14T07:00:00Z", read: false },
    { id: "n2", title: "New log-in", body: "You logged in on Chrome in Lagos.", at: "2026-12-14T06:58:00Z", read: false },
    { id: "n3", title: "Digital loan repaid", body: "You repaid your digital loan in full.", at: "2026-06-15T09:00:00Z", read: true },
  ],
};
