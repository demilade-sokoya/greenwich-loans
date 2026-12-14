import { http, HttpResponse, type RequestHandler } from "msw";
import type { ConsentId, ConsentRecord, ConsentState, OtpChallenge } from "@/api/types";
import { fixtures, type ScenarioId } from "./fixtures";

const err = (status: number, code: string, extra: Record<string, unknown> = {}) => HttpResponse.json({ code, ...extra }, { status });
const minutesFromNow = (m: number) => new Date(Date.now() + m * 60_000).toISOString();

/**
 * Handlers for one scenario, following docs/API_CONTRACT.md (PROPOSED).
 * Each call makes fresh state (consents given, OTP tries), so scenarios don't leak into each other.
 * Not yet mocked: payoff, statements, applications beyond /current, offers, status, decision,
 * disbursements, notifications, settings, complaints, branches, geocode, faqs. They arrive with their slices.
 */
export function createHandlers(id: ScenarioId): RequestHandler[] {
  const fx = fixtures[id];
  const base = process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api";
  const consents = structuredClone(fx.consents);
  const challenges = new Map<string, { left: number; locked: boolean }>();
  const eligibilityGiven = () => consents.find((c) => c.id === "eligibility")?.given === true;
  const at = (path: string) => `${base}${path}`;

  return [
    http.get(at("/products"), () => HttpResponse.json(fx.products)),
    http.get(at("/me"), () => HttpResponse.json(fx.customer)),

    http.post(at("/auth/otp"), async ({ request }) => {
      const { accountNumber } = (await request.json()) as { accountNumber?: string };
      if (!accountNumber || !/^\d{10}$/.test(accountNumber)) return err(400, "invalid_account_number");
      const { unknownAccounts, noPhoneAccounts } = fx.auth;
      if (unknownAccounts.includes("*") || unknownAccounts.includes(accountNumber)) return err(404, "account_not_found");
      if (noPhoneAccounts.includes(accountNumber)) return err(409, "no_phone_on_file");
      const challengeId = `challenge-${challenges.size + 1}`;
      const triesAllowed = 3;
      challenges.set(challengeId, { left: triesAllowed, locked: false });
      const body: OtpChallenge = {
        challengeId, maskedPhone: fx.customer.maskedPhone, codeLength: 6, triesAllowed,
        expiresAt: minutesFromNow(5), resendAvailableAt: minutesFromNow(0.5),
      };
      return HttpResponse.json(body);
    }),
    http.post(at("/auth/otp/verify"), async ({ request }) => {
      const { challengeId, code } = (await request.json()) as { challengeId: string; code: string };
      const challenge = challenges.get(challengeId);
      if (!challenge) return err(404, "challenge_not_found");
      if (challenge.locked) return err(423, "paused", { until: minutesFromNow(30), pauseMinutes: 30 });
      if (code === fx.auth.expiredCode) return err(410, "code_expired");
      if (code === fx.auth.correctCode) return HttpResponse.json(fx.session);
      challenge.left -= 1;
      if (challenge.left > 0) return err(400, "wrong_code", { attemptsLeft: challenge.left });
      challenge.locked = true;
      return err(423, "paused", { until: minutesFromNow(30), pauseMinutes: 30 });
    }),
    http.post(at("/auth/keepalive"), () => HttpResponse.json({ expiresAt: minutesFromNow(5) })),
    http.post(at("/auth/logout"), () => new HttpResponse(null, { status: 204 })),

    http.get(at("/consents"), () => HttpResponse.json({ items: consents } satisfies ConsentState)),
    http.post(at("/consents"), async ({ request }) => {
      const { items } = (await request.json()) as { items: ConsentId[] };
      const timestamp = new Date().toISOString();
      for (const c of consents) if (items.includes(c.id)) Object.assign(c, { given: true, givenAt: timestamp });
      return HttpResponse.json({ saved: true, items, textVersion: consents[0].textVersion, timestamp } satisfies ConsentRecord);
    }),
    http.delete(at("/consents/:id"), ({ params }) => {
      const item = consents.find((c) => c.id === params.id);
      if (item) Object.assign(item, { given: false, givenAt: undefined });
      return HttpResponse.json({ items: consents } satisfies ConsentState);
    }),

    // Gated on the server, not just hidden in the UI.
    http.get(at("/prequal"), () => (eligibilityGiven() ? HttpResponse.json(fx.prequal) : err(403, "consent_required"))),
    http.get(at("/credit-score"), () => HttpResponse.json(fx.creditScore)),

    http.get(at("/loans"), () => HttpResponse.json(fx.loans)),
    http.get(at("/loans/history"), () => HttpResponse.json(fx.history)),
    http.get(at("/payments"), () => HttpResponse.json(fx.payments ?? [])),
    http.get(at("/loans/:id"), ({ params }) => {
      const loan = fx.loans.loans.find((l) => l.id === params.id);
      return loan ? HttpResponse.json({ ...loan, documents: [] }) : err(404, "not_found");
    }),
    http.get(at("/notifications"), () => HttpResponse.json(fx.notifications)),
    http.get(at("/applications/current"), () => (fx.application ? HttpResponse.json(fx.application) : err(404, "no_application"))),
  ];
}
