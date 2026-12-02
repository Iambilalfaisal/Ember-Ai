import { clearDb, resetCounter } from "../db";
import { getNow } from "../clock";
import { seedCalls } from "./calls";
import { seedCopilot } from "./copilot";
import { seedKnowledge } from "./knowledge";
import {
  seedAttention,
  seedInteractionsAndTasks,
  seedPeopleAndDeals,
  type SeedContext,
} from "./people";
import { seedReports } from "./reports";
import { seedStory } from "./story";

export type SeedOptions = { company?: string; now?: Date };

/**
 * Builds the demo world: one consistent story, the same every time. Faker is seeded, and every date is
 * relative to "now", so the demo always reads as today.
 */
export function seedWorld(options: SeedOptions = {}): void {
  const ctx: SeedContext = {
    now: options.now ?? getNow(),
    company: options.company ?? "Nova Works",
  };
  clearDb();
  resetCounter();
  seedPeopleAndDeals(ctx);
  seedAttention(ctx);
  seedInteractionsAndTasks(ctx);
  seedCalls(ctx);
  seedStory(ctx);
  seedKnowledge(ctx);
  seedReports(ctx);
  seedCopilot(ctx);
}

export { DOCUMENTS } from "./knowledge";
