# Slice prompts for Claude Code

Copy-paste prompts for every slice in the build order (`docs/SCREENS.md`, "Suggested build order"). Slices 1 to 5 are written out in full. Slices 6 to 15 follow the same shape with shorter test lists, because by then the patterns, helpers and fixtures exist.

Written 2026-12-14 from the hand-off pack as it stood that day. If `DECISIONS.md` or `SCREENS.md` change, they win over this file.

## How to use these

These are written for Claude Code in the Claude desktop app.

0. **Set up once.** In the desktop app, open the Code tab, choose the `greenwich-loans` folder (the Next.js app with this pack copied into its root) as the project, and start a new session. Claude Code reads `CLAUDE.md` on its own. It runs `npm`, `git` and the tests itself and asks before running commands, so approve those as they come up (or allow `npm` and `git` for the folder so it stops asking).
1. One slice per session. Start a new session in the same folder for each slice (or type `/clear`) so the context is clean.
2. Paste the prompt as it is. Each one points Claude Code back to the TDD loop and the acceptance checks below, so you don't need to repeat them.
3. Claude Code shows you the failing (red) run before it writes any implementation. Read it. If the tests fail for the wrong reason (a typo, bad config), they're not real tests yet.
4. Each slice ends with a commit on its own branch. Review the diff, then merge or open a PR yourself.
5. If a session runs long, tell it: "Stop at the next green, commit as `wip: slice N`, and write what's left to `docs/progress/slice-N.md`." Start the next session from that file.
6. To demo the signed-off designs first, run the slices in this order: 1, 2, 14, 3, 4, 5, 6.

---

## The TDD loop (every slice)

Every prompt says "follow the TDD loop". This is what it means. Claude Code reads this section from the file.

1. **Branch.** `git checkout -b slice/NN-name` from an up-to-date `main`.
2. **Read.** Read the files the prompt names (screenshots are PNGs, read them as images). Read the prototype source (`docs/design/prototype/index.html`) for exact copy and tooltip wording. Copy goes into the content module (`src/content/`), not into components.
3. **Test list.** Write the list of behaviours you'll test, grouped by screen and state, as a checklist at the top of your reply. Each item names its scenario letter.
4. **Red.** Write the tests for the whole list: unit tests for pure logic, component tests with React Testing Library and `@testing-library/user-event`, the API mocked with MSW via `scenario('X')`, and a Playwright spec for the slice's happy path at 375 and 1440 wide with an axe check. Don't write any implementation yet, apart from empty exports or route stubs so the files compile.
5. **Prove red.** Run the new tests. Show me the summary. Every new test must fail on an assertion (expected text missing, wrong role, request not made), not on a syntax error or broken config. Fix any test that fails for the wrong reason, or passes already, before going on.
6. **Green.** Write the least code that makes the tests pass, one test or small group at a time. Re-run only what's failing while you work.
7. **Refactor.** Tidy names, pull out shared pieces, move copy into the content module, remove duplication. Tests stay green after every change.
8. **Full check.** Run `npm run typecheck`, `npm run lint`, `npm test` and `npm run e2e -- <this slice's spec>`. All green.
9. **Acceptance.** Go through the acceptance checks below and tick each one in your reply, with how you checked it. Compare the running page with the screenshots at 375 and 1440, and list any visible differences you couldn't close.
10. **Commit.** `git add -A && git commit` with the message the prompt gives. Don't push.

Rules while working:

- Never change a test to make it pass unless the test is wrong. If it is, say why in your reply.
- Never skip, `.only`, or `.todo` a test to get green.
- If a decision in `docs/DECISIONS.md` blocks you or seems wrong, stop and ask me. Don't decide it yourself.
- If the API contract doesn't cover something, add it to the mock and the types, mark it `// PROPOSED` and list it in your final reply so I can pass it to the back end.

## Acceptance checks (every slice)

- [ ] **No hard-coded figures.** Every amount, date, percentage, rate, limit, count and timer comes from the API (via fixtures in tests). The `no-hardcoded-figures` test from slice 1 passes.
- [ ] **Tooltip on every amount.** Every ₦ figure renders through `<Amount>` with an explanation. The `expectEveryAmountExplained()` helper passes on every page test in the slice.
- [ ] **Consent first.** No request to `/prequal` or application data before consent. Tests assert this with the MSW request log where relevant.
- [ ] **Accessibility.** axe passes in component tests and Playwright. Every control has an accessible name, focus is visible, keyboard order is logical, and status changes are announced (`role="status"` or `role="alert"`).
- [ ] **Targets.** Every interactive element is at least 44×44px (the Playwright helper measures it at 375).
- [ ] **Mobile and desktop.** Playwright runs at 375 and 1440. The layout matches the screenshots at both widths. Base styles are for 375 and `min-width` media queries at 600, 960 and 1280.
- [ ] **Tokens only.** No raw hex values outside `src/styles/tokens.css`. Lime is never text or a thin line on white.
- [ ] **Type.** Figtree for body, Newsreader 500 for headings and key figures, 16px for anything the customer must read, tabular numerals on figures, long text capped at 70ch.
- [ ] **Copy** comes from the content module and matches the prototype wording. Bank-unconfirmed values stay in `[brackets]`.
- [ ] **Reduced motion** is respected for anything that animates.
- [ ] **No dead links.** Anything linking to an unbuilt screen goes to its "To be built" placeholder route.

---

## Slice 1: Foundation

