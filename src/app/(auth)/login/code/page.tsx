"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { ApiError, postAction } from "@/api/client";
import type { OtpChallenge, Session } from "@/api/types";
import { Button } from "@/components/Button";
import { Notice } from "@/components/Notice";
import { OtpInput } from "@/components/OtpInput";
import { content } from "@/content";
import { MS_PER_SECOND, SECONDS_PER_MINUTE } from "@/lib/constants";
import { formatCountdown } from "@/lib/format";
import { useNow } from "@/lib/useNow";
import { clearFlow, getFlow, saveChallenge, setPaused, type StoredChallenge } from "@/session/loginFlow";
import { useFlow } from "@/session/useFlow";
import { safeNext, startSession } from "@/session/store";
import { ShieldIcon } from "@/shell/icons";
import { StepBar } from "@/shell/StepBar";

const secondsUntil = (iso: string, now: number) => Math.max(0, Math.round((Date.parse(iso) - now) / MS_PER_SECOND));

function CodeStep() {
  const router = useRouter();
  const nextParam = safeNext(useSearchParams().get("next"));
  const nextQs = nextParam ? `?next=${encodeURIComponent(nextParam)}` : "";
  const flow = useFlow();
  const [fresh, setFresh] = useState<StoredChallenge | null>(null); // after a resend
  const challenge = fresh ?? flow?.challenge ?? null;
  const account = flow?.accountNumber ?? "";
  const [typed, setDigits] = useState<string[]>([]);
  const digits = typed.length ? typed : Array(challenge?.codeLength ?? 0).fill("");
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apiExpired, setApiExpired] = useState(false);
  const [notice, setNotice] = useState("");
  const now = useNow();
  const [refocus, setRefocus] = useState(0);
  const busy = useRef(false);
  const leaving = useRef(false); // set once we are on our way out, so clearing the flow doesn't bounce us to /login
  const boxes = useRef<HTMLDivElement>(null);
  const t = content.auth.code;

  useEffect(() => {
    if (flow && !flow.challenge && !leaving.current) router.replace(`/login${nextQs}`);
  }, [flow, router, nextQs]);

  useEffect(() => {
    if (refocus) boxes.current?.querySelector("input")?.focus();
  }, [refocus]);

  if (!challenge || !now) return null;
  const expired = apiExpired || secondsUntil(challenge.expiresAt, now) === 0;
  const resendIn = secondsUntil(challenge.resendAvailableAt, now);

  async function verify(code: string) {
    if (busy.current || !challenge) return;
    busy.current = true;
    setChecking(true);
    setError(null);
    setNotice("");
    try {
      const session = await postAction<Session>("/auth/otp/verify", { challengeId: challenge.challengeId, code });
      leaving.current = true;
      startSession(session);
      clearFlow();
      router.replace(nextParam ?? "/home");
      return;
    } catch (err) {
      const e = err instanceof ApiError ? err : null;
      if (e?.code === "paused") {
        leaving.current = true;
        setPaused({ until: e.until as string | undefined, pauseMinutes: e.pauseMinutes as number | undefined });
        router.push("/login/paused");
        return;
      }
      if (e?.code === "code_expired") setApiExpired(true);
      else setError(e?.code === "wrong_code" ? t.wrong(e.attemptsLeft as number | undefined) : content.auth.somethingWrong);
      setDigits([]);
      setRefocus((n) => n + 1);
    }
    busy.current = false;
    setChecking(false);
  }

  async function resend() {
    if (busy.current) return;
    busy.current = true;
    try {
      const fresh = await postAction<OtpChallenge>("/auth/otp", { accountNumber: account });
      saveChallenge(fresh, account);
      const stored = getFlow().challenge!;
      setFresh(stored);
      setApiExpired(false);
      setError(null);
      setDigits([]);
      setNotice(t.sentNew(stored.maskedPhone));
      setRefocus((n) => n + 1);
    } catch (err) {
      if (err instanceof ApiError && err.code === "paused") {
        leaving.current = true;
        setPaused({ until: err.until as string | undefined, pauseMinutes: err.pauseMinutes as number | undefined });
        router.push("/login/paused");
        return;
      }
      setError(content.auth.somethingWrong);
    }
    busy.current = false;
  }

  const complete = digits.length > 0 && digits.every(Boolean);
  return (
    <>
      <StepBar step={2} />
      <h1>{t.title}</h1>
      <p className="auth__lead">
        {t.lead(challenge.codeLength)} <strong>{challenge.maskedPhone}</strong>.
      </p>
      {expired && (
        <div className="auth__expired">
          <h2>{t.expiredTitle}</h2>
          <p>{t.expiredBody(Math.round(challenge.lifetimeSeconds / SECONDS_PER_MINUTE))}</p>
        </div>
      )}
      <div ref={boxes}>
        <OtpInput
          legend={t.label}
          length={challenge.codeLength}
          digits={digits}
          onChange={setDigits}
          onComplete={verify}
          disabled={checking || expired}
          invalid={!!error}
          describedBy={error ? "code-error" : undefined}
        />
      </div>
      {!expired && (
        <p className="auth__expires">
          {t.expiresIn} <strong>{formatCountdown(secondsUntil(challenge.expiresAt, now))}</strong>
        </p>
      )}
      {error && (
        <div id="code-error" className="auth__error">
          <Notice tone="error">{error}</Notice>
        </div>
      )}
      <p role="status" className="auth__status">
        {checking ? t.checking : notice}
      </p>
      {expired ? (
        <Button full onClick={resend}>
          {t.sendNew}
        </Button>
      ) : (
        <>
          <Button full disabled={!complete} loading={checking} onClick={() => verify(digits.join(""))}>
            {t.verify}
          </Button>
          <p className="auth__resend">
            {t.didntGet}{" "}
            <button type="button" className="auth__link" disabled={resendIn > 0} onClick={resend}>
              {resendIn > 0 ? `${t.resendIn} ${formatCountdown(resendIn)}` : t.resend}
            </button>
          </p>
        </>
      )}
      <p className="auth__resend">
        {t.wrongNumber}
        <br />
        <Link href="/login" className="auth__link" onClick={() => {
            leaving.current = true;
            clearFlow();
          }}>
          {t.different}
        </Link>
      </p>
      <div className="auth__warn">
        <ShieldIcon />
        <p>
          <strong>{t.warnStrong}</strong>
          {t.warnRest}
        </p>
      </div>
    </>
  );
}

export default function CodePage() {
  return (
    <Suspense fallback={null}>
      <CodeStep />
    </Suspense>
  );
}
