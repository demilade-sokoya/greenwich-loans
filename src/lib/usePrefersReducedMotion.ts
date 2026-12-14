import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";
const supported = () => typeof window !== "undefined" && typeof window.matchMedia === "function";

function subscribe(onChange: () => void) {
  if (!supported()) return () => {};
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/** True when the customer asks for reduced motion. Skip the score count-up and marker animation. */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, () => (supported() ? window.matchMedia(QUERY).matches : false), () => false);
}
