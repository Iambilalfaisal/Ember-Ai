import type { LiveEvent } from "../../domain";
import { expand } from "./expand";
import { blueHarborScript } from "./story/liveScript";

// The scripted Blue Harbor call, about seven and a half minutes long.
const scenarios: Record<string, LiveEvent[]> = { "blue-harbor": expand(blueHarborScript) };

export function scenarioFor(id: string | null): LiveEvent[] | null {
  return id ? (scenarios[id] ?? null) : null;
}
