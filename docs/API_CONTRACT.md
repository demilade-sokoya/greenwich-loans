# API contract (PROPOSED)

Everything here is a **proposal** for the back-end team. It reuses the old app's contract (`docs/reference/API_CONTRACTS-old-app.md`, types in its field reference) where the new design is the same, and adds what the new design needs. The back end decides the final shape; build against typed mocks (MSW) with one fixture per scenario (A–K, see `SCREENS.md`).

## Conventions (kept from the old contract)

- Base path `/api`, overridable by env (`NEXT_PUBLIC_API_BASE_URL`).
- **Money is in kobo** (integer). The front end formats to ₦ and never does pricing maths it can't trace to API values.
- Dates ISO 8601 (`IsoDate`, `IsoDateTime`), shown in Africa/Lagos.
- Auth: `Authorization: Bearer <sessionId>` (or an httpOnly cookie, back end's call). Any `401 session_expired` sends the customer to login and back to the same screen.
- Error body: `{ code: string, message?: string }`.
- **Idempotency:** every POST that records a customer action sends `Idempotency-Key` (UUID). Same key on retry after timeout/5xx; new key after success or a definite 4xx. Block double clicks while a request is in flight.
- **Every figure needs its explanation.** Where the UI shows an amount with a tooltip, the API returns either the explanation string or the parts it is derived from (e.g. `principal`, `feePercent`, `fee`). See "Explanations" below.

## Endpoints

Legend: ✅ reuse from old contract as is · ✏️ reuse with changes · 🆕 new for this design.

### Public

| | Method | Path | Response | Notes |
|---|---|---|---|---|
| ✏️ | GET | `/products` | `Product[]` | Was `/product-summary` (one product). Now one entry per product: `id` (`salary` \| `digital`), `name`, `maxAmount`, `minAmount`, `tenorOptionsDays` or `repayment: "nextPayday"`, `pricing` (`feePercent`, `monthlyRatePercent`, `insurancePercent`, `lateFeePercent`), `requirements[]`. Feeds homepage hero, product cards, comparison table, calculator. |
| ✅ | GET | `/quote?product=&amount=&tenorMonths=` | `Quote` | Add `product`. Public so the homepage calculator can use it; or the calculator derives from `/products` pricing. Add `breakdown` (see Explanations). |
| ✅ | GET | `/branches` | `Branch[]` | |
| ✅ | GET | `/geocode?q=` | `GeocodeResult[]` | |
| 🆕 | GET | `/content/faqs?scope=public\|signedIn` | `Faq[]` | Or a CMS. |

### Auth (account number + OTP)

The old contract used user ID + password + soft token. **Replace** with:

| | Method | Path | Request | Response | Errors |
|---|---|---|---|---|---|
| 🆕 | POST | `/auth/otp` | `{ accountNumber }` (10 digits) | `{ challengeId, maskedPhone: "•••• 4821", expiresAt, resendAvailableAt }` | 404 `account_not_found`, 409 `no_phone_on_file`, 423 `paused` (`until`), 429 |
| 🆕 | POST | `/auth/otp/verify` | `{ challengeId, code }` | `Session` | 400 `wrong_code` (`attemptsLeft`), 410 `code_expired`, 423 `paused` (`until`) |
| ✅ | POST | `/auth/keepalive` | none | `{ expiresAt }` | 401 |
| 🆕 | POST | `/auth/logout` | none | 204 | |

Server owns: OTP length, expiry, resend wait, tries, pause length, idle timeout. Return them so the UI doesn't hard-code timers.

### Customer, consent, pre-qual

| | Method | Path | Response | Notes |
|---|---|---|---|---|
| ✏️ | GET | `/me` | `Customer` | Add `firstName` (greeting), `initials`, `maskedAccount`, `maskedPhone`, `dob`, `maskedBvn`, `ninOnFile`, `employer`, `salaryAccount`. Read-only online. |
| 🆕 | GET | `/me/details/{field}/reveal` | `{ value }` | For the eye button on Confirm details; audited. Or return unmasked values only on this call. |
| ✏️ | GET | `/consents` | `ConsentState` | Was `{ given }` for one text version. Now per item: `items: [{ id: "eligibility" \| "bureau" \| "identity" \| "data" \| "terms", given, givenAt?, textVersion, title, body, ifNo }]`. Consent copy should come from here (versioned). |
| ✅ | POST | `/consents` | `{ saved }` | `ConsentRecord` with items, `textVersion`, `timestamp`. |
| 🆕 | DELETE | `/consents/{id}` | `ConsentState` | Withdraw. Return the consequence. |
| 🆕 | GET | `/prequal` | `Prequal` | **Only after `eligibility` consent** (403 `consent_required` otherwise). Per product: `available`, `limit`, `heldReason?` ("You already have a salary advance..."), `topUpAvailable?`. Replaces `/eligibility` + `/loan-terms`. |
| 🆕 | GET | `/credit-score` | `{ score, min: 300, max: 850, band, bands[], updatedAt, source }` | Fetched on reveal, not on page load. `bands[]` lets the explainer page stay API-driven. |

### Loans and servicing

| | Method | Path | Response | Notes |
|---|---|---|---|---|
| ✏️ | GET | `/loans` | `{ loans: Loan[], totals: { leftToRepay, dueNext30Days } }` | Was `/loan` (single). Multiple loans now. `Loan`: `id`, `reference`, `product`, `status` (`active`, `overdue`, `settled`), `amount`, `startedOn`, `endsOn`, `leftToRepay`, `nextPayment { date, amount, source }`, `paymentsMade`, `paymentsTotal`, `schedule[]`, `fees`, `lateFee?`, `topUp? { available, maxAmount }`. |
| 🆕 | GET | `/loans/{id}` | `Loan` + `documents[]` | |
| 🆕 | GET | `/loans/history` | `PastLoan[]` | Repaid loans for the Loan history card. |
| 🆕 | GET | `/payments?loanId=` | `Payment[]` | Payment history with `receiptUrl`. |
| 🆕 | GET | `/loans/{id}/payment-options` | `{ next, payOff, minOther, maxOther, accountBalance }` | |
| 🆕 | POST | `/payments` | `{ loanId, amount, otp }` → `Receipt` | Needs OTP challenge (reuse `/auth/otp` pattern with `purpose: "payment"`). |
| ✏️ | GET | `/loans/{id}/payoff-quote` | `EarlyRepaymentQuote` | Was `/loan/early-repayment`. |
| ✏️ | POST | `/loans/{id}/payoff` | `Receipt` | Needs OTP. |
| 🆕 | GET | `/loans/{id}/statement?format=pdf` | file / `{ url }` | Plus `POST .../statement/email`. |
| ❌ | | `/loan/extension`, `/loan/repayment-date` | | Not in the new design. Drop unless the bank asks. |

### Application

| | Method | Path | Response | Notes |
|---|---|---|---|---|
| ✏️ | GET | `/applications/current` | `Application` or 404 | Add `product`, `savedStep?`, `savedAt?`, `offerExpiresAt?`, `timeline[]` (for live status), `missing[]` (deferred). Status list: see below. |
| ✏️ | POST | `/applications` | `Application` | `{ product, requestedAmount, tenorMonths? , topUpOfLoanId? }`. 409 `application_in_progress`. |
| 🆕 | PUT | `/applications/{id}/draft` | 204 | Save and exit. |
| ✅ | DELETE | `/applications/{id}` | 204 | Cancel. |
| ✏️ | POST | `/identity-check` | `{ state }` | Only when the back end says ID is out of date (`Application.needs.identity`). |
| 🆕 | POST | `/applications/{id}/documents` | `{ documentId }` | Multipart. For D3 payslip and H missing details. Return accepted types and max size from the API. |
| 🆕 | POST | `/applications/{id}/submit` | `Application` | Moves from draft to checks. |
| ✏️ | GET | `/applications/{id}/offer` | `Offer` | Add `product`, `insurance`, `interest`, `totalCost`, `alternatives[]` (counter-offers), `topUp? { owedNow, newBalance, paymentsWas[], paymentsNow[] }`, `mandateAccount`. `rate` should be as shown (3% a month flat), not annualised, or send both. |
| ✅ | GET | `/agreement?offerId=` | `Agreement` | Keep `version`, `sections`, `downloadUrl`. GSI block only if the bank needs it separately. |
| ✏️ | POST | `/offers/{id}/accept` | `{ accepted }` | `{ alternativeId?, mandateAuthorised: true, acceptedAt, authentication: { method: "smsOtp", challengeId, code } }`. Was soft token. Evidence of acceptance (RFP 5.10). |
| 🆕 | POST | `/offers/{id}/decline` | 204 | "Not now" keeps it; this is an explicit no. |
| 🆕 | GET | `/applications/{id}/status` | `{ status, timeline[] }` | Processing screen. Poll every few seconds, or SSE/websocket if offered. |
| ✏️ | GET | `/applications/{id}/decision` | `Decision` | `outcome`: `approved`, `conditional`, `counterOffer`, `referred`, `declined`, `deferred`. Add `reasons[]` (plain language), `nextSteps[]`, `reapplyDate?`, `missing[]`. |
| ✅ | POST | `/applications/{id}/review` | `{ status: "reconsiderationRequested" }` | NDPA s.37 challenge. |
| ✅ | GET | `/disbursements/{applicationId}` | `Disbursement` | |

Application status values (old contract, still fine): `inProgress`, `received`, `checkingDetails`, `actionNeeded`, `underReview`, `approvedWithConditions`, `offerReady`, `alternativeOffer`, `declined`, `reconsiderationRequested`, `settingUpRepayment`, `sendingMoney`, `disbursed`, `paymentDelayed`. **Add** `deferred` (waiting on details).

### Account, help

| | Method | Path | Notes |
|---|---|---|---|
| 🆕 | GET / POST | `/notifications`, `/notifications/read` | `unreadCount` for the bell dot. |
| 🆕 | GET / PUT | `/settings` | Notification toggles; `locked` flag for payment reminders while a loan is active. |
| 🆕 | POST | `/complaints` | `{ topic, loanId?, text, attachment?, replyChannel }` → `{ reference, timeline[] }`. Timelines from compliance. |

## Explanations (tooltip on every amount)

Pick one approach with the back end and stick to it:

- **A. Parts:** each money object carries its inputs, e.g. `{ amount: 30600000, parts: [{ label: "Advance", amount: 30000000 }, { label: "Fee (2%)", amount: 600000 }] }`. The UI writes the sentence. Preferred: testable and localisable.
- **B. Text:** each money object carries `explanation: string`. Simpler, but copy then lives in the back end.

Either way, a component must not render a ₦ figure without one.

## Gaps and questions for the back end

1. **Login** is completely different from the old contract (account number + SMS OTP, no password, no soft token). Needs new endpoints above, plus where OTP limits come from.
2. **Multiple products and multiple loans.** Old contract had one product and one loan. `/products`, `/loans`, `/prequal` are new.
3. **Consent per item** with versioned text, and withdrawal. Old contract had a single `given` flag.
4. **Pre-qual must be gated** by eligibility consent on the server (403 before consent), not just hidden in the UI.
5. **Credit score endpoint** doesn't exist in the old contract. Source (bureau vs internal), refresh frequency and whether showing it is allowed are open.
6. **Counter-offers / alternatives** (RFP 5.7) need an `alternatives[]` shape on the offer.
7. **Deferred decision** (RFP 5.9) needs a status and a `missing[]` list.
8. **Top-up** needs an offer shape with was/now payments and the "same end date" rule.
9. **Insurance** (1% credit life) is a placeholder; confirm whether it exists and how it's charged.
10. **Live status:** polling vs push, and the timeline step names.
11. **Payments and payoff** need an OTP challenge with a `purpose`; confirm the minimum online payment and how part payments are applied.
12. **Statements and receipts** as PDFs: URL lifetime, auth.
13. **Explanations** approach (A or B above).
14. **Rates format:** old `Offer.rate` is annual; design shows "3% a month, flat" and "2% one-off fee".
15. **Notifications, settings, complaints** endpoints are new.
16. **Idle timeout:** old contract said 10 min; design placeholder is 5 min + 30 s warning. Return it from the server.
