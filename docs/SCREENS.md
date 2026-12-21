# Screens, states, scenarios and build order

Every screen in the flow prototype (`docs/design/prototype/index.html`), with its states, the scenarios that reach it, the reference images, and the API it needs. Screenshots are in `docs/design/screenshots/` as `<name>-mobile.png` and `<name>-desktop.png`. Canvas boards (HTML, static) are in `docs/design/canvases/`.

## Scenarios

The prototype toolbar has a Scenario menu. Use the same letters for MSW/mock fixtures so every test names a scenario.

| ID | Scenario | What it exercises |
|---|---|---|
| A | Active loan | One salary advance. Loans, detail, payment history, credit score, payments, statement, repay early, apply for a digital loan |
| B | Two loans | Salary advance + digital loan side by side, no switcher, merged upcoming payments |
| C | Application in progress | Home leads with live application status; "Apply for another loan" greys both products (no second application) |
| D | No loan → approved | Pre-qual blurred until consent → Apply → consent → loan → amount → details → offer → OTP → processing → money sent → Home with the new loan |
| D2 | Different offer | As D + identity step (ID out of date); processing returns a smaller amount (or longer length) on the same offer screen; accept again with OTP |
| D3 | Referred | As D + payslip upload; ends "under review"; Home tracks it |
| D4 | Declined | As D; salary advance unavailable (reason shown); ends in decline with reasons, next steps, Ask for a review |
| E | Login problems | Account not found (first number fails, second works), code expires, too many tries (paused), no phone on file |
| F | New to bank | Login → "Open an account" → hand-off to bank's account opening |
| G | Saved application | Home shows "Finish your application"; Continue resumes at the saved step; consent not asked again |
| H | Deferred | Processing stops at verification: couldn't verify details; what's missing; Home shows "Waiting on details"; Send missing details |
| J | Top-up | Digital loan card "You can borrow ₦X more" → Borrow more → amount → offer (was/now) → OTP → money sent; still one loan |
| K | Other loan type | Active salary advance; apply for a digital loan (salary greyed) → Home with two loans |

(Scenario I was merged into C on 2026-12-11.)

Simulate menu (any scenario): session timeout warning, error page, offline banner.

## Screen inventory

Legend: **Pub** = public (no session), **Auth** = needs session. "Shots" = screenshot file prefix.

### Public

| # | Screen | Route (suggested) | States | Scenarios | Shots / canvas | API |
|---|---|---|---|---|---|---|
| P1 | Homepage | `/` | split hero with photo; calculator; sticky CTA (mobile) | all | `01-homepage`, `canvases/homepage/*hero-a*` | `GET /products` |
| P2 | Product "How it works" | `/loans/[product]` | salary, digital | all | `02-how-it-works` | `GET /products` |
| P3 | Log in · account number | `/login` | empty, typing (counter), sending, not found | all, E | `03-login-account-number`, `canvases/login/*` | `POST /auth/otp` |
| P4 | Log in · one-time code | `/login/code` | entering, checking, wrong (tries left), expired, resend countdown | all, E | `04-login-one-time-code` | `POST /auth/otp/verify`, `POST /auth/otp` (resend) |
| P5 | No phone on file | `/login/no-phone` | | E | `05-login-no-phone` | |
| P6 | Paused (too many tries) | `/login/paused` | | E | `06-login-paused` | |
| P7 | Find your account number | `/login/account-number` | | all | `07-find-account-number` | |
| P8 | Open an account hand-off | `/open-account` | note + continue to bank flow | F | `08-open-account-handoff` | config URL |
| P9 | Help (public) | `/help` | FAQs, contact, complaints link | all | `55-help` | `GET /help/faqs` (or CMS) |
| P10 | Branch finder | `/branches` | list, search, near me, empty | all | `57-branch-finder` | `GET /branches`, `GET /geocode` |
| P11 | Terms / Privacy | `/terms`, `/privacy` | | all | `60-terms` | CMS |
| P12 | Logged out | `/logged-out` | by you / after timeout | all | `58-logged-out` | |
| P13 | Error page | `/error` | | Simulate | `59-error` | |

