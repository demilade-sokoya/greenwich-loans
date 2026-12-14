"use client";

import { useRouter } from "next/navigation";
import { useCallback, useRef } from "react";
import { postAction } from "@/api/client";
import { endSession, markLeaving } from "./store";

export const LOGGED_OUT_URL = "/logged-out?reason=you";
export const TIMED_OUT_URL = "/logged-out?reason=timeout";

/** POST /auth/logout once (a double click is ignored), clear the session, then go to the logged-out page. */
export function useLogout() {
  const router = useRouter();
  const started = useRef(false);
  return useCallback(
    async (reason: "you" | "timeout" = "you") => {
      if (started.current) return;
      started.current = true;
      try {
        await postAction("/auth/logout");
      } finally {
        markLeaving();
        endSession(); // sign out locally even if the call failed
        router.push(reason === "timeout" ? TIMED_OUT_URL : LOGGED_OUT_URL);
      }
    },
    [router],
  );
}
