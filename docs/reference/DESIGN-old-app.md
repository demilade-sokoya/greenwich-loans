---
name: Greenwich Bank salary advances
description: A calm, plain loan app for existing bank customers, built on the GBL Plus design system: Greenwich green, pale green washes, light header with the logo, hairline panels.
colors:
  primary: "#145a3d"
  primary-hover: "#0f4630"
  ink: "#0b2b1e"
  ink-muted: "#4b5750"
  page: "#f3f5f0"
  sunken: "#f7f8f5"
  card: "#ffffff"
  brand-tint: "#eef7f1"
  brand-line: "#bfe5d0"
  control-border: "#7b857c"
  hairline: "#e3e6df"
  focus-ring: "#1b6e4a"
  destructive: "#b42318"
  error-wash: "#fef3f2"
  warning-ink: "#7a2e0e"
  warning-wash: "#fffaeb"
  success-ink: "#0f4630"
  success-wash: "#dcf2e5"
  info-ink: "#1b6e4a"
typography:
  display:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "2rem"
    fontWeight: 500
    lineHeight: 1.2
  headline:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "1.5rem"
    fontWeight: 500
    lineHeight: 1.2
  title:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "1.25rem"
    fontWeight: 500
    lineHeight: 1.5
  body:
    fontFamily: "Figtree, Segoe UI, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Figtree, Segoe UI, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  chip: "8px"
  control: "10px"
  card: "14px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  xxl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#ffffff"
    rounded: "{rounded.control}"
    padding: "0 24px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-secondary:
    backgroundColor: "{colors.sunken}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 24px"
    height: "44px"
  button-destructive:
    backgroundColor: "{colors.destructive}"
    textColor: "#ffffff"
    rounded: "{rounded.control}"
    padding: "0 24px"
    height: "44px"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "16px"
  key-figure:
    backgroundColor: "{colors.brand-tint}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "24px 16px"
  input:
    backgroundColor: "{colors.sunken}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "44px"
    padding: "0 12px"
---

# Design System: Greenwich Bank salary advances

**Source of truth:** the GBL Plus design system, https://claude.ai/artifact/FTA6bfrPDeFWVeZ4odGr8h (the staff app's system). This app adopts it for customers. Where the system conflicts with a hard rule of this project (WCAG 2.1 AA, 16px text, 44px targets, role tokens, copy in one file), the nearest compliant value is used and listed under "Deviations" below and in `docs/OPEN_QUESTIONS.md`. Staff-only parts (sidebar shell, receipts, mandate list, pager, environment bar, dark theme, charts, print) are not used.

## Overview

**Creative North Star: "The Honest Counter"**

A bank counter where every cost is laid out in plain view. The app speaks to existing Greenwich customers, mostly on a phone, who want to know what they can borrow and what it costs before they do anything. Surfaces are quiet: a flat warm-paper page, white panels with a hairline border and a faint shadow, and pale green washes where a figure must stand out. One green button carries the next step.