### Signed in: dashboard and loans

| # | Screen | Route | States | Scenarios | Shots / canvas | API |
|---|---|---|---|---|---|---|
| D1 | Home (dashboard) | `/home` | active loan; two loans; application in progress (live status); no loan + pre-qual blurred → loading → revealed; saved application; offer waiting; waiting on details; top-up available; apply-for-another card | A, B, C, D, G, H, J, K | `10`–`16`, `canvases/dashboard/*` | `GET /me`, `GET /loans`, `GET /applications/current`, `GET /consents`, `GET /prequal` (after consent), `GET /credit-score` (on reveal), `GET /loans/history` |
| D2 | Credit score card (component) | in D1 | blurred, revealing (count-up + marker), revealed, re-hidden after 10 s | all | `10`, `canvases/dashboard/*` | `GET /credit-score` |
| D3 | Understanding your score | `/score` | | all | `51-credit-score-explainer` | bands from API or config |
| D4 | Loans overview | `/loans` | one loan; two loans; no loans | A, B | `20-loans-overview-B`, `canvases/loans/loans-*` | `GET /loans` |
| D5 | Loan detail | `/loans/[id]` | salary; digital; overdue banner | A, B | `21-loan-detail-A`, `canvases/loans/loan-detail-*` | `GET /loans/{id}` |
| D6 | Payment history | `/loans/history` | filter chips, receipts, empty | A, B | `22-payment-history-B`, `canvases/loans/payment-history-*` | `GET /payments` |
| D7 | Statement | `/loans/[id]/statement` | view, download, email | A, B | `23-statement-A` | `GET /loans/{id}/statement` |
| D8 | Make a payment | `/loans/[id]/pay` → check → code → receipt | next / pay off / other amount; below minimum; insufficient balance | A, B, J, K | `24-make-payment-A` | `GET /loans/{id}/payment-options`, `POST /payments`, OTP |
| D9 | Repay early | `/loans/[id]/repay-early` | quote → check → code → receipt; loan closes | A, B | (via detail) | `GET /loans/{id}/payoff-quote`, `POST /loans/{id}/payoff` |
| D10 | Profile | `/profile` | mobile list (settings, help, log out); desktop page | all | `50-profile`, `canvases/dashboard/profile-mobile` | `GET /me` |
| D11 | Notifications | `/notifications` | unread dot, mark all read, empty | all | `52-notifications` | `GET /notifications`, `POST /notifications/read` |
| D12 | Settings | `/settings` | notification toggles (reminders locked on with a loan), contact details read-only, security | all | `53-settings` | `GET/PUT /settings` |
| D13 | Manage consents | `/settings/consents` | each consent with withdraw + consequence; mandate not withdrawable | all | `54-manage-consents` | `GET /consents`, `DELETE /consents/{id}` |
| D14 | Complaint | `/help/complaint` → received | topic, loan, text, file, reply channel → reference + timeline | all | `56-complaint` | `POST /complaints` |

### Signed in: application

