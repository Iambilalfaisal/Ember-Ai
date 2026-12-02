import type { EndCallBody, LiveEvent } from "../domain";

/** What the live screen sends when a scripted call is played to the end and ended. Used by tests and demos. */
export function playedCallBody(events: LiveEvent[]): EndCallBody {
  const lines = new Map<string, NonNullable<EndCallBody["transcript"]>[number]>();
  const cards: NonNullable<EndCallBody["cards"]> = [];
  const sentiment: NonNullable<EndCallBody["sentiment"]> = [];
  for (const e of events) {
    const atSec = Math.round(e.at / 1000);
    if (e.type === "transcript.final")
      lines.set(e.segmentId, {
        id: e.segmentId,
        speaker: e.speaker,
        name: e.name,
        text: e.text,
        atSec,
      });
    else if (e.type === "card.general_knowledge")
      cards.push({
        id: e.cardId,
        kind: "general_knowledge",
        text: e.answer,
        source: null,
        atSec,
        verdict: null,
      });
    else if (e.type === "card.sensitive_hold")
      cards.push({
        id: e.cardId,
        kind: "sensitive_hold",
        text: e.holdingLine,
        source: null,
        atSec,
        verdict: null,
      });
    else if (e.type === "card.objection")
      cards.push({
        id: e.cardId,
        kind: "objection",
        text: e.response,
        source: e.source,
        atSec,
        verdict: null,
      });
    else if (e.type === "alert.contradiction")
      cards.push({
        id: `contradiction-${e.at}`,
        kind: "contradiction",
        text: `${e.earlier} ${e.now}`,
        source: null,
        atSec,
        verdict: null,
      });
    else if (e.type === "card.start")
      cards.push({
        id: e.cardId,
        kind: "answer",
        text: "",
        source: e.source,
        atSec,
        verdict: null,
      });
    else if (e.type === "card.delta") {
      const card = cards.find((c) => c.id === e.cardId);
      if (card) card.text += e.text;
    } else if (e.type === "sentiment.update")
      sentiment.push({ atSec, score: e.score, note: e.note });
  }
  return {
    durationMin: Math.round((events.at(-1)?.at ?? 0) / 60_000),
    transcript: [...lines.values()],
    cards,
    sentiment,
  };
}