```
Build slice 1 (Foundation) from docs/SCREENS.md. Follow "The TDD loop" and "Acceptance checks" in docs/PROMPTS.md exactly. Branch: slice/01-foundation.

Read first: CLAUDE.md, docs/DECISIONS.md (sections 2, 11 and 12), docs/API_CONTRACT.md (Conventions, Explanations, and the full endpoint list), src/styles/tokens.css, and the screenshots 10-home-A-active-loan-mobile.png and 10-home-A-active-loan-desktop.png for the look of cards, chips, buttons, notices and the (i) tooltip icon. Read the prototype source (docs/design/prototype/index.html) for how tooltips are worded and how the (i) icon behaves.

Set up the tooling before writing tests (this part is config, not behaviour, so it doesn't need a failing test first):
- Vitest + jsdom + @testing-library/react + @testing-library/user-event + @testing-library/jest-dom + vitest-axe.
- MSW v2: msw/node server started in the Vitest setup file (onUnhandledRequest: "error"), and a browser worker for `npm run dev` when NEXT_PUBLIC_API_MOCKING=enabled. A `?scenario=X` query param (or a small dev-only toolbar) picks the scenario in the browser.
- Playwright with two projects, mobile (375×812) and desktop (1440×900), plus @axe-core/playwright. The dev server runs with mocks on.
- Scripts: dev, build, typecheck, lint, test, test:watch, e2e.
- Fonts with next/font: Figtree (400, 500, 600, 700) for body and Newsreader 500 for headings, wired to the font variables in tokens.css. Import tokens.css in the root layout.
- A dev-only route /dev/kitchen-sink that renders every foundation component in every state. Playwright and axe run against it. It must 404 in production builds.

Then write failing tests for these behaviours, and only then implement:

Money and dates (src/lib/format.ts), pure unit tests:
1. formatNaira(30600000) → "₦306,000". Whole-naira values show no decimals; values with kobo show two decimals, e.g. 123450 → "₦1,234.50". Zero → "₦0". Negative values get a minus sign before the ₦.
2. formatNaira rejects non-integers (kobo must be integers) with a thrown error.
3. formatDate shows dates in Africa/Lagos time: "2026-12-24T23:30:00Z" → "25 Dec 2026". formatDateTime includes the time, e.g. "25 Dec 2026, 12:30 AM".
4. formatPercent from API numbers, e.g. 2 → "2%", 3 with { per: "month" } → "3% a month".

Explanations (src/lib/explain.ts):
5. explain(parts) builds the tooltip sentence from API parts, e.g. [{label:"Advance", amount:30000000},{label:"Fee (2%)", amount:600000}] → "₦300,000 advance + ₦6,000 fee (2%)". A plain explanation string passes through unchanged. Empty parts throw.

Components (component tests, each with an axe check):
6. <Tooltip>: trigger is a button with an accessible name; opens on hover, on keyboard focus and on tap; closes on Escape, on blur and on tapping outside; content has role="tooltip" and is linked with aria-describedby. The (i) icon is quiet (control-border colour, dark green on hover/focus) and has an invisible 44px hit area.
7. <Amount kobo explanation>: renders the formatted figure with tabular numerals plus a Tooltip whose trigger is named "Why is this ₦306,000?" (or the prototype's wording). The `explanation` prop is required in TypeScript, and rendering without one throws in development and test.
8. <Button>: variants primary (dark green), secondary, and cta-on-dark (lime on dark green). A `loading` prop sets aria-busy, disables it and blocks double clicks. Works as a link via an `href` prop.
9. <Card>, <Chip> (status variants: active = lime fill with dark green text; error; neutral; pending), <Notice> (info uses role="status", error uses role="alert", error text #B42318 via token).
10. A `.hit44` utility (or <HitArea>) that gives small controls an invisible 44×44 target without changing their visual size.
11. usePrefersReducedMotion() hook returns true when the media query matches.

API layer (src/api/), tested with MSW:
12. apiClient uses NEXT_PUBLIC_API_BASE_URL (default /api), sends the session as Authorization: Bearer when present, parses JSON, and turns error bodies into ApiError { status, code, message }.
13. A 401 with code "session_expired" calls an onSessionExpired hook (wired up for real in slice 3).
14. postAction(path, body) sends an Idempotency-Key UUID; retrying after a timeout or 5xx reuses the same key; a new call after success gets a new key.
15. Types in src/api/types.ts for every response in docs/API_CONTRACT.md, with money as kobo integers and every displayed money value carrying parts or an explanation (use approach A, "Parts", from the contract; note it as PROPOSED).

Mock fixtures (src/mocks/):
16. A fixture module per scenario: A, B, C, D, D2, D3, D4, E, F, G, H, J, K. Use the placeholder figures from DECISIONS.md section 12 (in kobo). Each fixture is typed against src/api/types.ts, so tsc catches drift.
17. A test helper `scenario('A')` that installs that scenario's handlers on the MSW server, and a `requests()` log so tests can assert which endpoints were or weren't called. A test proves every letter in SCREENS.md has a fixture.
18. Handlers follow the contract: /prequal returns 403 consent_required until eligibility consent is given in that scenario's state.

Guard rails (these are the tests that keep the standing rules true for the whole build):
19. no-hardcoded-figures.test.ts: scans src/ (excluding src/mocks, test files, src/lib/format.ts) and fails on "₦" or "NGN" in string or JSX literals, and on money- or date-looking numeric literals in components and content (allow-list small UI numbers like breakpoints in one named constant file).
20. no-raw-hex.test.ts: fails if any .css, .module.css or .tsx file outside src/styles/tokens.css contains a hex colour.
21. A test helper expectEveryAmountExplained(container) that finds every text node containing "₦" and fails unless it sits inside an <Amount> with a tooltip. Prove it works with one test that renders a bare "₦500" (expected to fail inside the test) and one that renders <Amount> (passes).
22. Playwright: /dev/kitchen-sink passes axe at 375 and 1440, and every button, link and input on it measures at least 44×44.

Acceptance: everything in "Acceptance checks". The kitchen sink at 375 and 1440 should look like the cards, chips, buttons and tooltips in the screenshots.

Commit message: "slice 1: foundation (tooling, tokens, fonts, format, Amount/Tooltip, API client, scenario fixtures, guard tests)"
```

