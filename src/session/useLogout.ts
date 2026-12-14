"use client";

import { useRouter } from "next/navigation";
import { useCallback, useRef } from "react";
import { postAction, setSession } from "@/api/client";

export const LOGGED_OUT_URL = "/logged-out?reason=you";

/** POST /auth/logout once (a double click is ignored), clear the session, then go to the logged-out page. */
export function useLogout() {
  const router = useRouter();
  const started = useRef(false);
  return useCallback(async () => {
    if (started.current) return;
    started.current = true;
    try {
      await postAction("/auth/logout");
    } finally {
      setSession(null); // sign out locally even if the call failed
      router.push(LOGGED_OUT_URL);
    }
  }, [router]);
}
