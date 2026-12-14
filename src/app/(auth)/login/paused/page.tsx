"use client";

import Link from "next/link";
import { Button } from "@/components/Button";
import { content } from "@/content";
import { formatDateTime } from "@/lib/format";
import { config } from "@/config";
import { useFlow } from "@/session/useFlow";

export default function PausedPage() {
  const paused = useFlow()?.paused;
  const t = content.auth.paused;
  return (
    <>
      <h1>{t.title}</h1>
      <p className="auth__lead">{t.body(paused?.pauseMinutes)}</p>
      {paused?.until && (
        <p className="auth__until">
          {t.tryAfter} <strong>{formatDateTime(paused.until)}</strong>
        </p>
      )}
      <p>{t.safe}</p>
      <Button href="/" full>
        {t.home}
      </Button>
      <p className="auth__resend">
        {t.call} {config.supportPhone}.
        <br />
        {t.orVisit}{" "}
        <Link href="/help" className="auth__link">
          {t.help}
        </Link>
      </p>
    </>
  );
}