## Slice 2: App shell

```
Build slice 2 (App shell) from docs/SCREENS.md. Follow "The TDD loop" and "Acceptance checks" in docs/PROMPTS.md exactly. Branch: slice/02-app-shell.

Read first: CLAUDE.md (rule 5), docs/DECISIONS.md section 3 (Information architecture), the screenshots 10-home-A-active-loan-mobile.png, 10-home-A-active-loan-desktop.png, 50-profile-mobile.png, 50-profile-desktop.png, 52-notifications-mobile.png, and the canvas docs/design/canvases/dashboard/profile-mobile.html. Logo: docs/design/brand/greenwich-logo.svg, used exactly as supplied, only on light surfaces.

What this slice covers:
- A signed-in layout (Next.js route group, e.g. app/(app)/layout.tsx) used by every signed-in screen, and a public layout for public pages.
- Desktop (960 and up): top bar with logo (links to /home), nav Home and Loans, bell with unread dot, initials avatar that opens a menu with Profile, Settings, Help and Log out.
- Mobile (below 960): top bar with logo and bell, no avatar. Bottom nav Home / Loans / Profile. No Repayments tab anywhere.
- Log out: calls POST /auth/logout, clears the session and goes to /logged-out?reason=you (the page itself is a placeholder until slice 3).
- A route manifest (src/app/routeManifest.ts) listing every route in the SCREENS.md inventory, each marked built or not. Unbuilt routes render a <ToBeBuilt> placeholder showing the screen's name and its SCREENS.md id (e.g. "D5 Loan detail: to be built"), inside the right layout.
- Session for this slice can be a stub that always returns a signed-in customer from GET /me. Real session handling arrives in slice 3.

Write failing tests first:
1. Top bar shows the logo as a link to /home with an accessible name ("Greenwich, go to Home").
2. Nav items have aria-current="page" on the active route only (Home on /home, Loans on /loans and /loans/[id]).
3. Bell shows an unread dot only when GET /notifications returns unreadCount > 0; its accessible name includes the count ("Notifications, 2 unread"). The count comes from the API.
4. Avatar shows initials from GET /me (scenario A). It's a menu button: Enter/Space/ArrowDown opens it, arrow keys move between items, Escape closes and returns focus to the avatar, clicking outside closes it. Items: Profile, Settings, Help, Log out.
5. Log out from the avatar menu and from the Profile page calls POST /auth/logout once (assert with requests()), even on a double click, and lands on /logged-out?reason=you.
6. Mobile Profile page (/profile) lists Settings, Help and Log out (details of the profile page come in slice 12; build the list and links now).
7. Every route in the route manifest renders either its page or <ToBeBuilt> without errors (one parametrised test). Every nav and menu link points to a route in the manifest.
8. Skip link "Skip to main content" is the first focusable element and moves focus to <main>.
9. Playwright at 375: bottom nav visible, top nav and avatar hidden, bottom nav items at least 44px tall, page content not hidden behind the bottom nav (last element scrolls fully into view). At 1440: top nav and avatar visible, bottom nav hidden. axe passes on /home (placeholder content) at both widths.

Acceptance: everything in "Acceptance checks", and the shell matches the screenshot chrome (top bar, bottom nav, avatar menu) at 375 and 1440.

Commit message: "slice 2: app shell (top/bottom nav, avatar menu, bell, log out, To be built placeholders)"
```

## Slice 3: Login

