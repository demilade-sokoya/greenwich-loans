"use client";

import { useEffect, useState, type ReactNode } from "react";

const ENABLED = process.env.NEXT_PUBLIC_API_MOCKING === "enabled";

/** With NEXT_PUBLIC_API_MOCKING=enabled, starts the MSW worker before rendering. Otherwise a pass-through. */
export function MockProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(!ENABLED);
  useEffect(() => {
    if (!ENABLED) return;
    import("./browser").then((m) => m.startMocking()).then(() => setReady(true));
  }, []);
  return ready ? children : null;
}
