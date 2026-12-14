import { http, HttpResponse, delay } from "msw";
import { describe, expect, it } from "vitest";
import { server } from "@/test/server";
import { postAction } from "./client";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function record(path: string, responses: Array<() => Response | Promise<Response>>) {
  const keys: (string | null)[] = [];
  let i = 0;
  server.use(
    http.post(path, ({ request }) => {
      keys.push(request.headers.get("idempotency-key"));
      return responses[Math.min(i++, responses.length - 1)]();
    }),
  );
  return keys;
}
const ok = () => HttpResponse.json({ saved: true });

describe("postAction", () => {
  it("sends an Idempotency-Key UUID and the JSON body", async () => {
    let body: unknown;
    server.use(
      http.post("/api/consents", async ({ request }) => {
        body = await request.json();
        expect(request.headers.get("idempotency-key")).toMatch(UUID);
        return HttpResponse.json({ saved: true });
      }),
    );
    await postAction("/consents", { items: ["eligibility"] });
    expect(body).toEqual({ items: ["eligibility"] });
  });

  it("reuses the key when retrying after a 5xx", async () => {
    const keys = record("/api/payments", [() => HttpResponse.json({ code: "oops" }, { status: 503 }), ok]);
    await expect(postAction("/payments", { amount: 1 })).rejects.toMatchObject({ status: 503 });
    await postAction("/payments", { amount: 1 });
    expect(keys).toHaveLength(2);
    expect(keys[0]).toMatch(UUID);
    expect(keys[1]).toBe(keys[0]);
  });

  it("reuses the key when retrying after a timeout", async () => {
    const keys = record("/api/payments", [
      async () => {
        await delay(300);
        return ok();
      },
      ok,
    ]);
    await expect(postAction("/payments", { amount: 1 }, { timeoutMs: 50 })).rejects.toMatchObject({ code: "timeout" });
    await postAction("/payments", { amount: 1 });
    expect(keys[1]).toBe(keys[0]);
  });

  it("uses a new key after a success", async () => {
    const keys = record("/api/payments", [ok]);
    await postAction("/payments", { amount: 1 });
    await postAction("/payments", { amount: 1 });
    expect(keys[1]).not.toBe(keys[0]);
  });

  it("uses a new key after a definite 4xx", async () => {
    const keys = record("/api/payments", [() => HttpResponse.json({ code: "insufficient_funds" }, { status: 422 }), ok]);
    await postAction("/payments", { amount: 1 }).catch(() => {});
    await postAction("/payments", { amount: 1 });
    expect(keys[1]).not.toBe(keys[0]);
  });

  it("uses a different key for a different request", async () => {
    const keys = record("/api/payments", [() => HttpResponse.json({ code: "oops" }, { status: 500 }), ok]);
    await postAction("/payments", { amount: 1 }).catch(() => {});
    await postAction("/payments", { amount: 2 });
    expect(keys[1]).not.toBe(keys[0]);
  });

  it("sends one request when the same action is fired twice while in flight", async () => {
    const keys = record("/api/payments", [
      async () => {
        await delay(50);
        return ok();
      },
    ]);
    await Promise.all([postAction("/payments", { amount: 1 }), postAction("/payments", { amount: 1 })]);
    expect(keys).toHaveLength(1);
  });
});