```
Build slice 3 (Login) from docs/SCREENS.md, screens P3 to P8 and P12, plus session handling and the idle timeout. Follow "The TDD loop" and "Acceptance checks" in docs/PROMPTS.md exactly. Branch: slice/03-login.

Read first: CLAUDE.md (rule 4), docs/DECISIONS.md section 4 (Login) and section 3 (auth-first, everyone lands on Home), docs/API_CONTRACT.md "Auth (account number + OTP)", gap 16 (idle timeout). Screenshots: 03-login-account-number, 04-login-one-time-code, 05-login-no-phone, 06-login-paused, 07-find-account-number, 08-open-account-handoff, 58-logged-out (all -mobile and -desktop). Canvases: every file in docs/design/canvases/login/ (account-number, sending-code, account-not-found, no-phone-on-file, one-time-code, checking-code, wrong-code, code-expired, too-many-tries). Brand rings for the desktop side panel: docs/design/brand/ring-*.svg. Read the prototype source for the exact copy of each state.

Scenarios: E (login problems: account not found then success, code expires, too many tries, no phone on file), F (new to bank), and the plain success path in A.

Write failing tests first:

Account number (/login):
1. Label above, hint below, digits only (letters and spaces are ignored), max 10, numeric keyboard (inputMode="numeric"), live counter "7 of 10" announced politely. Continue is disabled until exactly 10 digits.
2. Continue posts { accountNumber } to /auth/otp once (blocked while sending, button shows the sending state) and goes to /login/code.
3. 404 account_not_found shows the inline error in red at 16px, linked to the input with aria-describedby, focus stays in the input; correcting the number and continuing works (scenario E: first number fails, second works).
4. 409 no_phone_on_file goes to /login/no-phone. 423 paused goes to /login/paused showing the "until" time in Lagos time from the API.
5. Links: "Find your account number" → /login/account-number; "Open an account" → /open-account (scenario F), which explains the hand-off and continues to the bank's account opening URL from config (not hard-coded in the component).
6. "Step 1 of 2" indicator.

One-time code (/login/code):
7. Shows the masked phone from the API ("•••• 4821"), "Step 2 of 2", and the never-share warning.
8. Six boxes acting as one input: typing advances, Backspace on an empty box goes back, pasting "123456" fills all six, autocomplete="one-time-code", each box labelled ("Digit 1 of 6"), or one input styled as six boxes if that's more accessible. Code length comes from the API response if provided, otherwise from the challenge.
9. Completing the code posts { challengeId, code } to /auth/otp/verify automatically, shows "Checking your code", and on success stores the session and goes to /home (or to ?next= if present).
10. 400 wrong_code shows the error with tries left from attemptsLeft ("2 tries left"), clears the boxes and focuses the first.
11. Expiry countdown from expiresAt (fake timers). When it reaches zero the code-expired state shows. Resend is disabled until resendAvailableAt, with a countdown; Resend posts /auth/otp again and restarts both timers from the new response.
12. 410 code_expired shows the expired state; 423 paused goes to /login/paused.
13. "Use a different account number" goes back to /login with the field cleared.
14. Visiting /login/code with no challenge redirects to /login.

Session and timeout:
15. Signed-in routes redirect to /login?next=<path> with no session; after login the customer lands back on <path>.
16. A 401 session_expired from any request sends the customer to /login?next=<current path>.
17. Idle timeout and warning length come from the Session response (PROPOSED fields, e.g. idleTimeoutSeconds and warningSeconds; the scenario fixtures use 300 and 30). After idleTimeout minus warning with no activity, a dialog opens with a live countdown; "Stay signed in" calls POST /auth/keepalive and closes it; "Log out" logs out; reaching zero logs out and goes to /logged-out?reason=timeout. Activity (pointer, key, scroll) resets the timer. The dialog traps focus and is announced.
18. /logged-out shows the right message for reason=you and reason=timeout, with a "Log in again" button.

Layout:
19. Desktop: split layout, form left, dark green panel right with step rows (Done / Now) and the "Once you're in, you can" checklist, rings as supplied. Mobile hides the panel.
20. Playwright: scenario A happy path (number → code → /home) and each scenario E problem, at 375 and 1440, with axe on every state reached.

Acceptance: everything in "Acceptance checks". No timer, try count, code length or phone number is hard-coded. Each state matches its login canvas and screenshot at both widths.

Commit message: "slice 3: login (account number + OTP, error states E, new to bank F, session, idle timeout, logged out)"
```

## Slice 4: Dashboard, active loan (scenario A)

```
Build slice 4 (Dashboard: active loan, scenario A) from docs/SCREENS.md, screen D1 in the "active loan" state. Follow "The TDD loop" and "Acceptance checks" in docs/PROMPTS.md exactly. Branch: slice/04-dashboard-active-loan.

Read first: docs/DECISIONS.md section 7 (Dashboard Variant A, card stack) and section 3 (no Repayments tab; payments live on Loans), docs/API_CONTRACT.md (GET /me, GET /loans, GET /loans/history, GET /payments, Explanations). Screenshots: 10-home-A-active-loan-mobile.png and -desktop.png. Canvases: docs/design/canvases/dashboard/dashboard-a-mobile-active-loan.html and dashboard-a-desktop-active-loan.html. Prototype source for copy and tooltip wording on each figure.

Layout: greeting with the first name and today's date (Lagos), then a main column (Your loan card, Payments card) and, on desktop, a side column (Credit score card, Loan history card). On mobile it's one column in the order shown in the screenshot. The Credit score card is a placeholder slot in this slice (a blurred card with its heading); it's built in slice 5.

Write failing tests first (scenario A unless stated):
1. Greeting "Good morning, Tolu" style text uses firstName from GET /me and the time of day in Lagos (fake the clock: 08:00, 13:00, 19:00 Lagos). The date shows in Lagos time.
2. On load the page requests /me, /loans, /loans/history and /payments only. It does NOT request /prequal, /credit-score or /applications data beyond what's needed (assert with requests()). This guards the consent rule.
3. Your loan card: title is the product name from the API ("Salary advance"), an Active chip under the title (not beside it on mobile), left to repay, next payment date and amount, and progress (paymentsMade of paymentsTotal, with a progressbar role and accessible value). "View loan" goes to /loans/[id] (To be built placeholder for now).
4. Every ₦ figure on the page passes expectEveryAmountExplained(), and each tooltip's text matches the parts from the fixture (e.g. "₦300,000 advance + ₦6,000 fee (2%)").
5. Overdue: with a fixture variant where the loan status is overdue, the card shows the error chip and the late fee from the API with its explanation.
6. Payments card: upcoming payments soonest first and recent payments newest first, each with date, amount and the loan it belongs to; a "Payment history" link to /loans/history. Empty states use the empty-no-payments illustration and copy from the prototype.
7. Loan history card: repaid loans from /loans/history, newest first, each with product, amount and repaid date; empty state if none.
8. Loading: skeletons with aria-busy while data loads; no layout jump in the figures (reserve space). Error: if /loans fails, the loan card shows a calm error with "Try again" that refetches; the rest of the page still renders.
9. Headings form a proper outline (one h1, h2 per card).
10. Playwright: log in with scenario A and land on Home at 375 and 1440, axe passes, every target is 44px or more, and the side column sits beside the main column only at 960 and up.

Acceptance: everything in "Acceptance checks", and the page matches 10-home-A at 375 and 1440 apart from the credit score card (slice 5).

Commit message: "slice 4: dashboard active loan (A): greeting, loan card, payments, loan history"
```

