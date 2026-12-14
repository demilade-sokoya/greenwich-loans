"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useRef, useState, type FormEvent } from "react";
import { ApiError, postAction } from "@/api/client";
import type { OtpChallenge } from "@/api/types";
import { Button } from "@/components/Button";
import { content } from "@/content";
import { ACCOUNT_NUMBER_LENGTH } from "@/lib/constants";
import { saveChallenge, setNoPhone, setPaused } from "@/session/loginFlow";
import { safeNext } from "@/session/store";
import { LockIcon } from "@/shell/icons";
import { StepBar } from "@/shell/StepBar";

const MASK = "••••••";

function AccountNumberStep() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const nextQs = next ? `?next=${encodeURIComponent(next)}` : "";
  const [digits, setDigits] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const busy = useRef(false);
  const input = useRef<HTMLInputElement>(null);
  const { account, somethingWrong } = content.auth;
  const complete = digits.length === ACCOUNT_NUMBER_LENGTH;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!complete || busy.current) return;
    busy.current = true;
    setSending(true);
    setError(null);
    try {
      saveChallenge(await postAction<OtpChallenge>("/auth/otp", { accountNumber: digits }), digits);
      router.push(`/login/code${nextQs}`);
      return; // stay in the sending state while we navigate
    } catch (err) {
      const e2 = err instanceof ApiError ? err : null;
      if (e2?.code === "no_phone_on_file") {
        setNoPhone(`${MASK} ${digits.slice(-4)}`);
        router.push("/login/no-phone");
        return;
      }
      if (e2?.code === "paused") {
        setPaused({ until: e2.until as string | undefined, pauseMinutes: e2.pauseMinutes as number | undefined });
        router.push("/login/paused");
        return;
      }
      setError(e2?.code === "account_not_found" ? account.notFound : somethingWrong);
      input.current?.focus();
    }
    busy.current = false;
    setSending(false);
  }

  return (
    <>
      <StepBar step={1} />
      <h1>{account.title}</h1>
      <p className="auth__lead">{account.lead}</p>
      <form onSubmit={submit} noValidate className="auth__form">
        <div className="field">
          <div className="field__row">
            <label htmlFor="account-number">{account.label}</label>
            <span className="field__count" aria-live="polite">
              {account.counter(digits.length, ACCOUNT_NUMBER_LENGTH)}
            </span>
          </div>
          <input
            ref={input}
            id="account-number"
            className="field__input"
            type="text"
            inputMode="numeric"
            autoComplete="username"
            placeholder={account.placeholder}
            value={digits}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "account-hint account-error" : "account-hint"}
            onChange={(e) => {
              setDigits(e.target.value.replace(/\D/g, "").slice(0, ACCOUNT_NUMBER_LENGTH));
              setError(null);
            }}
          />
          <p id="account-hint" className="field__hint">
            {account.hint}
          </p>
          {error && (
            <p id="account-error" role="alert" className="field__error">
              {error}
            </p>
          )}
        </div>
        <Link href="/login/account-number" className="auth__link">
          {account.forgot}
        </Link>
        <Button type="submit" full disabled={!complete} loading={sending}>
          {sending ? account.sending : account.cont}
        </Button>
        <p className="auth__secure">
          <LockIcon />
          {account.secure}
        </p>
      </form>
      <section className="auth__new">
        <h2>{account.newTitle}</h2>
        <p>{account.newBody}</p>
        <Link href="/open-account" className="auth__link">
          {account.open}
        </Link>
      </section>
    </>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <AccountNumberStep />
    </Suspense>
  );
}
