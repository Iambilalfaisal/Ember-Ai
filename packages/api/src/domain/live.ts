import { z } from "zod";
import { SourceRef } from "./calls";

// Live call events. The first group mirrors the backend realtime protocol; the second group does not
// exist there yet and is flagged for the backend (docs/frontend-plan.md section 4).

const base = { at: z.number().describe("Milliseconds since the call started") };

export const LiveEvent = z.discriminatedUnion("type", [
  z.object({ ...base, type: z.literal("session.ready") }),
  z.object({
    ...base,
    type: z.literal("transcript.partial"),
    speaker: z.enum(["client", "rep"]),
    name: z.string(),
    segmentId: z.string(),
    text: z.string(),
  }),
  z.object({
    ...base,
    type: z.literal("transcript.final"),
    speaker: z.enum(["client", "rep"]),
    name: z.string(),
    segmentId: z.string(),
    text: z.string(),
  }),
  z.object({
    ...base,
    type: z.literal("card.start"),
    cardId: z.string(),
    source: SourceRef.nullable(),
    /** How sure the answer is, 0 to 100. Not in the backend protocol yet. */
    confidence: z.number().min(0).max(100).optional(),
  }),
  z.object({ ...base, type: z.literal("card.delta"), cardId: z.string(), text: z.string() }),
  z.object({ ...base, type: z.literal("card.end"), cardId: z.string() }),
  z.object({
    ...base,
    type: z.literal("card.not_confirmed"),
    cardId: z.string(),
    holdingLine: z.string(),
  }),
  // Not in the backend protocol yet:
  z.object({ ...base, type: z.literal("suggestion.next_question"), question: z.string() }),
  z.object({
    ...base,
    type: z.literal("card.objection"),
    cardId: z.string(),
    objection: z.string(),
    response: z.string(),
    source: SourceRef.nullable(),
  }),
  z.object({
    ...base,
    type: z.literal("alert.contradiction"),
    earlier: z.string(),
    now: z.string(),
  }),
  // The demo story adds these. They are not in the backend protocol yet and are flagged for it:
  // a client question marker (so a demo can jump to it), a suggestion from general knowledge, a hold
  // for a question only a named role may answer, and the signals behind the call tracker.
  z.object({
    ...base,
    type: z.literal("client.question"),
    segmentId: z.string(),
    route: z.enum(["knowledge_base", "general_knowledge", "sensitive"]),
  }),
  z.object({
    ...base,
    type: z.literal("card.general_knowledge"),
    cardId: z.string(),
    segmentId: z.string(),
    question: z.string(),
    answer: z.string(),
    assumptions: z.array(z.string()),
    confidence: z.number().min(0).max(100),
    verifyWith: z.string(),
  }),
  z.object({
    ...base,
    type: z.literal("card.sensitive_hold"),
    cardId: z.string(),
    segmentId: z.string(),
    question: z.string(),
    needsRole: z.string(),
    holdingLine: z.string(),
    reason: z.string(),
  }),
  z.object({ ...base, type: z.literal("checklist.covered"), questionId: z.string() }),
  z.object({
    ...base,
    type: z.literal("sentiment.update"),
    /** From -1 (negative) to 1 (positive). */
    score: z.number().min(-1).max(1),
    note: z.string(),
  }),
  z.object({ ...base, type: z.literal("note.add"), noteId: z.string(), text: z.string() }),
]);
export type LiveEvent = z.infer<typeof LiveEvent>;
export type LiveEventType = LiveEvent["type"];