## Slice 5: Credit score card and "Understanding your score"

```
Build slice 5 (Credit score card + Understanding your score page) from docs/SCREENS.md, components D2 and screen D3. Follow "The TDD loop" and "Acceptance checks" in docs/PROMPTS.md exactly. Branch: slice/05-credit-score.

Read first: docs/DECISIONS.md section 7 "Credit score card" (blur/reveal, 10 s re-hide, segmented gauge, bands, band list), CLAUDE.md rules 6 (band tokens; meaning never by colour alone) and 12 (reduced motion), docs/API_CONTRACT.md GET /credit-score and gap 5. Band tokens in src/styles/tokens.css (--band-*). Screenshots: 10-home-A-active-loan (score card in the side column on desktop, in the stack on mobile) and 51-credit-score-explainer, both widths. Canvases: docs/design/canvases/dashboard/dashboard-a-*-active-loan.html. Read the prototype source for the gauge drawing and the reveal copy ("Hides again 10 seconds after you reveal it.").

Write failing tests first:

Pure logic (unit tests):
1. bandFor(score, bands) returns the right band for each boundary: 300, 579, 580, 669, 670, 739, 740, 799, 800, 850, using bands from the API, not a hard-coded table.
2. segmentFills(score, bands) returns one fill fraction per band (0 to 1): full for bands below the score, partial for the score's band, empty above. E.g. 712 fills Poor and Fair fully and Good partly.
3. Arc geometry: pointOnArc(fraction) returns the marker position on the semicircle; 0 is the left end, 1 the right, 0.5 the top. Segments have small gaps and rounded ends.

Card behaviour (component tests):
4. On load the card is blurred over a placeholder (no real score in the DOM) and GET /credit-score has NOT been requested (assert with requests()).
5. "Show my score" (a real button, 44px) fetches /credit-score once, then shows the score, the band label as a tinted chip under the number, the updated date and source from the API.
6. Count-up and marker animation run on reveal (fake timers / mocked requestAnimationFrame); the final number equals the API score. With prefers-reduced-motion the final state shows immediately with no animation.
7. The gauge SVG has role="img" and an accessible name like "Credit score 712 out of 850, Good", with min and max from the API. The visible number and band label carry the meaning, not colour alone.
8. Band list from Excellent down to Poor with tinted rows and a dot (no side bars); a "Your score" badge on the matching row, hidden while blurred.
9. After 10 seconds revealed, the card re-blurs and focus stays sensible (on the Show button). Revealing again doesn't refetch within the same page view unless the data is stale (decide and test; say which you chose).
10. Errors: if /credit-score fails, show a calm message with "Try again"; the blur stays.
11. "Understanding your score" link goes to /score.

Understanding your score page (/score):
12. Bands and their ranges render from the API bands[] (not hard-coded), with plain-language copy from the prototype, a back link to Home, and text capped at 70ch.

Playwright: on Home (scenario A) at 375 and 1440, reveal the score, check the gauge and band chip are visible, wait for re-hide, and run axe in both blurred and revealed states. Visit /score and run axe.

Acceptance: everything in "Acceptance checks". Gauge looks like the screenshot: 5 segments with rounded ends, filled in band colours up to the score, unfilled segments in --band-unfilled, white marker with a band-colour stroke.

Commit message: "slice 5: credit score card (blur/reveal/re-hide, segmented gauge) + Understanding your score"
```

---

## Slices 6 to 15

Same TDD loop and acceptance checks. The test lists are the behaviours that matter most; Claude Code should add to them, not trim them.

## Slice 6: Dashboard states D, B, C, G, K

