# Decisions log: Greenwich retail loans front end

Synthesised on 2026-12-14 from the project's decision memory and the RFP. Dates are when Demi decided. Anything marked **PLACEHOLDER** is not confirmed by the bank and must come from the API or a config, never hard-coded.

## 1. What we're building

- **Client:** Greenwich Bank Limited, Nigeria (BVN/NIN market). Real product; designs go through stakeholder approval.
- **Scope:** customer-facing web front end of a retail credit origination and servicing product. Mobile-first, scaled up to desktop web.
- **Products (RFP is the source of truth):** Salary advance and Digital (nano) loan. Individuals only, one portal. Corporate loans are on the back burner (no guidance yet). An earlier home/car/personal idea is superseded.
- **Users:** existing Greenwich customers with internet banking. They already have BVN, DOB, name, address, email etc. on file. New-to-bank people are handed off to the bank's existing account opening.
- **Core job:** apply for a loan, then manage it.
- **Stack:** Next.js or React, TDD. The old app in `greenwich-retail-loan-app/` (Vite + React + MSW) is reference only; we're starting over.

## 2. Standing build rules

1. **No hard-coded figures (2026-12-09).** Every amount, date, percentage, rate, limit and balance comes from an API. Values derived from API data are fine. This covers homepage product limits and calculator rates too.
2. **Tooltip on every amount.** Each figure has a hover/tap (i) tooltip that explains why it is that value (e.g. "₦300,000 + 2% fee"). The explanation text also comes from, or is derived from, API data.
3. **Consent first (2026-12-10).** No customer data is fetched for pre-qualification or the application before consent. See §5.
4. **Login is account number + OTP (2026-12-10).** No password. See §4.
5. **Mobile first.** Breakpoints 600 / 960 / 1280. Bottom nav on mobile, top nav on desktop.
6. **Palette and contrast.** Brand dark green #144733 for text/actions; lime #84CA23 only as a fill or accent, never text on white. WCAG 2.1 AA. See `src/styles/tokens.css`.
7. **Visual bans:** no side-tab borders (coloured left bars), gradients, glows, glassmorphism, emoji, bounce animations.
8. **Type:** Figtree body, Newsreader 500 headings and key figures. 16px for anything a customer must read; 14px only for hints/labels. Long-form text capped at 70ch.
9. **Targets:** 44px minimum. Small icons (tooltip (i), chips, inline links) keep their visual size with an invisible 44px hit area. The tooltip (i) is deliberately quiet (2026-12-14): about 13-14px, 1px #7A8A80 outline, turning dark green on hover/focus.
10. **Radii:** 8 chip, 10 control/notice, 14 card/panel/dialog, 999 pill, 50% round.
11. **Input text is explicitly #111** so typed values always show.
12. **Settings icon is a gear**, not a sun-like icon.
13. **The flow prototype is the master map.** Every screen in it should exist in the build. New unbuilt screens get a labelled "To be built" placeholder route so gaps stay visible.

## 3. Information architecture

- **Auth-first.** "Check what you can borrow" (hero CTA) and "Log in" both go to login. All applying and managing happens after login.
- **After login everyone lands on the Dashboard (Home).** The no-loan state is the main apply path.
- **Nav (2026-12-10, lead dev agreed):**
  - Desktop: top nav Home / Loans, bell, initials avatar with dropdown Profile, Settings, Help, Log out.
  - Mobile: bottom nav Home / Loans / Profile. No avatar in the top bar. Profile holds Settings, Help, Log out. Bell in both top bars.
  - Log out is one tap from anywhere.
- **No Repayments tab.** Upcoming payments live on the Loans overview, the schedule on the loan detail page, and a "Payment history" link opens a sub-page with receipts.
- **Multiple loans (2026-12-10):** a customer can hold a salary advance AND a digital loan at once. No loan switcher. Loans tab = overview of all loans (combined total left, next payment, due in next 30 days, one card per loan soonest-first, merged upcoming payments tagged by loan). Each card opens its own detail page.
- **One active loan per product** (rule unconfirmed by bank, used in the prototype).
- **One application at a time.** While an application is in progress, "Apply for another loan" shows both products greyed with "Application in progress".

## 4. Login (2026-12-10)

- Step 1: 10-digit account number with counter; Continue enabled at 10/10.
- Step 2: 6-box OTP sent to the phone on the account (masked •••• 4821), expiry timer, Resend disabled until the countdown ends, "Use a different account number" link, never-share warning. "Step X of 2" indicator.
- States: empty, sending code, account not found, no phone on file (go to a branch), entering code, checking, wrong code with tries left, code expired, too many tries (paused 30 min, call/branch).
- Desktop: split layout, form left, dark green panel right with step rows (Done/Now) and "Once you're in, you can" checklist. Mobile hides the panel.
- "Open an account" and "Forgot / find account number" hand off to the bank's existing flows.
- OPEN (security team): "trust this browser/device" step not included.
- Idle logout: 5 minutes with a 30 s warning (**PLACEHOLDER**, Demi confirmed as placeholder 2026-12-11).

