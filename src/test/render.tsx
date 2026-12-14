import { render } from "@testing-library/react";
import type { RequestHandler } from "msw";
import type { ReactNode } from "react";
import type { Session } from "@/api/types";
import { fixtures, type ScenarioId } from "@/mocks/fixtures";
import { startSession } from "@/session/store";
import { AppShell } from "@/shell/AppShell";
import { AuthShell } from "@/shell/AuthShell";
import { nav } from "./router";
import { scenario } from "./scenario";
import { server } from "./server";

interface Opts {
  path?: string;
  search?: string;
  /** null: the test installed its own scenario already. */
  scenario?: ScenarioId | null;
  override?: RequestHandler[];
  /** Signed-in shell only. Defaults to true. */
  signedIn?: boolean;
  session?: Partial<Session>;
}

function setup(opts: Opts) {
  nav.pathname = opts.path ?? "/home";
  nav.search = opts.search ?? "";
  const id = opts.scenario ?? "A";
  if (opts.scenario !== null) scenario(id);
  if (opts.override) server.use(...opts.override); // after the scenario, so it wins
  return id;
}

/** Renders children inside the signed-in shell at `path`, with a scenario's API and (by default) a session. */
export function renderShell(children: ReactNode = <p>Page</p>, opts: Opts = {}) {
  const id = setup(opts);
  if (opts.signedIn !== false) startSession({ ...fixtures[id].session, ...opts.session });
  return render(<AppShell>{children}</AppShell>);
}

/** Renders children inside the (auth) layout (login pages) at `path`. */
export function renderAuth(children: ReactNode, opts: Opts = {}) {
  setup(opts);
  return render(<AuthShell>{children}</AuthShell>);
}