```
Build slice 6 (the other dashboard states) from docs/SCREENS.md, screen D1 and A0. Follow "The TDD loop" and "Acceptance checks" in docs/PROMPTS.md exactly. Branch: slice/06-dashboard-states.

Read first: docs/DECISIONS.md sections 5 (Consent, layer 1), 6 (one application at a time, save and exit, other type) and 7. Screenshots: 11-home-B-two-loans, 12-home-C-application-in-progress, 13-home-D-no-loan-prequal-blurred, 14-home-G-saved-application, 16-home-K-other-loan-type (both widths). Canvases: dashboard/dashboard-a-*-no-loan, *-two-loans, *-application-in-progress, application-card-states.html. Illustration: docs/design/illustrations/empty-no-loan.svg.

Write failing tests first:
1. D, no loan: empty state with illustration and Apply CTA; pre-qual card is blurred over a placeholder and /prequal is NOT requested on load. "Check my eligibility" posts the eligibility consent, then fetches /prequal and reveals limits per product (each with a tooltip). A loading state shows between. If consent is already on file in the fixture, the card shows figures without asking.
2. D: "Loans you can apply for" lists products from the API with their limits once pre-qual is known; Apply goes to /apply/consent (To be built until slice 8).
3. B, two loans: two loan cards, soonest next payment first, no switcher; payments card merges upcoming payments tagged by loan.
4. C, application in progress: Home leads with the application card showing the live status from /applications/current and its timeline; "Apply for another loan" shows both products greyed with "Application in progress", not clickable, and the reason is readable by screen readers.
5. G, saved application: "Finish your application" card with the saved step and saved date from the API; Continue goes to that step's route.
6. K, other loan type: active salary advance plus an "Apply for another loan" card where salary advance is greyed with the heldReason from /prequal and digital loan is available.
7. Every page state passes expectEveryAmountExplained() and axe.
8. Playwright: D (consent then reveal), B, C, G, K at 375 and 1440.

Commit message: "slice 6: dashboard states (D consent-gated pre-qual, B two loans, C in progress, G saved, K other type)"
```

## Slice 7: Loans

```
Build slice 7 (Loans overview, loan detail incl. overdue, payment history) from docs/SCREENS.md, screens D4, D5, D6. Follow "The TDD loop" and "Acceptance checks" in docs/PROMPTS.md exactly. Branch: slice/07-loans.

Read first: docs/DECISIONS.md sections 3 (multiple loans, no switcher, no Repayments tab) and 9. Screenshots: 20-loans-overview-B, 21-loan-detail-A, 22-payment-history-B. Canvases: everything in docs/design/canvases/loans/.

Write failing tests first:
1. /loans (B): combined total left to repay, next payment, due in the next 30 days (all from /loans totals, each with a tooltip), one card per loan soonest first, merged upcoming payments tagged by loan, "Payment history" link. A: one loan. No loans: empty state with Apply CTA.
2. /loans/[id]: summary (left to repay, next payment, progress), actions Make a payment / Repay early / Download statement / Get help (unbuilt ones go to placeholders), full schedule with paid / due / overdue rows (status in text, not colour alone), details list with tooltips, documents. Unknown id shows a not-found state.
3. Overdue fixture: error banner with the late fee from the API and Pay now.
4. Salary advance detail shows a single repayment; digital loan detail shows monthly instalments.
5. /loans/history: payments across all loans newest first; filter chips (All / per loan) with aria-pressed; receipt link per row from receiptUrl; empty state with illustration.
6. Playwright: Home → Loans → a loan → back, and payment history filters, at 375 and 1440 with axe.

Commit message: "slice 7: loans overview, loan detail (incl. overdue), payment history"
```

## Slice 8: Application, happy path (D)

```
Build slice 8 (Application happy path, scenario D) from docs/SCREENS.md, screens A1, A2, A3, A4, A7, A8, A9, A10 and A15. Follow "The TDD loop" and "Acceptance checks" in docs/PROMPTS.md exactly. Branch: slice/08-application.

Read first: docs/DECISIONS.md sections 5 (Consent layer 2) and 6 (Application flow), docs/API_CONTRACT.md "Customer, consent, pre-qual" and "Application", RFP points in DECISIONS section 13 (5.10 evidence of acceptance). Screenshots: 30-apply-consent-D, 31-apply-choose-loan-D, 32-apply-amount-D, 33-apply-confirm-details-D, 36-offer-D, 37-accept-one-time-code-D, 38-processing-D, 39-money-sent-D. Illustration: approved.svg. Reuse the OTP input from slice 3.

Write failing tests first:
1. Consent (/apply/consent): five items from GET /consents (title, body, "if you say no"), "Accept all" ticks every item and expands the summary, individual boxes stay visible; Continue posts the record with textVersion and timestamp. Already-given consent skips this step (test both ways). No application data is fetched before consent.
2. Choose a loan: products from /prequal; a held product is greyed with its reason.
3. Amount: salary = amount only, digital = amount plus 1/2/3 months (options from the API); min/max from the API; live quote from /quote with debounce, every figure explained; over-limit error in red at 16px; Continue disabled while invalid.
4. Confirm details: prefilled from /me/details, read-only, "correct this at a branch" copy; masked fields with an eye button (aria-pressed, named "Show BVN"), re-masked on tap, after 10 s and on leaving the page.
5. Offer: amount, length, rate, fee/interest, insurance, total cost, total to repay and schedule, each with a tooltip from API parts; agreement expandable with PDF link; mandate checkbox unticked by default and "Accept offer" disabled until it's ticked; "Not now" saves the offer and shows its expiry date.
6. Accept with OTP: same states as login (wrong, expired, resend, paused); posts /offers/{id}/accept with mandateAuthorised, acceptedAt and the OTP authentication block, plus an Idempotency-Key; double submit is impossible.
7. Processing: timeline steps from /applications/{id}/status advance as polling returns new states (fake timers); announced politely; ends on money sent for D.
8. Money sent: amount, account and date from /disbursements; "Go to Home" shows the new loan.
9. Save and exit on every step: PUT draft, back to Home showing "Finish your application" (ties into G from slice 6).
10. Step indicator and back links on every step; refreshing a step keeps its data.
11. Playwright: the whole D journey from Home to money sent at 375 and 1440, with axe on every step.

Commit message: "slice 8: application happy path D (consent → product → amount → details → offer → OTP → processing → money sent)"
```

