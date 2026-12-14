import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import ProfilePage from "@/app/(app)/profile/page";
import { setSession } from "@/api/client";
import { nav } from "@/test/router";
import { requests } from "@/test/scenario";
import { renderShell } from "@/test/render";

const logouts = () => requests().filter((r) => r === "POST /auth/logout");

describe("log out", () => {
  it("from the avatar menu calls POST /auth/logout once, even on a double click, then goes to /logged-out?reason=you", async () => {
    const user = userEvent.setup();
    renderShell();
    await user.click(await screen.findByRole("button", { name: /account menu/i }));
    await user.dblClick(screen.getByRole("menuitem", { name: "Log out" }));
    await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/logged-out?reason=you"));
    expect(logouts()).toHaveLength(1);
    expect(nav.push).toHaveBeenCalledTimes(1);
  });

  it("from the Profile page does the same", async () => {
    const user = userEvent.setup();
    renderShell(<ProfilePage />, { path: "/profile" });
    const main = within(screen.getByRole("main"));
    await user.dblClick(await main.findByRole("button", { name: "Log out" }));
    await waitFor(() => expect(nav.push).toHaveBeenCalledWith("/logged-out?reason=you"));
    expect(logouts()).toHaveLength(1);
  });

  it("clears the session token", async () => {
    const user = userEvent.setup();
    setSession("token-123");
    renderShell(<ProfilePage />, { path: "/profile" });
    await user.click(await within(screen.getByRole("main")).findByRole("button", { name: "Log out" }));
    await waitFor(() => expect(nav.push).toHaveBeenCalled());
    const { server } = await import("@/test/server");
    const { http, HttpResponse } = await import("msw");
    const { apiClient } = await import("@/api/client");
    let auth: string | null = "unset";
    server.use(http.get("/api/ping", ({ request }) => ((auth = request.headers.get("authorization")), HttpResponse.json({}))));
    await apiClient("/ping");
    expect(auth).toBeNull();
  });
});
