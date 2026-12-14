import { A } from "./A"; import { B } from "./B"; import { C } from "./C"; import { D } from "./D";
import { D2 } from "./D2"; import { D3 } from "./D3"; import { D4 } from "./D4"; import { E } from "./E";
import { F } from "./F"; import { G } from "./G"; import { H } from "./H"; import { J } from "./J"; import { K } from "./K";
import { SCENARIO_IDS, type ScenarioFixture, type ScenarioId } from "./types";

export { SCENARIO_IDS };
export type { ScenarioFixture, ScenarioId };
export const fixtures: Record<ScenarioId, ScenarioFixture> = { A, B, C, D, D2, D3, D4, E, F, G, H, J, K };
