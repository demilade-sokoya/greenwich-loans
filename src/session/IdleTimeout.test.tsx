import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { nav } from "@/test/router";
import { renderShell } from "@/test/render";
import { requests } from "@/test/scenario";
import { getSession } from "./store";

// Limits come from the Session response. These are test values, not app values.
const session = { idleTimeoutSeconds: 60, idleWarningSeconds: 20 };

beforeEach(() => vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] }));
afterEach(() => vi.useRealTimers());

const tick = (seconds: number) => act(() => void vi.advanceTimersByTime(seconds * 1000));
const dialog = () => screen.queryByRole("alertdialog");

describe("idle timeout", () => {
  it("shows nothing while the customer is active enough", () => {
    renderShell(undefined, { session });
    tick(39);
    expect(dialog()).not.toBeInTheDocument();
  });

  it("opens a dialog at idleTimeout minus warning, with a live countdown, announced", () => {
    renderShell(undefined, { session });
    tick(40);
    const d = dialog()!;
    expect(d).toHaveAttribute("aria-modal", "true");
    expect(d).toHaveAccessibleName(/still there/i);
    expect(within(d).getByRole("timer")).toHaveTextContent("0:20");
    tick(5);
    expect(within(d).getByRole("timer")).toHaveTextContent("0:15");
  });

  it("moves focus into the dialog and keeps it there (Tab and Shift+Tab wrap)", async () => {
    const user = userEvent.setup({ advanceTimers: (ms) => vi.advanceTimersByTime(ms) });
    renderShell(undefined, { session });
    tick(40);
    const stay = screen.getByRole("button", { name: "Stay signed in" });
    const out = screen.getByRole("button", { name: "Log out" });
    expect(stay).toHaveFocus();
    await user.tab();
    expect(out).toHaveFocus();
    await user.tab();
    expect(stay).toHaveFocus();
    await user.tab({ shift: true });
    expect(out).toHaveFocus();
  });

  it("Stay signed in calls POST /auth/keepalive, closes the dialog and restarts the timer", async () => {
    renderShell(undefined, { session });
    tick(40);
    screen.getByRole("button", { name: "Stay signed in" }).click();
    await waitFor(() => expect(requests()).toContain("POST /auth/keepalive"));
    await waitFor(() => expect(dialog()).not.toBeInTheDocument());
    tick(39);
    expect(dialog()).not.toBeInTheDocument();
    tick(2);
    expect(dialog()).toBeInTheDocument();
  });

  it("Log out in the dialog logs out", async () => {
    renderShell(undefined, { session });
    tick(40);
    screen.getByRole("button", { name: "Log out" }).click();
    await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/logged-out?reason=you"));
    expect(requests()).toContain("POST /auth/logout");
  });

  it("logs out at zero and goes to /logged-out?reason=timeout", async () => {
    renderShell(undefined, { session });
    tick(40);
    tick(20);
    await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/logged-out?reason=timeout"));
    expect(requests().filter((r) => r === "POST /auth/logout")).toHaveLength(1);
    expect(getSession()).toBeNull();
  });

  it.each(["pointerdown", "keydown", "scroll"])("%s activity resets the timer", (type) => {
    renderShell(undefined, { session });
    tick(30);
    act(() => void document.dispatchEvent(new Event(type, { bubbles: true })));
    tick(30);
    expect(dialog()).not.toBeInTheDocument();
    tick(11);
    expect(dialog()).toBeInTheDocument();
  });

  it("ignores activity once the warning is open (only Stay signed in extends the session)", async () => {
    renderShell(undefined, { session });
    tick(45);
    act(() => void document.dispatchEvent(new Event("pointerdown", { bubbles: true })));
    tick(15);
    await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/logged-out?reason=timeout"));
  });

  it("uses the limits from the Session response, so a different session gives a different schedule", () => {
    renderShell(undefined, { session: { idleTimeoutSeconds: 30, idleWarningSeconds: 10 } });
    tick(19);
    expect(dialog()).not.toBeInTheDocument();
    tick(2);
    expect(dialog()).toBeInTheDocument();
  });
});
