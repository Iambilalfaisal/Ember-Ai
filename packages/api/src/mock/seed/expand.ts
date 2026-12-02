import type { LiveEvent, SourceRef } from "../../domain";

// A short script of beats is expanded into the fine-grained event timeline the live panel plays:
// transcript partials arrive word by word, card text token by token. Times are in seconds.

export type QuestionRoute = "knowledge_base" | "general_knowledge" | "sensitive";

export type Beat =
  | {
      t: number;
      say: "client" | "rep";
      name: string;
      text: string;
      /** Marks a client question, so the demo can jump to it and the card that follows has an origin. */
      question?: QuestionRoute;
    }
  | { t: number; answer: string; cardId: string; source: SourceRef; confidence: number }
  | { t: number; notConfirmed: string; cardId: string }
  | {
      t: number;
      general: {
        cardId: string;
        question: string;
        answer: string;
        assumptions: string[];
        confidence: number;
        verifyWith: string;
      };
    }
  | {
      t: number;
      sensitive: {
        cardId: string;
        question: string;
        needsRole: string;
        holdingLine: string;
        reason: string;
      };
    }
  | { t: number; objection: string; response: string; cardId: string; source: SourceRef }
  | { t: number; contradiction: { earlier: string; now: string } }
  | { t: number; nextQuestion: string }
  | { t: number; covered: string }
  | { t: number; sentiment: number; note: string }
  | { t: number; note: string; noteId: string };

const WORD_MS = 150;
const TOKEN_MS = 110;
const words = (text: string) => text.split(" ");

export function expand(beats: Beat[]): LiveEvent[] {
  const events: LiveEvent[] = [{ at: 0, type: "session.ready" }];
  let segment = 0;
  let lastQuestionSegment = "";
  for (const raw of beats) {
    const beat = { ...raw, t: raw.t * 1000 };
    if ("say" in beat) {
      segment += 1;
      const segmentId = `seg-${segment}`;
      if (beat.question) {
        lastQuestionSegment = segmentId;
        events.push({
          at: beat.t,
          type: "client.question",
          segmentId,
          route: beat.question,
        });
      }
      const parts = words(beat.text);
      parts.forEach((_, index) => {
        events.push({
          at: beat.t + index * WORD_MS,
          type: "transcript.partial",
          speaker: beat.say,
          name: beat.name,
          segmentId,
          text: parts.slice(0, index + 1).join(" "),
        });
      });
      events.push({
        at: beat.t + parts.length * WORD_MS,
        type: "transcript.final",
        speaker: beat.say,
        name: beat.name,
        segmentId,
        text: beat.text,
      });
    } else if ("answer" in beat) {
      events.push({
        at: beat.t,
        type: "card.start",
        cardId: beat.cardId,
        source: beat.source,
        confidence: beat.confidence,
      });
      const parts = words(beat.answer);
      parts.forEach((part, index) => {
        events.push({
          at: beat.t + (index + 1) * TOKEN_MS,
          type: "card.delta",
          cardId: beat.cardId,
          text: index === 0 ? part : ` ${part}`,
        });
      });
      events.push({
        at: beat.t + (parts.length + 1) * TOKEN_MS,
        type: "card.end",
        cardId: beat.cardId,
      });
    } else if ("notConfirmed" in beat) {
      events.push({
        at: beat.t,
        type: "card.not_confirmed",
        cardId: beat.cardId,
        holdingLine: beat.notConfirmed,
      });
    } else if ("general" in beat) {
      events.push({
        at: beat.t,
        type: "card.general_knowledge",
        segmentId: lastQuestionSegment,
        ...beat.general,
      });
    } else if ("sensitive" in beat) {
      events.push({
        at: beat.t,
        type: "card.sensitive_hold",
        segmentId: lastQuestionSegment,
        ...beat.sensitive,
      });
    } else if ("objection" in beat) {
      events.push({
        at: beat.t,
        type: "card.objection",
        cardId: beat.cardId,
        objection: beat.objection,
        response: beat.response,
        source: beat.source,
      });
    } else if ("contradiction" in beat) {
      events.push({ at: beat.t, type: "alert.contradiction", ...beat.contradiction });
    } else if ("nextQuestion" in beat) {
      events.push({ at: beat.t, type: "suggestion.next_question", question: beat.nextQuestion });
    } else if ("covered" in beat) {
      events.push({ at: beat.t, type: "checklist.covered", questionId: beat.covered });
    } else if ("sentiment" in beat) {
      events.push({ at: beat.t, type: "sentiment.update", score: beat.sentiment, note: beat.note });
    } else {
      events.push({ at: beat.t, type: "note.add", noteId: beat.noteId, text: beat.note });
    }
  }
  // Stable sort keeps same-millisecond events in script order.
  return events
    .map((event, index) => ({ event, index }))
    .sort((a, b) => a.event.at - b.event.at || a.index - b.index)
    .map(({ event }) => event);
}
