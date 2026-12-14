import { setupWorker } from "msw/browser";
import { createHandlers } from "./handlers";
import { pickScenario } from "./pick-scenario";

let started: Promise<unknown> | undefined;

/** Starts the worker once. React Strict Mode runs effects twice in dev, and two workers would each keep their own try counts. */
export function startMocking(): Promise<unknown> {
  started ??= setupWorker(...createHandlers(pickScenario())).start({ onUnhandledRequest: "bypass", quiet: true });
  return started;
}
