"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useSyncExternalStore, type ReactNode } from "react";
import { content } from "@/content";
import { BackIcon, CheckIcon } from "./icons";
import { Logo } from "./Logo";
import { MAIN_ID, SkipLink } from "./SkipLink";

const STEP_OF: Record<string, number> = { "/login": 0, "/login/code": 1 };
const noSubscribe = () => () => {};
const clientYear = () => String(new Date().getFullYear());

/** The desktop side panel for the two log-in steps. Hidden on mobile by CSS. */
function Panel() {
  const at = STEP_OF[usePathname()];
  if (at === undefined) return null;
  const { panel } = content.auth;
  return (
    <aside className="auth__panel">
      <Image src="/ring-outline.svg" alt="" width={420} height={466} unoptimized className="auth__ring auth__ring--a" />
      <Image src="/ring-outline.svg" alt="" width={420} height={466} unoptimized className="auth__ring auth__ring--b" />
      <div className="auth__panelbody">
        <h2>{panel.title}</h2>
        <ul className="auth__rows">
          {panel.steps.map((label, i) => (
            <li key={label} className={i === at ? "is-now" : undefined}>
              <span>{label}</span>
              {i < at && <b>{panel.done}</b>}
              {i === at && <b className="auth__now">{panel.now}</b>}
            </li>
          ))}
        </ul>
        <h3>{panel.canTitle}</h3>
        <ul className="auth__can">
          {panel.can.map((t) => (
            <li key={t}>
              <CheckIcon />
              {t}
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

/** Chrome for log in, hand-off and logged-out pages (the (auth) route group). */
export function AuthShell({ children }: { children: ReactNode }) {
  const year = useSyncExternalStore(noSubscribe, clientYear, () => "");
  const { auth, shell } = content;
  return (
    <div className="auth">
      <div className="auth__side">
        <header className="auth__header">
          <SkipLink />
          <Logo href="/" label={shell.logoToHomepage} />
          <Link href="/" className="auth__back">
            <BackIcon />
            <span className="auth__long">{auth.backLong}</span>
            <span className="auth__short">{auth.backShort}</span>
          </Link>
        </header>
        <main id={MAIN_ID} tabIndex={-1} className="auth__main">
          {children}
        </main>
        <footer className="auth__footer">
          {auth.secured} · © {year}
        </footer>
      </div>
      <Suspense fallback={null}>
        <Panel />
      </Suspense>
    </div>
  );
}
