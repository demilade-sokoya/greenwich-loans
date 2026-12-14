import { createHandlers } from "@/mocks/handlers";
import type { ScenarioId } from "@/mocks/fixtures";
import { requests, server } from "./server";

export { requests };

/** Installs a scenario's handlers on the test server: scenario("D4"). Each call starts from fresh state. */
export const scenario = (id: ScenarioId): void => server.use(...createHandlers(id));
