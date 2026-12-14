"use client";

import { useSyncExternalStore } from "react";
import type { Session } from "@/api/types";
import { getSession, subscribeSession } from "./store";

/** The current session, or null. Null on the server, so the first client render matches. */
export const useSession = (): Session | null => useSyncExternalStore(subscribeSession, getSession, () => null);
