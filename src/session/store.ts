import { setSession } from "@/api/client";
import type { Session } from "@/api/types";

const KEY = "greenwich-session";
let current: Session | null | undefined; // undefined until first read
let leaving = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

/** The session lives in sessionStorage: it survives a reload, not a new tab or a closed browser. */
export function getSession(): Session | null {
  if (typeof sessionStorage === "undefined") return null;
  if (current === undefined) {
    try {
      current = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as Session | null;
    } catch {
      current = null;
    }
    setSession(current?.sessionId ?? null);
  }
  return current;
}

export function startSession(s: Session): void {
  current = s;
  leaving = false;
  sessionStorage.setItem(KEY, JSON.stringify(s));
  setSession(s.sessionId);
  notify();
}

/** Set when the customer is logging out on purpose, so the signed-in guard doesn't send them to /login. */
export const markLeaving = (): void => {
  leaving = true;
};
export const isLeaving = (): boolean => leaving;

export function endSession(): void {
  current = null;
  if (typeof sessionStorage !== "undefined") sessionStorage.removeItem(KEY);
  setSession(null);
  notify();
}

export function subscribeSession(cb: () => void): () => void {
  listeners.add(cb);
  return () => void listeners.delete(cb);
}

/** `?next=` may only point inside the app, never to another site. */
export function safeNext(raw: string | null): string | null {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\") || /[\u0000-\u001f]/.test(raw)) return null;
  return raw;
}
