"use client";

import { useMemo, useSyncExternalStore } from "react";
import { FLOW_KEY, type Flow } from "./loginFlow";

const noSubscribe = () => () => {};
const read = () => (typeof sessionStorage === "undefined" ? "" : (sessionStorage.getItem(FLOW_KEY) ?? "{}"));

/** The stored login flow, or null on the server and during hydration (sessionStorage is client-only). */
export function useFlow(): Flow | null {
  const raw = useSyncExternalStore(noSubscribe, read, () => null);
  return useMemo(() => (raw === null ? null : (JSON.parse(raw || "{}") as Flow)), [raw]);
}
