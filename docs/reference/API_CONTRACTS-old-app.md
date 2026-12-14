# API contracts (all PROPOSED)

Every endpoint below is **proposed**. The back end decides the final shape. Types are in `src/api/types.ts`; the mock for each endpoint is in `src/mocks/handlers.ts`. Base path `/api` (override with `VITE_API_BASE_URL`). Money is in kobo.

Auth: `Authorization: Bearer <sessionId>`. Any **401** from any endpoint (code `session_expired`) means the session expired (D17); the client sends the customer to re-verify (5b) and returns them to the same screen.

**Idempotency (rule 15).** Every POST that records a customer action sends an `Idempotency-Key` header (a random UUID): `/consents`, `/application`, `/agreement/gsi-acceptance`, `/mandate`, `/offer/accept`, `/loan/early-repayment`, `/loan/extension`. The app makes one key per attempt and sends the same key again if it retries after a timeout, network failure or 5xx; it makes a new key after a success or a definite rejection (4xx other than 408). The server must return the first reply for a repeated key and not repeat the action. A missing key is `400 idempotency_key_required`. The app also blocks a second click while a request is in flight. Key lifetime is Q46.

Common error body: `{ "code": string, "message"?: string }`.

| Method | Path | Request | Response | Errors |
|--------|------|---------|----------|--------|
| POST | `/auth/login` | `{ userId, password }` | `Session` | 400 `invalid_credentials`, 429 `too_many_attempts` |
| POST | `/auth/token` | `{ code: "6 digits" }` | `TokenResult` (`ok`, `attemptsLeft`, `locked`) | 401, 423 `locked` |
| POST | `/auth/forgot-password` | `{ userId }` | 204 whether or not the User ID exists, so it cannot be used to find out who banks here. Instructions go to the phone or email the bank holds (Q4) | 429 |
| GET | `/branches` | none | `Branch[]`: each `{ id, name, address, lat, lng, hours }`. Public, no session. The app sorts by distance itself (Q37). The app can instead read any JSON feed of the same shape from `VITE_BRANCHES_URL` (no session token is sent to it); see the README | none |
| GET | `/geocode?q=` | `q`: the address or area the customer typed | `GeocodeResult[]`: each `{ name, lat, lng }`, best match first; an empty array means no results. Public, no session. The app uses the first result (Q38) | none |
| POST | `/auth/keepalive` | none | `{ expiresAt }` (extends the idle timer; called when the customer taps "Stay signed in") | 401 |
| GET | `/customer` | none | `Customer`. Read-only online: the customer corrects details at a branch with documents (Q12) | 401 |
| GET | `/eligibility` | none | `Eligibility`: `{ eligible: boolean }`, the back end's decision. The app never works it out; account age and the minimum stay on the back end (D18) | 401 |
| GET | `/consents?textVersion=<v>` | query only | `ConsentStatus`: `{ given: boolean }`, true when this customer's consent to that text version is on file (rule 5). The app asks this first and reads nothing else about the customer until it is true. A customer who already has an application or loan has consented | 401 |
| POST | `/consents` | `ConsentRecord` | `{ saved: true }` | 400, 401 |
| POST | `/identity-check` | none | `IdentityCheckResult`: `{ state: "standard" | "stepUp" | "blocked" }`. `blocked` carries no reason (D7) | 401 |
| POST | `/identity-check/complete` | none (device biometric result is handled by the platform; see Q13) | `{ passed: boolean }` | 401 |
| GET | `/product-summary` | none | `ProductSummary` (`maxAmount` in kobo, `tenorOptionsMonths`, `monthlyRatePercent`, `pricing`: `monthlyRatePercent`, `processingFeePercent`, `lateFeeDailyPercent`, `lateFeeCapPercent`). Public, no session, nothing about the customer. Feeds the front page and loan home before the customer has consented, so the figures match the live terms | none |
| GET | `/loan-terms` | none | `LoanTerms` (`minAmount`, `maxAmount`, optional `stepAmount`, `tenorOptionsMonths`, optional `probation`), amounts in kobo. Personal to the customer, so the app reads it only after consent (rule 5). For a new account `probation` is true and `maxAmount` is the lower starting limit (Q28) | 401 |
| GET | `/quote?amount=<kobo>&tenorMonths=<n>` | query only | `{ monthlyRepayment, fees?, totalRepayable? }` in kobo. An estimate; the binding figure is on the offer | 400 `invalid_quote_request`, 401 |
| GET | `/application` | none | `Application` (`status` is one of the 14; optional `ending`: cancelled, expired, declined, disbursed) | 401, 404 `no_application` |
| POST | `/application` | `{ requestedAmount, tenorMonths, declarationAccepted: true }` (kobo) | `Application` (status `received`) | 400 `declaration_required`, 401, 409 `application_in_progress` (D9) |
| DELETE | `/application` | none | 204. Cancels the application in progress (D9) so a new one can start | 401, 404 `no_application`, 409 if it can no longer be cancelled |
| GET | `/decision` | none | `Decision` | 401, 404 |
| GET | `/offer` | none | `Offer` (`offerId`, `amount`, `tenorMonths`, `rate` as an annual percent, `fees[]`, `lateCharge`, `earlyRepaymentTerms`, `totalRepayable`, `schedule[]`, `expiresAt`) | 401, 404, 410 `offer_expired` |
| GET | `/agreement` | none | `Agreement` (`version`, `sections`, `downloadUrl`, and a separate `gsi` block with its own `version` and `sections`) | 401, 404 |
| POST | `/agreement/gsi-acceptance` | `{ gsiVersion, accepted: true, timestamp }` | `{ saved: true }` | 400 `gsi_acceptance_required`, 401 |
| POST | `/decision/review` | none | `{ status: "reconsiderationRequested" }` | 401, 409 if review is not available |
| GET | `/payout-accounts` | none | `PayoutAccount[]`. `nameMatches` says whether the account name matches the customer; only matching accounts can be chosen | 401 |
| GET | `/repayment-dates` | none | `RepaymentDateOption[]`: each `{ day, firstDebitDate }` the customer may choose (Q31) | 401 |
| POST | `/mandate` | `{ accountId, authorised: true, repaymentDay? }` | `Mandate` (with `repaymentDay`) | 400 `authorisation_required`, 401 |
| GET | `/mandate` | none | `Mandate` (account and first debit date) | 401, 404 `no_mandate` |
| POST | `/offer/accept` | `{ offerId, acceptedAt: ISO time, authentication: { method: "softToken", code: "6 digits" } }`. The acceptance evidence (rule 7): the offer accepted, when the customer confirmed, and the soft token code they authenticated with. The server should also stamp its own time and keep the record (Q46) | `{ accepted: true }` | 400 `invalid_code`, 400 `acceptance_evidence_required`, 401, 410 `offer_expired`, 423 `locked` (three wrong codes, branch only: D15) |
| GET | `/disbursement` | none | `Disbursement` (`loanReference`, `amount`, `firstRepaymentDate`, `status`: sent or delayed) | 401, 404 |
| GET | `/loan` | none | `ActiveLoan` once money has been sent: reference, status (active or settled), amount, outstanding, next payment, `repaymentDay`, optional `extension` (`months`, `fee`, `requested`) | 401, 404 `no_loan` |
| PUT | `/loan/repayment-date` | `{ day }` | `ActiveLoan` | 400 `invalid_day`, 401, 404 |
| GET | `/loan/early-repayment` | none | `EarlyRepaymentQuote` (`settlementAmount`, `interestSaved`, `validUntil`) | 401, 404 |
| POST | `/loan/early-repayment` | none | `ActiveLoan` (status settled). Debits the mandate account (Q32) | 401, 404, 409 if the quote expired |
| POST | `/loan/extension` | none | `ActiveLoan` with `extension.requested` true. A request only; the bank decides (Q33) | 401, 404, 409 |

