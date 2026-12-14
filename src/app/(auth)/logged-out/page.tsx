"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Button } from "@/components/Button";
import { content } from "@/content";
import { ShieldIcon } from "@/shell/icons";

function LoggedOut() {
  const timedOut = useSearchParams().get("reason") === "timeout";
  const t = content.auth.loggedOut;
  return (
    <>
      <div className="auth__art auth__art--logo" aria-hidden="true">
        <Image src="/greenwich-logo.svg" alt="" width={220} height={56} unoptimized />
        <Image src="/ring-outline.svg" alt="" width={140} height={155} unoptimized />
      </div>
      <h1>{timedOut ? t.timeoutTitle : t.title}</h1>
      <p className="auth__lead">{timedOut ? t.timeoutBody : t.body}</p>
      <Button href="/login" full>
        {t.again}
      </Button>
      <Button href="/" variant="secondary" full>
        {t.home}
      </Button>
      <div className="auth__warn">
        <ShieldIcon />
        <p>{t.shared}</p>
      </div>
    </>
  );
}

export default function LoggedOutPage() {
  return (
    <Suspense fallback={null}>
      <LoggedOut />
    </Suspense>
  );
}
