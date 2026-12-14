# Hand-off pack: Greenwich retail loans

Everything Claude Code needs to build the front end locally, as of 2026-12-14. Claude Code can't open claude.ai links, so this pack holds copies of the files instead of links.

## How to use it

1. Create the repo (Next.js + TypeScript).
2. Copy the contents of this folder into the repo root. `CLAUDE.md`, `src/styles/tokens.css` and `docs/` land where they are referenced.
3. In the Claude desktop app, open the Code tab, pick the repo folder and start a session. Paste the slice 1 prompt from `docs/PROMPTS.md`, then one slice prompt per new session, committing after each.

## What's inside

```
CLAUDE.md                      standing rules for Claude Code (repo root)
src/styles/tokens.css          colours, credit score bands, type scale, radii, spacing, targets
docs/
  DECISIONS.md                 every decision so far, placeholders flagged, RFP key points, open questions
  SCREENS.md                   screen inventory, states, scenarios A–K, suggested build order
  PROMPTS.md                   copy-paste, test-first prompts for all 15 slices
  API_CONTRACT.md              proposed endpoints (reused, changed, new) and gaps for the back end
  design/
    prototype/index.html       clickable flow prototype (open in a browser; use the toolbar)
    screenshots/               92 PNGs: 46 screens x mobile + desktop, captured from the prototype
    canvases/                  static HTML boards: homepage, dashboard (variant A), loans, login
    illustrations/             12 SVGs + the illustration sheet
    brand/                     logo and ring SVGs, as supplied (don't recolour)
  reference/
    rfp-extract.txt            full RFP text
    API_CONTRACTS-old-app.md   the old app's contract, which the new one builds on
    DESIGN-old-app.md          the old app's design doc (superseded where DECISIONS.md differs)
```

## Notes

- Chosen variants: Homepage **B** (text hero with product toggle) and Dashboard **A** (card stack). The canvases folder also holds homepage hero A for reference only.
- The canvas boards load images from `/_blob/...` paths that only work on claude.ai. Use the SVGs in `design/brand` and `design/illustrations`.
- All figures in the screenshots are placeholders. The build takes every figure from the API.
- The illustration set and the 1% credit life insurance haven't been approved yet. See "Open questions" in `DECISIONS.md`.
