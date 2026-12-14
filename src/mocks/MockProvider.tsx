"use client";

import type { ReactNode } from "react";
import { setRequestGate } from "@/api/client";

// With NEXT_PUBLIC_API_MOCKING=enabled, start the MSW worker as soon as this module loads in the browser
// (before any child effect runs) and hold API requests until it is up. Children still render on the server.
if (process.env.NEXT_PUBLIC_API_MOCKING === "enabled" && typeof window !== "undefined") {
  setRequestGate(import("./browser").then((m) => m.startMocking()));
}

export function MockProvider({ children }: { children: ReactNode }) {
  return children;
}