## 5. Consent (2026-12-10, refined 2026-12-11)

- **Layer 1, dashboard pre-qual card:** blurred with a small consent prompt ("See what you could borrow", "Check my eligibility"). No pre-qual data is fetched until they consent. The blur sits over a placeholder, never over real figures.
- **Layer 2, consent page:** the first step after Apply. Five items, each with what happens if you say no:
  1. Check my Greenwich account data (eligibility)
  2. Check my credit record (bureau; recorded on the credit file)
  3. Confirm my identity with BVN or NIN
  4. Use and keep my application data
  5. Application terms
- An "Accept all" box at the top ticks every item and expands the summary; individual boxes stay visible.
- Consent already given isn't asked again (the step is skipped).
- The **repayment mandate** is separate and comes later, on the offer screen.
- Settings > Manage consents lets customers see and withdraw consents, with the consequence spelled out. The mandate can't be withdrawn online.

## 6. Application flow (2026-12-11)

Apply > Consent > Choose a loan > Amount (and length for digital) > Confirm details > [Identity check, only if out of date] > [Documents, only if needed] > **Offer** > Accept with OTP > Processing (live timeline) > outcome.

- **Confirm details:** prefilled from core banking, read-only online (corrections at a branch). Masked fields have an eye button; they re-mask on tap, after 10 s, or on leaving.
- **Offer screen** (replaces a separate review screen): amount, length, rate, fee/interest, credit life insurance, total cost, total to repay, repayment schedule (each with a tooltip); loan agreement (expandable + PDF download); repayment mandate tick box; "Accept offer" disabled until the mandate is ticked; "Not now" saves the offer until its expiry date.
- **Acceptance = 6-digit OTP to the registered phone** (same pattern as login). No PIN, no biometrics (changed 2026-12-11). Evidence of acceptance is recorded with timestamps (RFP 5.10).
- **Processing timeline:** Offer accepted > Checking your credit record > Verifying your salary and account > Final decision > Sending your money.
- **Outcomes (RFP 5.9):** Approved / money sent; Different offer (counter-offer shown on the same offer screen, accept again with OTP); Referred (under review, Home tracks it); Declined (reasons + next steps + Ask for a review); Deferred ("We couldn't verify some details", what's missing, next steps, Home shows "Waiting on details", Send missing details).
- **Save and exit** on any step; Home shows "Finish your application" and Continue resumes at the saved step.
- **Top-up (scenario J):** an ADDITION to the existing digital loan. Amount only (no tenor). Offer shows owe now + top-up + interest + insurance = new balance, same end date, remaining payments go up (was/now table). Existing mandate covers it. Home still shows one loan. Top-up limit = product limit minus what's owed, rounded down to ₦5,000 (**PLACEHOLDER rule**, should come from API).
- **Other type (scenario K):** active-loan customers see an "Apply for another loan" card; the held type is greyed with the reason.

## 7. Dashboard (Variant A, card stack, chosen 2026-12-10)

- Greeting + date. Main column: Your loan(s) / application card / no-loan empty state + pre-qual card + "Loans you can apply for"; Apply for another loan; Payments (upcoming, recent, "Payment history →"). Side column on desktop: Credit score, Loan history.
- Application-in-progress card shows live status (pending approval, under review, waiting on details...).
- Status badges sit under item titles on mobile, never squeezed beside them.
- Loan card title is the product name.

### Credit score card

- Tap-to-reveal blurred card that re-hides after 10 s (approved 2026-12-09).
- Gauge 300–850, semicircle, **segmented ring, one segment per band (5), rounded ends**, segments fill up to the score in their band colour (unfilled #D5E0D8). Marker is white with band-colour stroke. On reveal the number counts up and the marker moves along the arc. Band label under the number as a tinted chip.
- Bands: Poor 300–579, Fair 580–669, Good 670–739, Very good 740–799, Excellent 800–850. Colours in `src/styles/tokens.css`.
- Band list Excellent → Poor with tinted rows and a dot (no side bars), "your score" badge on the matching row, hidden while blurred.
- "Understanding your score" links to an explainer page.

## 8. Homepage (Variant A, chosen 2026-12-18)

- Split hero: text panel left with headline "A loan that works around your payday", CTA "Check what you can borrow" and Log in link (both go to login); photo right (`docs/design/illustrations/hero-photo.jpg`), stacked under the text on mobile; no product toggle in the hero. Small Log in link in the nav; sticky CTA bar on mobile. Variant B (text-only hero with toggle) is reference only.
- Sections: split hero with photo; products (salary advance, digital loan cards with illustrations; links "How salary advances work" / "See your salary advance limit", same for digital); comparison table "Salary advance or digital loan?" (Good for, You can get, You repay, It costs, You need); interactive repayment calculator (excludes insurance; its Salary advance / Digital loan toggle hugs its two options, which are equal width); what you need to apply; closing CTA band (dark green, rings); FAQs (each item has a right-aligned chevron that rotates when it opens, also on Help and product pages); support footer.
- No "decisions in minutes"/"instant" claims. Decision FAQ: on screen when we can, otherwise we tell you when, usually within [X hours].
- Design reference: Scotiabank "Scotia Plan Loan" page (structure only).

## 9. Loans screens

- Overview (above). Detail page: summary (left to repay, next payment, progress), actions Make a payment / Repay early (payoff quote before confirm) / Download statement / Get help, full schedule paid/due/overdue, details list with tooltips, documents. Overdue = error banner with late fee + Pay now.
- Payment history: past payments across all loans, newest first, filter chips, receipt PDF per row, empty state.
- Make a payment: next / pay off / other amount, balance check, OTP, receipt. Minimum online payment ₦1,000 (**PLACEHOLDER**).
- Repay early: quote > check > OTP > receipt; loan closes. No interest rebate on early payoff (**PLACEHOLDER**, open for credit team). Part payments spread over remaining instalments, same end date (**PLACEHOLDER**).
- Statement: view, download, email.

## 10. Other screens

Notifications (bell with unread dot, mark all read); Settings (notification toggles, payment reminders locked on while a loan is active, contact details view-only, consents link, security); Manage consents; Help (FAQs, contact, complaints; public version from footer); Complaints and disputes (topic, loan, text, file, reply channel > reference + timeline; CBN escalation placeholder; timelines in [brackets] until compliance confirms); Ask for a review; Send missing details; Branch finder; Find account number; Account opening hand-off; Logged out (manual / timeout); timeout warning; error page; offline banner; product "How it works" pages; Terms; Privacy.

## 11. Brand and imagery

- Colours confirmed 2026-12-14: #144733 / #84CA23 (older #295D3C / #87BC24 retired for UI).
- Logo and ring SVGs used **exactly as supplied**, no recolouring. Logo only on light surfaces.
- Rings placed: homepage hero (two outline rings in the corners of the text panel, never over the photo), closing CTA band, login side panel, site footer. Never on declined/deferred/error/offline.
- Illustrations (12 SVGs): flat line, no faces, 3px stroke on a 160 grid, dark green lines, one lime focal shape, lime-tint disc. Naira sign drawn as a path. Declined/deferred/error/offline are neutral grey with no rings. Illustration set not yet formally approved by Demi.
- Photos: marketing only (homepage hero, desktop login side panel, optional closing CTA band), never in dashboard or application. Theme: everyday Nigerian working life, calm, phone in hand.
- Interim design system: GBL Plus (staff app). Official brand doc pending from the brand team.

## 12. Placeholder figures used in designs (for mocks and tests ONLY)

These must live in mock API fixtures, never in components.

| Item | Placeholder |
|---|---|
| Salary advance limit | up to ₦500,000, one repayment on next payday (≤30 days) |
| Digital loan limit | up to ₦200,000, 30/60/90 days (1–3 months) |
| Salary advance price | 2% one-off fee |
| Digital loan price | 3% per month, flat |
| Credit life insurance | 1% one-off (**not confirmed**); excluded from homepage calculator |
| Late fee | 1% |
| Pre-qual limits | salary ₦450,000, digital ₦150,000 |
| Counter-offer | 60% of asked, or 90 days for digital |
| Sample active salary advance | ₦300,000 on 28 Nov 2026 + 2% = ₦306,000 repaid 25 Dec |
| Sample digital loan | ₦180,000 from 15 Oct 2026, 3 months → ₦65,400/month, total ₦196,200, ₦130,800 left |
| Two-loan totals | ₦436,800 left, ₦371,400 due in 30 days |

## 13. RFP key points that shape the UI

- 5.1 Existing and prospective customers; e-KYC with BVN/NIN; prefill from core banking; document upload; **real-time status tracking**; **consent capture**; duplicate application detection.
- 5.6 Decision outputs: credit score, max eligible amount, recommended tenor, decision, **rationale**, confidence.
- 5.7 Alternative amount/tenor offers when the request can't be met.
- 5.9 Decisions: auto approve, conditional, manual referral, auto decline, **deferred**. Human review and reconsideration of automated decisions.
- 5.10 Offer letter, agreement, disclosure of rates/fees/total repayment, schedule, **electronic acceptance**, direct debit/repayment mandate, **evidence of acceptance with timestamps and authentication records**.
- 5.11 Before disbursement: offer accepted, mandate established, beneficiary account verified, conditions met.
- 5.12 Servicing: balance, schedule, early repayment (part/full), top-up and renewal, statements, reminders, complaints and disputes.
- 10.0 NDPA 2023 s.37: customers can challenge automated decisions and get explanations; CBN consumer protection (transparent disclosure, complaints).

Full RFP text: `docs/reference/rfp-extract.txt`.

## 14. Open questions (for bank teams)

- Security: trust this device/browser step? OTP expiry and resend timings? Idle timeout length?
- Credit/product: early payoff interest discount; how part payments apply; insurance product and rate; one active loan per product; real pricing and limits.
- Compliance: complaint and review timelines; CBN escalation copy; consent text versions.
- Brand: updated logo/ring files in the new greens; official brand guide.
- Back end: final API shapes (see `docs/API_CONTRACT.md` gaps).
