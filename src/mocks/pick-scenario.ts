import { SCENARIO_IDS, type ScenarioId } from "./fixtures";

const KEY = "greenwich-mock-scenario";
const isScenario = (v: string | null): v is ScenarioId => !!v && (SCENARIO_IDS as readonly string[]).includes(v);

/** ?scenario=D4 picks it and remembers it for the tab; otherwise the remembered one, else A. */
export function pickScenario(): ScenarioId {
  const asked = new URLSearchParams(location.search).get("scenario");
  if (isScenario(asked)) {
    sessionStorage.setItem(KEY, asked);
    return asked;
  }
  const saved = sessionStorage.getItem(KEY);
  return isScenario(saved) ? saved : "A";
}
