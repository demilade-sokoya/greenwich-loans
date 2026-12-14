const TZ = "Africa/Lagos";

/** Kobo (integer) to "₦1,234.50". Whole-naira values show no decimals. */
export function formatNaira(kobo: number): string {
  if (!Number.isInteger(kobo)) throw new RangeError(`formatNaira needs integer kobo, got ${kobo}`);
  const abs = Math.abs(kobo);
  const whole = new Intl.NumberFormat("en-US").format(Math.floor(abs / 100));
  const rem = abs % 100;
  return `${kobo < 0 ? "-" : ""}₦${whole}${rem ? `.${String(rem).padStart(2, "0")}` : ""}`;
}

function lagosParts(value: string | Date | number, options: Intl.DateTimeFormatOptions) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw new RangeError(`Not a date: ${String(value)}`);
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: TZ, ...options }).formatToParts(date);
  return Object.fromEntries(parts.map((p) => [p.type, p.value]));
}

/** "25 Dec 2026", in Lagos time. */
export function formatDate(value: string | Date): string {
  const p = lagosParts(value, { day: "numeric", month: "short", year: "numeric" });
  return `${p.day} ${p.month} ${p.year}`;
}

/** "25 Dec 2026, 12:30 AM", in Lagos time. */
export function formatDateTime(value: string | Date): string {
  const p = lagosParts(value, { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true });
  return `${p.day} ${p.month} ${p.year}, ${p.hour}:${p.minute} ${p.dayPeriod}`;
}

/** 2 -> "2%", 3 with { per: "month" } -> "3% a month". */
export function formatPercent(n: number, opts: { per?: string } = {}): string {
  return `${n}%${opts.per ? ` a ${opts.per}` : ""}`;
}
/** Seconds as m:ss, for countdowns. */
export const formatCountdown = (seconds: number): string => {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/** "Thursday, 10 December", in Lagos time. */
export function formatLongDate(value: string | Date | number): string {
  const p = lagosParts(value, { weekday: "long", day: "numeric", month: "long" });
  return `${p.weekday}, ${p.day} ${p.month}`;
}

/** The hour in Lagos, 0 to 23. */
export const lagosHour = (value: string | Date | number): number => Number(lagosParts(value, { hour: "numeric", hourCycle: "h23" }).hour);

/** "25 Dec", or "15 Jan 2027" when it isn't in the current Lagos year. */
export function formatShortDate(value: string, now: string | Date | number): string {
  const sameYear = lagosParts(value, { year: "numeric" }).year === lagosParts(new Date(now), { year: "numeric" }).year;
  return sameYear ? formatDate(value).replace(/ \d{4}$/, "") : formatDate(value);
}
