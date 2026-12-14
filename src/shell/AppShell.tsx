import type { ReactNode } from "react";
import { SessionProvider } from "@/session/SessionProvider";
import { BottomNav } from "./BottomNav";
import { MAIN_ID } from "./SkipLink";
import { TopBar } from "./TopBar";

/** Signed-in chrome, used by every signed-in screen via the (app) route group. */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <div className="shell">
        <TopBar />
        <main id={MAIN_ID} tabIndex={-1} className="main">
          {children}
        </main>
        <BottomNav />
      </div>
    </SessionProvider>
  );
}