## Slice 9: Application outcomes

```
Build slice 9 (Application outcomes) from docs/SCREENS.md, screens A5, A6, A11, A12, A13, A14 and the counter-offer state of A7. Follow "The TDD loop" and "Acceptance checks" in docs/PROMPTS.md exactly. Branch: slice/09-application-outcomes.

Read first: docs/DECISIONS.md section 6 (Outcomes) and 13 (RFP 5.6, 5.7, 5.9, NDPA s.37). Screenshots: 34-apply-identity-D2, 35-apply-documents-D3, 41-referred-D3, 40-declined-D4, 42-deferred-H, 25-application-status-C. Illustrations: declined.svg, deferred.svg (neutral grey, no rings).

Write failing tests first:
1. D2: identity step appears only when Application.needs.identity is true; BVN/NIN check posts /identity-check and handles failure. Processing returns a counter-offer; the offer screen shows the alternative(s) from alternatives[] next to what was asked, and accepting needs the OTP again.
2. D3: documents step with upload, replace and remove; accepted types and max size from the API; errors for wrong type or too big; progress announced. Ends "under review"; Home tracks it (scenario C card).
3. D4: salary advance unavailable with its reason on Choose a loan; decline screen with reasons[], nextSteps[] and reapplyDate from the API; "Ask for a review" posts /applications/{id}/review once and shows the confirmation.
4. H: processing stops at verification; deferred screen lists missing[] and next steps; Home shows "Waiting on details"; "Send missing details" uploads and moves the application on.
5. /application (C, D3): live timeline from /applications/current.
6. No ring artwork on declined, deferred or error screens.
7. Playwright: D2, D3, D4 and H journeys at 375 and 1440 with axe.

Commit message: "slice 9: application outcomes (D2 identity + counter-offer, D3 documents + referred, D4 declined + review, H deferred, status page)"
```

## Slice 10: Top-up (J)

```
Build slice 10 (Top-up, scenario J) from docs/SCREENS.md (A3 and A7 top-up states). Follow "The TDD loop" and "Acceptance checks" in docs/PROMPTS.md exactly. Branch: slice/10-top-up.

Read first: docs/DECISIONS.md section 6 "Top-up (scenario J)". Screenshots: 15-home-J-topup-available, 43-topup-amount-J, plus 36-offer-D and 39-money-sent-D for the shared screens.

Write failing tests first:
1. Home (J): the digital loan card shows "You can borrow ₦X more" with X from loan.topUp.maxAmount (never computed with a hard-coded rounding rule) and its tooltip; "Borrow more" starts the top-up.
2. Amount: amount only, no length; max from the API; live quote.
3. Offer: owe now + top-up + interest + insurance = new balance (each explained), same end date, was/now payments table from topUp.paymentsWas and paymentsNow; existing mandate noted, no new mandate box.
4. OTP accept, processing, money sent reuse slice 8; Home still shows ONE digital loan with the new balance.
5. Playwright: the J journey at 375 and 1440 with axe.

Commit message: "slice 10: top-up (J)"
```

## Slice 11: Servicing

```
Build slice 11 (Make a payment, repay early, statement) from docs/SCREENS.md, screens D7, D8, D9. Follow "The TDD loop" and "Acceptance checks" in docs/PROMPTS.md exactly. Branch: slice/11-servicing.

Read first: docs/DECISIONS.md section 9, docs/API_CONTRACT.md "Loans and servicing" and gaps 11 and 12. Screenshots: 24-make-payment-A, 23-statement-A, 21-loan-detail-A.

Write failing tests first:
1. Make a payment: options next / pay off / other amount from /payment-options; other amount validated against minOther and maxOther from the API (below-minimum error); insufficient balance check using accountBalance; check screen; OTP with purpose "payment"; POST /payments with an Idempotency-Key; receipt with a download link.
2. Repay early: payoff quote from /payoff-quote with every figure explained; check; OTP; receipt; the loan shows as closed afterwards.
3. Statement: view, download (PDF URL from the API), email (POST with confirmation toast).
4. All three are reached from the loan detail page actions; the placeholders from slice 7 are replaced.
5. Playwright: pay next instalment and repay early in scenario A at 375 and 1440 with axe.

Commit message: "slice 11: servicing (make a payment, repay early, statement)"
```

## Slice 12: Account

```
Build slice 12 (Profile, notifications, settings, manage consents) from docs/SCREENS.md, screens D10 to D13. Follow "The TDD loop" and "Acceptance checks" in docs/PROMPTS.md exactly. Branch: slice/12-account.

Read first: docs/DECISIONS.md sections 3, 5 (Manage consents) and 10. Screenshots: 50-profile, 52-notifications, 53-settings, 54-manage-consents. Canvas: dashboard/profile-mobile.html. Illustration: empty-no-notifications.svg.

Write failing tests first:
1. Profile: details from /me (read-only), mobile list of Settings, Help, Log out; desktop page layout.
2. Notifications: list newest first with unread dots; "Mark all read" posts once and clears the bell dot from slice 2; empty state.
3. Settings: toggles saved with PUT /settings (optimistic, rolled back with an error on failure); payment reminders locked on while a loan is active (locked flag from the API, explained); contact details read-only; idle timeout length shown from the session data, not hard-coded; gear icon for Settings.
4. Manage consents: each consent from /consents with given date, Withdraw with the consequence spelled out and a confirm step; DELETE /consents/{id}; the repayment mandate shows as not withdrawable online.
5. Playwright: each page at 375 and 1440 with axe.

Commit message: "slice 12: account (profile, notifications, settings, manage consents)"
```

