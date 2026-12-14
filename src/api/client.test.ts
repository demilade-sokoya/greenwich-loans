import { http, HttpResponse } from "msw";
import { afterEach, describe, expect, it, vi } from "vitest";
import { server } from "@/test/server";
import { ApiError, apiClient, setOnSessionExpired, setSession } from "./client";

afterEach(() => {
  setSession(null);
  setOnSessionExpired(() => {});
  vi.unstubAllEnvs();
});

describe("apiClient", () => {
  it("defaults to /api and parses JSON", async () => {
    server.use(http.get("/api/ping", () => HttpResponse.json({ ok: true })));
    expect(await apiClient("/ping")).toEqual({ ok: true });
  });

  it("uses NEXT_PUBLIC_API_BASE_URL when set", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "/v2");
    server.use(http.get("/v2/ping", () => HttpResponse.json({ v: 2 })));
    expect(await apiClient("/ping")).toEqual({ v: 2 });
  });

  it("sends the session as a Bearer token when present, and not otherwise", async () => {
    const seen: (string | null)[] = [];
    server.use(
      http.get("/api/who", ({ request }) => {
        seen.push(request.headers.get("authorization"));
        return HttpResponse.json({});
      }),
    );
    await apiClient("/who");
    setSession("abc123");
    await apiClient("/who");
    expect(seen).toEqual([null, "Bearer abc123"]);
  });

  it("turns error bodies into ApiError", async () => {
    server.use(
      http.get("/api/bad", () =>
        HttpResponse.json({ code: "wrong_code", message: "That code is wrong", attemptsLeft: 2 }, { status: 400 }),
      ),
    );
    const err = await apiClient("/bad").catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err).toMatchObject({ status: 400, code: "wrong_code", message: "That code is wrong" });
  });

  it("copes with an error that has no JSON body", async () => {
    server.use(http.get("/api/boom", () => new HttpResponse("oops", { status: 502 })));
    const err = await apiClient("/boom").catch((e) => e);
    expect(err).toMatchObject({ status: 502, code: "unknown" });
  });

  it("returns undefined for a 204", async () => {
    server.use(http.post("/api/auth/logout", () => new HttpResponse(null, { status: 204 })));
    expect(await apiClient("/auth/logout", { method: "POST" })).toBeUndefined();
  });

  it("calls onSessionExpired on a 401 session_expired, and still throws", async () => {
    const hook = vi.fn();
    setOnSessionExpired(hook);
    server.use(http.get("/api/me", () => HttpResponse.json({ code: "session_expired" }, { status: 401 })));
    await expect(apiClient("/me")).rejects.toMatchObject({ status: 401, code: "session_expired" });
    expect(hook).toHaveBeenCalledTimes(1);
  });

  it("does not call onSessionExpired for other errors", async () => {
    const hook = vi.fn();
    setOnSessionExpired(hook);
    server.use(http.get("/api/me", () => HttpResponse.json({ code: "forbidden" }, { status: 403 })));
    await apiClient("/me").catch(() => {});
    expect(hook).not.toHaveBeenCalled();
  });
});
