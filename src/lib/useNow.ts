"use client";

import { useSyncExternalStore } from "react";
import { MS_PER_SECOND } from "./constants";

const subscribe = (cb: () => void) => {
  const id = setInterval(cb, MS_PER_SECOND);
  return () => clearInterval(id);
};
const snapshot = () => Math.floor(Date.now() / MS_PER_SECOND) * MS_PER_SECOND; // whole seconds, so it is stable between ticks

/** The current time in ms, updated every second. 0 on the server. */
export const useNow = (): number => useSyncExternalStore(subscribe, snapshot, () => 0);
