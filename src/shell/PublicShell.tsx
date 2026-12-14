import type { ReactNode } from "react";
import { Button } from "@/components/Button";
import { content } from "@/content";
import { Logo } from "./Logo";
import { MAIN_ID, SkipLink } from "./SkipLink";

/** Chrome for public pages (the (public) route group): logo and a Log in link. */
export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <div className="shell">
      <header className="topbar">
        <SkipLink />
        <Logo href="/" label={content.shell.logoToHomepage} />
        <div className="topbar__actions">
          <Button variant="secondary" href="/login">
            {content.shell.logIn}
          </Button>
        </div>
      </header>
      <main id={MAIN_ID} tabIndex={-1} className="main">
        {children}
      </main>
    </div>
  );
}
