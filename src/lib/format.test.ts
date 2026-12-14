import { describe, expect, it } from "vitest";
import { formatCountdown, formatDate, formatDateTime, formatLongDate, formatNaira, formatPercent, formatShortDate, lagosHour } from "./format";

describe("formatNaira", () => {
  it("formats whole naira with no decimals", () => {
    expect(formatNaira(30600000)).toBe("₦306,000");
  });
  it("shows two decimals when there are kobo", () => {
    expect(formatNaira(123450)).toBe("₦1,234.50");
    expect(formatNaira(5)).toBe("₦0.05");
  });
  it("formats zero", () => {
    expect(formatNaira(0)).toBe("₦0");
  });
  it("puts the minus sign before the ₦", () => {
    expect(formatNaira(-50000)).toBe("-₦500");
    expect(formatNaira(-123450)).toBe("-₦1,234.50");
  });
  it("rejects non-integer kobo", () => {
    expect(() => formatNaira(10.5)).toThrow();
    expect(() => formatNaira(Number.NaN)).toThrow();
  });
});

describe("dates are shown in Africa/Lagos time", () => {
  it("formatDate rolls over midnight in Lagos", () => {
    expect(formatDate("2026-12-24T23:30:00Z")).toBe("25 Dec 2026");
  });
  it("formatDate leaves a mid-day time on the same day", () => {
    expect(formatDate("2026-09-03T10:00:00Z")).toBe("3 Sep 2026");
  });
  it("formatDateTime includes the time", () => {
    expect(formatDateTime("2026-12-24T23:30:00Z")).toBe("25 Dec 2026, 12:30 AM");
    expect(formatDateTime("2026-12-25T13:05:00Z")).toBe("25 Dec 2026, 2:05 PM");
  });
});

describe("formatPercent", () => {
  it("formats a plain percentage", () => {
    expect(formatPercent(2)).toBe("2%");
  });
  it("adds the period", () => {
    expect(formatPercent(3, { per: "month" })).toBe("3% a month");
  });
});

describe("formatCountdown", () => {
  it("shows minutes and zero-padded seconds", () => {
    expect(formatCountdown(278)).toBe("4:38");
    expect(formatCountdown(45)).toBe("0:45");
    expect(formatCountdown(5)).toBe("0:05");
    expect(formatCountdown(0)).toBe("0:00");
  });
  it("never goes below zero", () => {
    expect(formatCountdown(-3)).toBe("0:00");
  });
});

describe("dashboard dates (Lagos)", () => {
  it("formatLongDate gives weekday, day and month", () => {
    expect(formatLongDate("2026-12-10T07:00:00Z")).toBe("Thursday, 10 December");
    expect(formatLongDate("2026-12-10T23:30:00Z")).toBe("Friday, 11 December"); // already tomorrow in Lagos
  });
  it("lagosHour is the hour in Lagos, 0 to 23", () => {
    expect(lagosHour("2026-12-10T07:00:00Z")).toBe(8);
    expect(lagosHour("2026-12-10T23:30:00Z")).toBe(0);
  });
  it("formatShortDate leaves the year out only when it is the current Lagos year", () => {
    const now = "2026-12-10T07:00:00Z";
    expect(formatShortDate("2026-12-25", now)).toBe("25 Dec");
    expect(formatShortDate("2027-01-15", now)).toBe("15 Jan 2027");
  });
});
