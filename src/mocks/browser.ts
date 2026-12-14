import { setupWorker } from "msw/browser";
import { createHandlers } from "./handlers";
import { pickScenario } from "./pick-scenario";

export async function startMocking() {
  const worker = setupWorker(...createHandlers(pickScenario()));
  await worker.start({ onUnhandledRequest: "bypass", quiet: true });
}
