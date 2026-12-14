# Greenwich retail loans: front end

Customer web app for Greenwich Bank (Nigeria) salary advances and digital loans. Existing customers log in, apply, accept an offer and manage their loans. Mobile first, scaled up to desktop. Built test-first in Next.js (React, TypeScript).

## Read before you build

- `docs/SCREENS.md`: every screen, its states, scenarios A–K, and the build order.
- `docs/PROMPTS.md`: the prompt for each slice, the TDD loop every slice follows, and the acceptance checks.
- `docs/DECISIONS.md`: what was decided and why. If code and this file disagree, this file wins; ask before changing a decision.
- `docs/API_CONTRACT.md`: proposed endpoints and the gaps. Build against MSW mocks with one fixture per scenario.
- `docs/design/screenshots/`: the target for each screen, `-mobile.png` and `-desktop.png`. Match these.
- `docs/design/prototype/index.html`: the clickable prototype and the master map of screens. Open it in a browser; the toolbar has Scenario, Device and Simulate menus. Read its source for copy and tooltip wording.
- `docs/design/canvases/`: static HTML boards for homepage, dashboard, loans and login. They reference `/_blob/...` images that won't load locally; use `docs/design/brand/` and `docs/design/illustrations/` instead.
- `src/styles/tokens.css`: the only place colours, type, radii and spacing are defined.

## Standing rules

1. **No hard-coded figures.** Every amount, date, percentage, rate, limit and balance comes from the API. Deriving values from API data is fine. This includes homepage limits and calculator rates. Placeholder numbers belong in mock fixtures and tests only, never in components or copy.
2. **A tooltip on every amount.** Every ₦ figure renders through `<Amount>`, which requires an explanation of why it is that value (from the API, or built from the parts the API returns). Keep a test that fails if a ₦ figure renders without one.
3. **Consent first.** Don't fetch pre-qualification or application data until the customer has consented. The dashboard pre-qual card is blurred over a placeholder, not over real figures. The consent page is the first apply step and is skipped if consent is already on file. The repayment mandate is separate, on the offer screen.
4. **OTP login.** Account number (10 digits) then a 6-digit code sent to the phone on the account. No password. Offer acceptance, payments and payoff use the same OTP pattern. Timers and try limits come from the API.
5. **Mobile first.** Write base styles for 375px, then add `min-width` breakpoints at 600, 960 and 1280. Mobile has a bottom nav (Home / Loans / Profile); desktop has a top nav (Home / Loans) with an avatar menu (Profile, Settings, Help, Log out). Log out is one tap from anywhere. No Repayments tab.
6. **Palette and contrast.** Use semantic tokens only (`--color-bg`, `--color-primary`, `--chip-*`, `--band-*`), never raw brand variables or raw hex in components. Dark mode is planned: never assume a light background.
   - Dark green `#144733` for text, headings, links, primary buttons, tooltips and the active nav.
   - Lime `#84CA23` only as a fill or accent: the Active chip (dark green text), avatar, gauge marker, CTA buttons on dark green, checkmarks on dark panels, rings and illustrations. Never use it as text or as thin lines on white (2.0:1).
   - Errors are `#B42318` on white or `#FEF3F2`.
   - Credit score bands have their own fill, tint and text tokens. Meaning is carried by the number and the label, never by colour alone.
   - Meet WCAG 2.1 AA: 4.5:1 for text and 3:1 for UI boundaries.
   - Use the logo and ring SVGs exactly as supplied. Don't recolour them, and only put the logo on light surfaces.
7. **No side tabs, gradients or glows.** That also rules out coloured left-border accents, glassmorphism or blur (apart from the privacy blur on the credit score and pre-qual cards), coloured shadows, emoji and bounce animations. Borders do the structural work.
8. **Type.** Figtree for body text, and Newsreader at weight 500 for headings and key figures. Anything a customer must read to proceed is 16px; only hints and labels drop to 14px. Long text is capped at 70ch, and numbers use tabular numerals.
9. **Targets.** Every interactive element is at least 44×44px. Small icons keep their size and get an invisible 44px hit area.
10. **Inputs.** Typed text is always `#111`. Labels go above, hints below, and errors are in red at 16px.
11. **Copy** is plain, calm and specific. Avoid "instant" or "in minutes" promises. Bank-unconfirmed values like timelines go in `[brackets]` until the bank confirms them.
12. **Respect `prefers-reduced-motion`.** The score count-up and marker animation are skipped when it is set.

## How we work

- **Test first:** red, green, refactor. Use Testing Library for components, MSW for the API, and Playwright for each scenario's happy path at 375 and 1440 widths. Add axe checks on every page.
- Each mock scenario is named by its letter (A, B, C, D, D2, D3, D4, E, F, G, H, J, K), so tests read like `scenario('D4')`.
- Keep money in kobo (integers) and format to ₦ at the edge. Show dates in Africa/Lagos time.
- Every POST that records a customer action sends an `Idempotency-Key`. Block double submits while a request is in flight.
- Keep copy in one content module, not scattered through components.
- Use one PR per slice from the build order in `docs/SCREENS.md`.
- When a screen links somewhere that isn't built yet, add a labelled "To be built" placeholder route rather than a dead link.
