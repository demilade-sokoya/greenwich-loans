import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { axe } from "vitest-axe";
import { describe, expect, it } from "vitest";
import { requests } from "@/test/scenario";
import { renderShell } from "@/test/render";

describe("top bar", () => {
  it("shows the logo as a link to /home with an accessible name", () => {
    renderShell();
    const logo = screen.getByRole("link", { name: "Greenwich, go to Home" });
    expect(logo).toHaveAttribute("href", "/home");
    expect(logo.querySelector("img")).toHaveAttribute("src", expect.stringContaining("greenwich-logo.svg"));
  });

  it("has Home and Loans in the desktop nav and no Repayments tab anywhere", () => {
    renderShell();
    const main = screen.getByRole("navigation", { name: "Main" });
    expect(within(main).getAllByRole("link").map((a) => a.textContent)).toEqual(["Home", "Loans"]);
    expect(screen.queryByText(/repayments/i)).not.toBeInTheDocument();
  });
});

describe("bell", () => {
  it("shows an unread dot and the count in its name when the API says there are unread notifications", async () => {
    renderShell();
    const bell = await screen.findByRole("link", { name: "Notifications, 2 unread" });
    expect(bell).toHaveAttribute("href", "/notifications");
    expect(screen.getByTestId("unread-dot")).toBeInTheDocument();
  });

  it("shows no dot when unreadCount is 0", async () => {
    renderShell(undefined, { override: [http.get("/api/notifications", () => HttpResponse.json({ notifications: [], unreadCount: 0 }))] });
    await waitFor(() => expect(requests()).toContain("GET /notifications"));
    await new Promise((r) => setTimeout(r, 50));
    expect(screen.getByRole("link", { name: "Notifications" })).toBeInTheDocument();
    expect(screen.queryByTestId("unread-dot")).not.toBeInTheDocument();
  });

  it("takes the count from the API, not the code", async () => {
    renderShell(undefined, { override: [http.get("/api/notifications", () => HttpResponse.json({ notifications: [], unreadCount: 7 }))] });
    expect(await screen.findByRole("link", { name: "Notifications, 7 unread" })).toBeInTheDocument();
  });
});

describe("avatar menu", () => {
  const avatar = () => screen.findByRole("button", { name: /account menu/i });
  const itemNames = () => screen.getAllByRole("menuitem").map((i) => i.textContent);

  it("shows initials from GET /me", async () => {
    renderShell();
    expect(await avatar()).toHaveTextContent("TA");
  });

  it("is closed at first and opens with Enter, Space or ArrowDown, focusing the first item", async () => {
    const user = userEvent.setup();
    renderShell();
    const a = await avatar();
    expect(a).toHaveAttribute("aria-haspopup", "menu");
    expect(a).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    for (const key of ["{Enter}", " ", "{ArrowDown}"]) {
      a.focus();
      await user.keyboard(key);
      expect(screen.getByRole("menu")).toBeInTheDocument();
      expect(a).toHaveAttribute("aria-expanded", "true");
      expect(screen.getByRole("menuitem", { name: "Profile" })).toHaveFocus();
      await user.keyboard("{Escape}");
    }
  });

  it("lists Profile, Settings, Help and Log out", async () => {
    const user = userEvent.setup();
    renderShell();
    await user.click(await avatar());
    expect(itemNames()).toEqual(["Profile", "Settings", "Help", "Log out"]);
    expect(screen.getByRole("menuitem", { name: "Profile" })).toHaveAttribute("href", "/profile");
    expect(screen.getByRole("menuitem", { name: "Settings" })).toHaveAttribute("href", "/settings");
    expect(screen.getByRole("menuitem", { name: "Help" })).toHaveAttribute("href", "/help");
  });

  it("moves between items with the arrow keys, wrapping round", async () => {
    const user = userEvent.setup();
    renderShell();
    await user.click(await avatar());
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "Settings" })).toHaveFocus();
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "Log out" })).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "Profile" })).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(screen.getByRole("menuitem", { name: "Log out" })).toHaveFocus();
  });

  it("closes on Escape and returns focus to the avatar", async () => {
    const user = userEvent.setup();
    renderShell();
    const a = await avatar();
    await user.click(a);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(a).toHaveFocus();
  });

  it("closes when clicking outside", async () => {
    const user = userEvent.setup();
    renderShell();
    await user.click(await avatar());
    await user.click(document.body);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("has no axe violations open", async () => {
    const user = userEvent.setup();
    const { container } = renderShell();
    await user.click(await avatar());
    expect(await axe(container)).toHaveNoViolations();
  });
});
