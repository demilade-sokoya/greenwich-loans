import { screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { apiClient } from "@/api/client";
import { fixtures } from "@/mocks/fixtures";
import { nav } from "@/test/router";
import { requests } from "@/test/scenario";
import { renderShell } from "@/test/render";
import { server } from "@/test/server";
import { endSession, getSession, safeNext, startSession } from "./store";

describe("session store", () => {
  it("starts a session, sends its id as the Bearer token, and ends it", async () => {
    let auth: string | null = null;
    server.use(http.get("/api/ping", ({ request }) => ((auth = request.headers.get("authorization")), HttpResponse.json({}))));
    expect(getSession()).toBeNull();
    startSession(fixtures.A.session);
    expect(getSession()?.sessionId).toBe(fixtures.A.session.sessionId);
    await apiClient("/ping");
    expect(auth).toBe(`Bearer ${fixtures.A.session.sessionId}`);
    endSession();
    expect(getSession()).toBeNull();
    await apiClient("/ping");
    expect(auth).toBeNull();
  });

  it("survives a reload of the tab (sessionStorage) but not a new tab", () => {
    startSession(fixtures.A.session);
    expect(sessionStorage.getItem("greenwich-session")).toContain(fixtures.A.session.sessionId);
    endSession();
    expect(sessionStorage.getItem("greenwich-session")).toBeNull();
  });
});

describe("safeNext", () => {
  it("allows in-app paths only", () => {
    expect(safeNext("/profile")).toBe("/profile");
    expect(safeNext("/loans/abc?x=1")).toBe("/loans/abc?x=1");
    for (const bad of ["//evil.example", "https://evil.example", "javascript:alert(1)", "profile", "", null, "/\\evil.example"]) {
      expect(safeNext(bad), String(bad)).toBeNull();
    }
  });
});

describe("signed-in routes", () => {
  it("redirect to /login?next=<path> with no session, and fetch nothing", async () => {
    renderShell(<p>Secret</p>, { path: "/profile", signedIn: false });
    await waitFor(() => expect(nav.replace).toHaveBeenCalledWith("/login?next=%2Fprofile"));
    expect(screen.queryByText("Secret")).not.toBeInTheDocument();
    expect(requests()).toEqual([]);
  });

  it("render normally with a session", async () => {
    renderShell(<p>Secret</p>, { path: "/profile" });
    expect(screen.getByText("Secret")).toBeInTheDocument();
    expect(nav.replace).not.toHaveBeenCalled();
  });

  it("send the customer to /login?next=<current path> on a 401 session_expired from any request", async () => {
    renderShell(<p>x</p>, {
      path: "/loans",
      override: [http.get("/api/notifications", () => HttpResponse.json({ code: "session_expired" }, { status: 401 }))],
    });
    await waitFor(() => expect(nav.replace).toHaveBeenCalledWith("/login?next=%2Floans"));
    expect(getSession()).toBeNull();
  });
});