## Slice 13: Help

```
Build slice 13 (Help, complaints, branch finder) from docs/SCREENS.md, screens P9, P10, D14. Follow "The TDD loop" and "Acceptance checks" in docs/PROMPTS.md exactly. Branch: slice/13-help.

Read first: docs/DECISIONS.md section 10 and 8 (FAQ chevron behaviour). Screenshots: 55-help, 56-complaint, 57-branch-finder.

Write failing tests first:
1. Help (public and signed-in): FAQs from /content/faqs by scope as an accordion (button with aria-expanded, right-aligned chevron that rotates, reduced motion respected); contact options; complaints link.
2. Complaint: topic, loan (from /loans, optional), text with a character count, optional file (type and size limits from the API), reply channel; validation errors in red at 16px; POST /complaints with an Idempotency-Key; received page with reference and timeline from the response; timelines in [brackets] where the fixture marks them unconfirmed.
3. Branch finder: list from /branches, search via /geocode, "Near me" using geolocation (mocked; permission denied handled), empty state; distances derived from API coordinates.
4. Playwright: each page at 375 and 1440 with axe; submit a complaint end to end.

Commit message: "slice 13: help (FAQs, complaint flow, branch finder)"
```

## Slice 14: Public homepage and content pages

```
Build slice 14 (Public homepage, product "How it works" pages, terms, privacy) from docs/SCREENS.md, screens P1, P2, P11. Follow "The TDD loop" and "Acceptance checks" in docs/PROMPTS.md exactly. Branch: slice/14-homepage.

Read first: docs/DECISIONS.md section 8 (Homepage Variant B) and 11 (rings, illustrations). Screenshots: 01-homepage, 02-how-it-works, 60-terms (both widths). Canvases: docs/design/canvases/homepage/*hero-b* (Variant B is the chosen one; hero A is reference only). Illustrations: salary-advance.svg, digital-loan.svg, hero-ring.svg; brand rings. Read the prototype source for all homepage copy and the FAQ wording.

Write failing tests first:
1. Hero: text-only with a Salary advance / Digital loan toggle (radiogroup or tabs with correct roles and arrow-key support); the limit and repayment line come from /products for the selected product, each figure explained; the single CTA "Check what you can borrow" goes to /login; Log in link in the nav goes to /login.
2. Mobile sticky CTA bar appears after the hero scrolls out (Playwright at 375) and never covers focused content.
3. Product cards with illustrations and links to /loans/salary and /loans/digital and "See your … limit" (to /login).
4. Comparison table "Salary advance or digital loan?" is a real <table> with row headers; every figure from /products.
5. Calculator: product toggle (equal-width options that hug), amount within min/max from /products, length options for digital; results from /quote (or derived from /products pricing, decide and say which), every figure explained, insurance excluded and the note says so; results announced politely.
6. What you need to apply (requirements[] from /products), closing CTA band (dark green, rings as supplied), FAQs accordion from /content/faqs?scope=public, support footer.
7. No "instant" or "in minutes" wording anywhere (a test that scans the homepage text).
8. /loans/[product] pages and /terms, /privacy render from content/API.
9. Playwright at 375 and 1440 with axe; Lighthouse-style check that images have alt text or are aria-hidden when decorative.

Commit message: "slice 14: public homepage (Variant B), how-it-works pages, terms and privacy"
```

## Slice 15: Global states and final pass

```
Build slice 15 (Global states and the accessibility pass) from docs/SCREENS.md "Global" and P13. Follow "The TDD loop" and "Acceptance checks" in docs/PROMPTS.md exactly. Branch: slice/15-global-states.

Read first: CLAUDE.md rules 6, 9 and 12, docs/DECISIONS.md section 11. Screenshots: 59-error, 58-logged-out. Illustrations: error.svg, offline.svg (no rings). The prototype's Simulate menu shows the timeout warning, error page and offline banner.

Write failing tests first:
1. Error page and the Next.js error boundary: calm copy, "Try again" and "Go to Home", no stack traces shown; not-found page.
2. Offline banner: dark green, no illustration, appears on the browser offline event and goes on online, announced with role="status"; actions that need the network are disabled with an explanation while offline.
3. Toasts for saved, turned down and payment states: announced, dismissible, not covering the bottom nav, auto-dismiss time long enough to read and paused on hover/focus.
4. Timeout dialog from slice 3 re-checked against the screenshot and the Simulate behaviour.
5. A contrast check script (npm run check:contrast) that reads tokens.css and fails on any text/background pair below 4.5:1 or UI boundary below 3:1 that the components use. Wire it into npm test or CI.
6. A Playwright sweep that visits every built route in the route manifest at 375 and 1440, runs axe, measures 44px targets and checks no horizontal scroll at 375.
7. Reduced motion: with prefers-reduced-motion set in Playwright, no element animates (score count-up, chevrons, toasts).
8. Remove any "To be built" placeholders that are now built; list any that remain in your final reply.

Commit message: "slice 15: global states (error, offline, toasts) + accessibility, contrast and motion pass"
```
