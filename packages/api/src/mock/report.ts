import type { CallReport, MomentKind } from "../domain";
import {
  BLUE_HARBOR_DECISIONS,
  BLUE_HARBOR_EXTRA_MOMENTS,
  BLUE_HARBOR_OPEN_QUESTIONS,
  BLUE_HARBOR_OUTCOME,
} from "./seed/story/postCall";

type Line = { id: string; speaker: "client" | "rep"; name: string; text: string; atSec: number };
type Card = { id: string; kind: string; text: string; atSec: number };
type Point = { atSec: number; score: number; note: string };

const words = (t: string) => (t.trim() ? t.trim().split(/\s+/).length : 0);

/** The sentence of a client line that asks the question, or the whole line. */
function question(text: string): string {
  const sentences = text.split(/(?<=[.?!])\s+/);
  return sentences.find((s) => s.endsWith("?")) ?? text;
}

export function sentimentLabel(points: Point[]): string {
  const last = points.at(-1)?.score;
  if (last === undefined) return "Not measured";
  if (last >= 0.35) return "Positive";
  if (last <= -0.2) return "Negative";
  return "Neutral";
}

const KIND: Record<string, MomentKind | undefined> = {
  answer: "answered",
  general_knowledge: "suggested",
  sensitive_hold: "held",
  objection: "objection",
  contradiction: "scope_change",
};

const TITLE: Record<MomentKind, (q: string) => string> = {
  answered: (q) => `Answered from the knowledge base: ${q}`,
  suggested: (q) => `Suggested from general knowledge: ${q}`,
  held: (q) => `Held for confirmation: ${q}`,
  objection: (q) => `Objection: ${q}`,
  scope_change: (q) => `Changed from earlier: ${q}`,
  next_step: (q) => q,
};

/**
 * Builds what a call produced from what was recorded. Key moments come from the cards, each pointing at
 * the client line that prompted it.
 */
export function buildReport(input: {
  callId: string;
  scripted: boolean;
  outcome: string;
  transcript: Line[];
  cards: Card[];
  sentiment: Point[];
  ticketKeys: string[];
  ticketTitles: Map<string, string>;
}): CallReport {
  const { transcript, cards } = input;
  const clientLines = transcript.filter((l) => l.speaker === "client");
  const before = (atSec: number) => clientLines.filter((l) => l.atSec <= atSec).at(-1);

  const moments = cards.flatMap((card) => {
    const kind = KIND[card.kind];
    if (!kind) return [];
    const line = before(card.atSec);
    const q = line ? question(line.text) : card.text;
    return [
      {
        id: card.id,
        atSec: line?.atSec ?? card.atSec,
        kind,
        title: TITLE[kind](q),
        detail: card.text,
        segmentId: line?.id ?? null,
      },
    ];
  });
  if (input.scripted) {
    for (const extra of BLUE_HARBOR_EXTRA_MOMENTS) {
      const line = clientLines.find((l) => l.text.includes(extra.quoteKey));
      if (line)
        moments.push({
          id: `moment-${extra.kind}`,
          atSec: line.atSec,
          kind: extra.kind,
          title: extra.title,
          detail: extra.detail,
          segmentId: line.id,
        });
    }
  }
  moments.sort((a, b) => a.atSec - b.atSec);

  const rep = transcript.filter((l) => l.speaker === "rep").reduce((n, l) => n + words(l.text), 0);
  const client = clientLines.reduce((n, l) => n + words(l.text), 0);

  const keyFor = (start: string | null) => {
    if (!start) return null;
    for (const key of input.ticketKeys)
      if (input.ticketTitles.get(key)?.startsWith(start)) return key;
    return null;
  };

  return {
    callId: input.callId,
    outcome: input.scripted
      ? BLUE_HARBOR_OUTCOME
      : { label: input.outcome || "Completed", detail: "" },
    sentiment: { label: sentimentLabel(input.sentiment), points: input.sentiment },
    talkRepPct: rep + client === 0 ? null : Math.round((rep / (rep + client)) * 100),
    keyMoments: moments,
    decisions: input.scripted ? BLUE_HARBOR_DECISIONS : [],
    openQuestions: input.scripted
      ? BLUE_HARBOR_OPEN_QUESTIONS.map((q, i) => ({
          id: `open-${i + 1}`,
          text: q.text,
          ticketKey: keyFor(q.ticketStart),
        }))
      : [],
    ticketKeys: input.ticketKeys,
  };
}