| # | Screen | Route | States | Scenarios | Shots | API |
|---|---|---|---|---|---|---|
| A0 | Choose loan entry / already in progress | from Home | duplicate blocked | C | `12` | `GET /applications/current` |
| A1 | Consent | `/apply/consent` | Accept all, individual items, consequences; skipped if given | D, D2–D4, H | `30-apply-consent-D` | `GET/POST /consents` |
| A2 | Choose a loan | `/apply/product` | held product greyed with reason | D, K | `31-apply-choose-loan-D` | `GET /prequal` |
| A3 | Amount (and length) | `/apply/amount` | salary: amount only; digital: amount + 1/2/3 months; live quote; over limit | D, J, K | `32-apply-amount-D`, `43-topup-amount-J` | `GET /quote` |
| A4 | Confirm details | `/apply/details` | masked fields + eye (re-mask after 10 s / on leave) | D | `33-apply-confirm-details-D` | `GET /me/details` |
| A5 | Identity check | `/apply/identity` | BVN/NIN check | D2 | `34-apply-identity-D2` | `POST /identity-check` |
| A6 | Documents | `/apply/documents` | upload, replace, remove | D3 | `35-apply-documents-D3` | `POST /applications/{id}/documents` |
| A7 | Offer | `/apply/offer` | first offer; counter-offer options; top-up was/now; agreement expanded; mandate unticked → Accept disabled; Not now | D, D2, G, J, K | `36-offer-D` | `GET /applications/{id}/offer`, `GET /agreement` |
| A8 | Accept · one-time code | `/apply/accept` | same as login OTP states | D–K | `37-accept-one-time-code-D` | `POST /offers/{id}/accept` (with OTP) |
| A9 | Processing (live) | `/apply/processing` | timeline steps advance; ends in A10–A13 | D–K | `38-processing-D` | `GET /applications/{id}/status` (poll or SSE) |
| A10 | Approved · money sent | `/apply/done` | | D, D2, G, J, K | `39-money-sent-D` | `GET /disbursements/{id}` |
| A11 | Referred | `/apply/decision` | under review | D3 | `41-referred-D3` | `GET /applications/{id}/decision` |
| A12 | Declined | `/apply/decision` | reasons, next steps, reapply date, Ask for a review | D4 | `40-declined-D4` | same + `POST /applications/{id}/review` |
| A13 | Deferred | `/apply/deferred` | what's missing, next steps; Send missing details | H | `42-deferred-H` | `POST /applications/{id}/documents` |
| A14 | Application status | `/application` | live timeline | C, D3 | `25-application-status-C` | `GET /applications/current` |
| A15 | Save and exit | any apply step | Home shows "Finish your application" | G | `14` | `PUT /applications/{id}/draft` |

### Global

- Session timeout warning dialog (30 s countdown, Stay signed in / Log out) → Logged out (timeout).
- Offline banner (dark green, no illustration).
- Toasts for saved/turned-down/payment states.
- Tooltip component used by every amount.

## Suggested build order (TDD, one PR per slice)

Each slice: write tests against the mock API scenario first, then build to match the screenshots at 375 and 1440.

1. **Foundation.** Next.js app, `tokens.css`, fonts (Figtree, Newsreader 500), lint/test setup (Vitest/Jest + Testing Library + MSW + Playwright), API client with typed fixtures for scenarios A–K, money/date formatting (kobo → ₦), `<Amount>` with required tooltip, `<Tooltip>`, `<Button>`, `<Card>`, `<Chip>`, `<Notice>`, 44px hit-area utility. Add a test that fails if a component renders a ₦ figure without a tooltip.
2. **App shell.** Top nav (desktop) / bottom nav (mobile), avatar menu, bell, log out, logo. "To be built" placeholder route.
3. **Login.** Account number → OTP, all error states (scenario E), new-to-bank hand-off (F), find account number. Session handling + idle timeout + logged out.
4. **Dashboard: active loan (A)** including payments card and loan history card.
5. **Credit score card** (blur/reveal/re-hide, segmented gauge, bands) + Understanding your score page.
6. **Dashboard: no loan (D)** with consent-gated pre-qual card, then **two loans (B)**, **application in progress (C)**, **saved application (G)**, **other loan type card (K)**.
7. **Loans:** overview, detail (incl. overdue), payment history.
8. **Application:** consent → choose loan → amount → confirm details → offer → OTP accept → processing → money sent (D).
9. **Application outcomes:** identity (D2) + counter-offer, documents + referred (D3), declined + ask for review (D4), deferred + send missing details (H), application status page.
10. **Top-up (J).**
11. **Servicing:** make a payment, repay early, statement.
12. **Account:** profile, notifications, settings, manage consents.
13. **Help:** help/FAQs, complaint flow, branch finder.
14. **Public homepage** with split hero and photo, comparison table, calculator, FAQs, footer; product "How it works" pages; terms/privacy. (Built late because it is mostly content, but it can move to slot 2 if stakeholders need a demo.)
15. **Global states:** timeout dialog, error page, offline banner; accessibility pass (axe), contrast check script, reduced motion.

Homepage and dashboard were the first designs signed off, so if a demo is due, do 1 → 2 → 14 → 3 → 4 → 5 → 6 instead.
