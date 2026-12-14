// The one place for small UI numbers (the no-hardcoded-figures guard allow-lists this file).
// None of these are money, dates or rates: those come from the API.
export const BREAKPOINTS = { tablet: 600, desktop: 960, wide: 1280 } as const;
export const TARGET_MIN_PX = 44;
export const TOOLTIP_GAP_PX = 8;
export const REQUEST_TIMEOUT_MS = 15000;
// Greeting boundaries in Lagos hours: before 12 is morning, before 17 afternoon, then evening.
export const GREETING_NOON_HOUR = 12;
export const GREETING_EVENING_HOUR = 17;
export const RECENT_PAYMENTS_SHOWN = 3;
export const MS_PER_SECOND = 1000;
export const SECONDS_PER_MINUTE = 60;
export const ACCOUNT_NUMBER_LENGTH = 10; // from the bank's account-number format, per CLAUDE.md rule 4
export const HIDE_SCORE_AFTER_MS = 10_000;
export const SCORE_COUNT_UP_MS = 1600;