**Key Characteristics:**
- Greenwich green (#145a3d) is the one primary action, link and active mark. There is no lime.
- The key figure sits on a pale green wash panel, never a solid green block.
- A light header with the bank logo; the page heading is Newsreader.
- Panels are white with a 1px hairline and a faint two-layer shadow; borders do the structural work.
- Mobile first, 44px targets everywhere, a single narrow column that gains a summary panel on desktop.
- Headings in Newsreader, everything else in Figtree.

## Colors

### Primary
- **Greenwich green** (#145a3d): the primary button, links, active and done steps, checked controls. 8.2:1 on white. Hover #0f4630.
- **Ring green** (#1b6e4a): focus ring and the info status.

### Neutral
- **Ink** (#0b2b1e): all text. **Ink muted** (#4b5750): help text and labels (7.6:1 on white).
- **Page** (#f3f5f0): flat warm paper, no gradient. **Sunken** (#f7f8f5): inputs, secondary buttons, neutral chips. **Card** (#ffffff): panels, dialogs, focused fields.
- **Brand tint** (#eef7f1) and **Brand line** (#bfe5d0): wash panels (hero, key figure), selected options, hover on quiet buttons.
- **Control border** (#7b857c): control boundaries, 3:1 or better. **Hairline** (#e3e6df): panel borders and dividers, decorative only.

### Status
Error (#b42318 on #fef3f2), warning (#7a2e0e on #fffaeb), success (#0f4630 on #dcf2e5), info (#1b6e4a on #eef7f1) and neutral (#4b5750 on #f7f8f5), each with a line colour for its border. Always paired with an icon and a text label, never colour alone. Info is green here, not blue.

### Named Rules
**The One Wash Rule.** At most one wash panel (hero or key figure) leads a screen, and only where it has one figure the customer must not miss. Form screens use none.
**The Contrast Rule.** Every pair in `src/styles/tokens.css` is checked by `scripts/check-contrast.mjs`: 4.5:1 for text, 3:1 for control borders, focus rings and primary or destructive as non-text.

## Typography

**Headings:** Newsreader (serif), weight 500 only (the system's 600 would be a faux bold). Page titles carry -0.025em tracking.
**Everything else:** Figtree.

### Hierarchy
- **Display** (500, 2rem): page titles from 600px up; the figure in a wash panel is 2 to 2.25rem.
- **Headline** (500, 1.5rem): page titles on phones.
- **Title** (500, 1.25rem): panel headings.
- **Body, labels, buttons, chips** (400 to 600, 1rem): everything readable. The system uses 14px for these; this app keeps 16px.
- **Help** (400, 0.875rem): field hints and checkbox descriptions only. The system's 12px is not used.

### Named Rules
**The 16px Rule.** Anything the customer must read to proceed is at least 1rem. Only secondary hints drop to 0.875rem. Numerals are tabular everywhere.

## Layout

Single narrow column, 32rem wide and centred, 1rem side padding. From 960px a 20rem summary panel sits beside the column on the offer and review screens. Two public pages use a wider 64rem column from 960px: the front page and the branch finder. Breakpoints 600, 960 and 1280px. Spacing 4, 8, 12, 16, 24, 32px. A light 56px header carries the logo; a support footer links to Help and contact.

## Elevation & Depth

Borders first, shadow second. Panels and dialogs use `--shadow-card` (two faint green-black layers); the primary button uses `--shadow-button`. Nothing else lifts. The dialog is a bottom sheet below 600px, centred from 600px, over a 40% green-black overlay.

## Shapes

10px for buttons, inputs and notices, 14px for panels and dialogs, 8px for small chips, round for status chips and number markers. Selected option boxes use a 2px primary border and a filled radio.

## Components

### Buttons
10px corners, 44px minimum height and width, 600 weight, 16px.
- **Primary:** Greenwich green, white text, button shadow. One per screen.
- **Secondary:** Sunken fill, Ink text, control border.
- **Tertiary:** white fill, control border, green text, for minor tasks such as Check again.
- **Destructive:** red fill, white text, for irreversible actions.
- **Disabled:** Hairline fill, muted text, no shadow, `not-allowed` cursor. Disabled uses the native attribute (see Deviations).
- **Focus:** 2px ring in Ring green with a 2px offset.

### Panels
White, 14px, 1px Hairline border, card shadow, 16px padding, Newsreader 1.25rem heading.

### Wash panel (Hero, key figure)
Brand tint fill, Brand line border, Ink text, Ink muted label, Newsreader figure at 2 to 2.25rem.

### Inputs
Sunken fill, 1px control border, 10px corners, 44px height, white when focused. Label above (weight 500), hint below, error in red at 16px with a 2px red border.

### Notice
Tinted panel with line border, icon and text (`Notice`): error announces at once (`role="alert"`), the rest politely (`role="status"`).

### Stepper
Five application steps (consent, identity, your details, amount, review): a bar per step, a number or check circle and the name from 600px, "Step 2 of 5" above. Current step has `aria-current="step"`.

### Status chip
A pill with tinted background, line border, strong foreground, 16px icon and a text label.

### Header
Light header with the Greenwich Bank logo (`public/logo.png`, alt text is the bank name) and a hairline below. Favicon and apple-touch icon from the same source.

## Do's and Don'ts

### Do:
- **Do** keep every pair in `tokens.css` passing the contrast script.
- **Do** use Greenwich green for the one primary action and keep other buttons quieter.
- **Do** pair every status colour with an icon and a word.
- **Do** show selection with a border, a filled radio and weight, not colour alone.
- **Do** change the system's values in `tokens.css` only; components read role tokens.

### Don't:
- **Don't** use raw colour values in components.
- **Don't** use gradients, glows, blur or glass; the only shadows are the two tokens.
- **Don't** use text below 14px, or below 16px for anything the customer must read to proceed.
- **Don't** move copy out of `src/content/copy.ts` into components.
- **Don't** use the staff-only parts of the system in this customer app.

## Deviations from the GBL Plus system

| System value | This app | Why |
|---|---|---|
| Primary #145a3d, background #f3f5f0, ring #1b6e4a, etc. | Adopted as given | none |
| Body, label, button, badge, table and section labels 12 to 15px | 16px | project 16px text rule |
| Help text 12px | 14px | project 16px text rule (hints only) |
| Controls 36 to 40px high on desktop | 44px at every size | project 44px target rule |
| Headings Newsreader 600 | 500 | only 500 is shipped; avoids faux bold |
| Disabled via `aria-disabled` | native `disabled` | existing behaviour and tests; styling supports both |
| Button wording (verb plus object, "Go back"), money with two decimals, 24-hour dates, amount in words | Not adopted | owner decision: keep current copy and formats |
