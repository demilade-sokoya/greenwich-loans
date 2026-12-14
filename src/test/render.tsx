import { render } from "@testing-library/react";
import type { RequestHandler } from "msw";
import type { ReactNode } from "react";
import type { ScenarioId } from "@/mocks/fixtures";
import { AppShell } from "@/shell/AppShell";
import { nav } from "./router";
import { scenario } from "./scenario";
import { server } from "./server";

/** Renders children inside the signed-in shell at `path`, with a scenario's API. */
export function renderShell(children: ReactNode = <p>Page</p>, opts: { path?: string; scenario?: ScenarioId; override?: RequestHandler[] } = {}) {
  nav.pathname = opts.path ?? "/home";
  scenario(opts.scenario ?? "A");
  if (opts.override) server.use(...opts.override); // after the scenario, so it wins
  return render(<AppShell>{children}</AppShell>);
}
