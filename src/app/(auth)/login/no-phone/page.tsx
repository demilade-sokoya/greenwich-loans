"use client";

import Link from "next/link";
import { Button } from "@/components/Button";
import { content } from "@/content";
import { useFlow } from "@/session/useFlow";
import { StepBar } from "@/shell/StepBar";

export default function NoPhonePage() {
  const account = useFlow()?.noPhoneAccount;
  const t = content.auth.noPhone;
  return (
    <>
      <StepBar step={1} />
      <h1>{t.title}</h1>
      <p className="auth__lead">
        {t.before} {account && <strong>{account}</strong>}
        {t.after}
      </p>
      <section className="auth__new">
        <h2>{t.addTitle}</h2>
        <p>{t.addBody}</p>
      </section>
      <Button href="/branches" full>
        {t.branch}
      </Button>
      <Button href="/login" variant="secondary" full>
        {t.another}
      </Button>
      <p className="auth__resend">
        {t.help}{" "}
        <Link href="/help" className="auth__link">
          {t.contact}
        </Link>
      </p>
    </>
  );
}