Not an API call: the complaints page (Q48), which is Help-page text plus an optional link from `VITE_COMPLAINTS_URL`.

Notes for the back end:
- The identity check state is decided by the fraud engine; the front end only renders what it receives (D6). The blocked state carries no reason (D7).
- Fraud hold and manual referral both return status `underReview` (D11).
- The back end enforces the 10 minute idle timeout (D17).

## Field reference

Every field of every request and response, copied from `src/api/types.ts` by `npm run docs:sync`. A test fails if this block is out of date. A field with `?` is optional.

<!-- types:start -->
```ts
// Typed contracts. PROPOSED: the back end decides the final shape (see docs/API_CONTRACTS.md).

export type IsoDate = string
export type IsoDateTime = string
/** Money in minor units (kobo) to avoid float errors. */
export type Kobo = number

export interface Session {
  sessionId: string
  customerId: string
  /** True once the soft token has been verified for this login (D14). */
  tokenVerified: boolean
  expiresAt: IsoDateTime
}

export interface Customer {
  customerId: string
  fullName: string
  phone: string
  email: string
  address: string
  openingDate: IsoDate
}

export interface Eligibility {
  /** The back end's decision (rule 1). The app never works it out; account age and policy stay on the back end (D18). */
  eligible: boolean
}

export interface ConsentItem {
  id: 'storeData' | 'bvnNinCheck' | 'bureauCheck' | 'reuseAccountData' | 'automatedDecision'
  accepted: boolean
}

export interface ConsentRecord {
  items: ConsentItem[]
  textVersion: string
  timestamp: IsoDateTime
}

export type IdentityCheckResult =
  | { state: 'standard' }
  | { state: 'stepUp' }
  | { state: 'blocked' }

export type ApplicationStatus =
  | 'inProgress'
  | 'received'
  | 'checkingDetails'
  | 'actionNeeded'
  | 'underReview'
  | 'approvedWithConditions'
  | 'offerReady'
  | 'alternativeOffer'
  | 'declined'
  | 'reconsiderationRequested'
  | 'settingUpRepayment'
  | 'sendingMoney'
  | 'disbursed'
  | 'paymentDelayed'

export type ApplicationEnding = 'cancelled' | 'expired' | 'declined' | 'disbursed'

export interface Application {
  applicationId: string
  status: ApplicationStatus
  ending?: ApplicationEnding
  requestedAmount?: Kobo
  tenorMonths?: number
  updatedAt: IsoDateTime
}

export interface Fee {
  label: string
  amount: Kobo
}

export interface ScheduleRow {
  dueDate: IsoDate
  principal: Kobo
  interest: Kobo
  total: Kobo
}

export interface Offer {
  offerId: string
  amount: Kobo
  tenorMonths: number
  /** Annual rate in percent. */
  rate: number
  fees: Fee[]
  lateCharge: string
  earlyRepaymentTerms: string
  totalRepayable: Kobo
  schedule: ScheduleRow[]
  expiresAt: IsoDateTime
}

export interface Decision {
  outcome: 'approved' | 'declined' | 'referred'
  reasonCodes: string[]
  plainLanguageReason: string
  reapplyDate?: IsoDate
}

export interface PayoutAccount {
  accountId: string
  accountName: string
  maskedNumber: string
  nameMatches: boolean
}

export interface Mandate {
  mandateId: string
  accountId: string
  firstDebitDate: IsoDate
  /** Day of the month repayments are taken. */
  repaymentDay?: number
  authorised: boolean
}

export interface Disbursement {
  loanReference: string
  amount: Kobo
  firstRepaymentDate: IsoDate
  status: 'sent' | 'delayed'
}

export interface TokenResult {
  ok: boolean
  attemptsLeft: number
  locked: boolean
}

export interface ApiErrorBody {
  code: string
  message?: string
}

/** The details the bank holds. Read-only online: changes are made at a branch. */
export type CustomerDetailField = 'fullName' | 'phone' | 'email' | 'address'

export interface IdentityCompleteResult {
  passed: boolean
}

/** Percentages the back end charges (rule 3). The app shows them and never decides them. */
export interface LoanPricing {
  /** Interest, as a percent of the amount for each month. */
  monthlyRatePercent: number
  /** One-off processing fee, as a percent of the amount. */
  processingFeePercent: number
  /** Late charge for each day overdue, as a percent of the overdue amount. */
  lateFeeDailyPercent: number
  /** The most late charges can add up to, as a percent of the overdue amount. */
  lateFeeCapPercent: number
}

/** Public product facts: the front page, and loan home before the customer has consented. No session, nothing about the customer. */
export interface ProductSummary {
  /** The highest amount the product offers anyone. A customer's own limit comes from /loan-terms, after consent. */
  maxAmount: Kobo
  tenorOptionsMonths: number[]
  monthlyRatePercent: number
  pricing: LoanPricing
}

/** Whether this customer's consent to the current consent text is on file (rule 5). Not personal data about the customer. */
export interface ConsentStatus {
  given: boolean
}

export interface LoanTerms {
  minAmount: Kobo
  maxAmount: Kobo
  /** Amounts must be a multiple of this, when present. */
  stepAmount?: Kobo
  tenorOptionsMonths: number[]
  /** True while the account is new: maxAmount is the lower introductory limit (Q15, Q28). */
  probation?: boolean
}

export interface Quote {
  /** Estimated monthly repayment. The binding figure comes with the offer. */
  monthlyRepayment: Kobo
  /** Fees charged once, such as the processing fee. */
  fees?: Kobo
  /** Everything repaid over the loan, fees included. */
  totalRepayable?: Kobo
}

export interface SubmitApplicationRequest {
  requestedAmount: Kobo
  tenorMonths: number
  declarationAccepted: boolean
}

export interface AgreementSection {
  heading: string
  body: string
}

export interface Agreement {
  version: string
  sections: AgreementSection[]
  downloadUrl: string
  /** The GSI disclosure is separate from the agreement and accepted separately. */
  gsi: { version: string; sections: AgreementSection[] }
}

/** Rule 7: evidence of acceptance. The code is the soft token the customer entered; the back end verifies it and records its own time as well. */
export interface AcceptOfferRequest {
  offerId: string
  /** When the customer pressed accept, from the device clock. */
  acceptedAt: IsoDateTime
  authentication: { method: 'softToken'; code: string }
}

export interface GsiAcceptance {
  gsiVersion: string
  accepted: boolean
  timestamp: IsoDateTime
}

export interface DecisionReviewResult {
  status: 'reconsiderationRequested'
}

/** Item 11: a day of the month the customer may choose, with the first debit it gives. */
export interface RepaymentDateOption {
  day: number
  firstDebitDate: IsoDate
}

/** Items 12, 13: a loan that has been paid out. */
export interface ActiveLoan {
  loanReference: string
  status: 'active' | 'settled'
  amount: Kobo
  tenorMonths: number
  outstanding: Kobo
  nextPayment?: { dueDate: IsoDate; amount: Kobo }
  repaymentDay: number
  /** Present when an extension may be requested. */
  extension?: { months: number; fee: Kobo; requested: boolean }
}

export interface EarlyRepaymentQuote {
  /** What clears the loan today. */
  settlementAmount: Kobo
  /** Interest that is not charged because the loan ends early. */
  interestSaved: Kobo
  validUntil: IsoDateTime
}

/** Public: a Greenwich Bank branch. Placeholder data until the bank supplies the real list (Q37). */
export interface Branch {
  id: string
  name: string
  address: string
  lat: number
  lng: number
  /** Opening hours as one readable line. */
  hours: string
}

/** Public: one place a typed address or area could mean (Q38). */
export interface GeocodeResult {
  name: string
  lat: number
  lng: number
}
```
<!-- types:end -->
