"use client";

import {
  AnswerCard,
  CallTimer,
  ConsentStatus,
  ContradictionAlert,
  ListeningIndicator,
  NextQuestion,
  NotConfirmedCard,
  ObjectionCard,
  GeneralKnowledgeCard,
  SensitiveHoldCard,
  ShareStatus,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  TranscriptStream,
  cn,
  type CardAction,
} from "@ember/ui";
import { ChevronDown } from "lucide-react";
import { useState, type ReactNode } from "react";
import { isMainCard, type CardActionId, type LiveCard, type LiveState } from "../state/reducer";
import { KIND_LABEL, PANEL_COPY } from "./copy";
import { Tracker, type ChecklistItem } from "./Tracker";
import type { Verdict } from "../session/types";

export const LIVE_PANEL_MIN_WIDTH_PX = 380;

type CardActionHandler = (card: LiveCard, action: CardActionId) => void;

function generalActions(card: LiveCard, onAction: CardActionHandler): CardAction[] {
  const A = PANEL_COPY.actions;
  return [
    { label: A.task, onClick: () => onAction(card, "task"), done: card.done.task },
    { label: A.kb, onClick: () => onAction(card, "kb"), done: card.done.kb },
    { label: A.copy, onClick: () => onAction(card, "copied"), done: card.done.copied },
  ];
}

function holdActions(card: LiveCard, onAction: CardActionHandler): CardAction[] {
  const A = PANEL_COPY.actions;
  return [
    {
      label: A.creatingTask,
      onClick: () => undefined,
      busy: true,
      done: card.done.task ? PANEL_COPY.autoTask(card.done.task) : undefined,
    },
    { label: A.copy, onClick: () => onAction(card, "copied"), done: card.done.copied },
  ];
}

function CardView({
  card,
  onFeedback,
  onAction,
}: {
  card: LiveCard;
  onFeedback: (cardId: string, verdict: Verdict) => void;
  onAction: CardActionHandler;
}): ReactNode {
  switch (card.kind) {
    case "general_knowledge":
      return (
        <GeneralKnowledgeCard
          question={card.question ?? ""}
          answer={card.text}
          assumptions={card.assumptions ?? []}
          confidence={card.confidence ?? 0}
          verifyWith={card.verifyWith ?? ""}
          actions={generalActions(card, onAction)}
        />
      );
    case "sensitive_hold":
      return (
        <SensitiveHoldCard
          needsRole={card.needsRole ?? ""}
          question={card.question ?? ""}
          holdingLine={card.text}
          reason={card.reason ?? ""}
          actions={holdActions(card, onAction)}
        />
      );
    case "answer":
      return (
        <AnswerCard
          answer={card.text}
          source={card.source ?? undefined}
          ignite={card.streaming}
          confidence={card.confidence}
          feedback={card.verdict}
          onFeedback={(verdict) => onFeedback(card.id, verdict)}
        />
      );
    case "not_confirmed":
      return <NotConfirmedCard holdingLine={card.text} />;
    case "objection":
      return (
        <ObjectionCard
          objection={card.objection ?? ""}
          response={card.text}
          {...(card.source ? { source: card.source } : {})}
        />
      );
    case "contradiction":
      return <ContradictionAlert earlier={card.earlier ?? ""} now={card.now ?? ""} />;
    case "next_question":
      return null;
  }
}

/** Earlier cards, one line each, so the current card stays the hero. */
function History({
  cards,
  onFeedback,
  onAction,
}: {
  cards: LiveCard[];
  onFeedback: (cardId: string, verdict: Verdict) => void;
  onAction: CardActionHandler;
}) {
  const [open, setOpen] = useState<string | null>(null);
  if (cards.length === 0) return null;
  return (
    <section aria-label="Earlier cards">
      <h3 className="text-detail text-smoke">{PANEL_COPY.earlier}</h3>
      <ul className="mt-1 divide-y divide-cinder border-y border-cinder">
        {[...cards].reverse().map((card) => {
          const expanded = open === card.id;
          return (
            <li key={card.id}>
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setOpen(expanded ? null : card.id)}
                className="flex h-11 w-full items-center gap-3 text-left text-detail transition-instant hover:text-smoke"
              >
                <span className="shrink-0 font-medium text-coal">{KIND_LABEL[card.kind]}</span>
                <span className="min-w-0 flex-1 truncate text-smoke">{card.text}</span>
                <ChevronDown
                  aria-hidden="true"
                  className={cn("size-4 shrink-0 transition-transform", expanded && "rotate-180")}
                />
              </button>
              {expanded ? (
                <div className="pb-3">
                  <CardView card={card} onFeedback={onFeedback} onAction={onAction} />
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/**
 * The call assistant. The newest card is the hero, earlier ones collapse into a history, the next
 * question has its own place and the transcript sits below in smaller text.
 */
export function LivePanel({
  state,
  elapsedSec,
  paused = false,
  checklist = [],
  onFeedback,
  onAsked,
  onCardAction,
  showTranscript = true,
  className,
}: {
  state: LiveState;
  elapsedSec: number;
  paused?: boolean;
  /** The discovery questions to cover on this call. */
  checklist?: ChecklistItem[];
  onFeedback: (cardId: string, verdict: Verdict) => void;
  onAsked: (cardId: string) => void;
  onCardAction?: CardActionHandler;
  /** False when the transcript is shown somewhere else, so the cards get the whole height. */
  showTranscript?: boolean;
  className?: string;
}) {
  const onAction: CardActionHandler = onCardAction ?? (() => undefined);
  const main = state.cards.filter(isMainCard);
  const hero = main.at(-1);
  const earlier = main.slice(0, -1);
  const covered = checklist.filter((q) => state.covered.includes(q.id)).length;
  // What the client said that this card answers, so the link between the call and the card is clear.
  const prompt =
    hero && !["general_knowledge", "sensitive_hold"].includes(hero.kind)
      ? state.transcript.find((line) => line.id === hero.segmentId)
      : undefined;
  const nextQuestion = state.cards.findLast((card) => card.kind === "next_question");

  return (
    <aside
      aria-label="Call assistant"
      className={cn(
        "flex h-full min-h-0 w-full min-w-[380px] max-w-[400px] flex-col gap-4 border-l border-cinder bg-paper p-4",
        className,
      )}
    >
      <header className="space-y-1.5">
        <div className="flex items-center justify-between">
          <ListeningIndicator state={paused ? "paused" : "listening"} />
          <CallTimer seconds={elapsedSec} />
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          <ShareStatus hidden />
          <ConsentStatus status="confirmed" />
        </div>
      </header>

      <Tabs defaultValue="cards" className="flex min-h-0 flex-1 flex-col">
        <TabsList>
          <TabsTrigger value="cards">{PANEL_COPY.tabs.cards}</TabsTrigger>
          <TabsTrigger
            value="tracker"
            aria-label={PANEL_COPY.trackerTab(covered, checklist.length)}
          >
            {PANEL_COPY.tabs.tracker}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="cards" className="min-h-0 flex-1 space-y-4 overflow-y-auto pb-4">
          {hero ? (
            <section aria-label="Current card" aria-live="polite" className="space-y-2">
              {prompt ? (
                <p className="text-detail text-smoke">
                  {PANEL_COPY.clientAsked(prompt.name)}{" "}
                  <span className="text-coal">&ldquo;{prompt.text}&rdquo;</span>
                </p>
              ) : null}
              <CardView card={hero} onFeedback={onFeedback} onAction={onAction} />
            </section>
          ) : (
            <p className="text-sm text-smoke">{PANEL_COPY.listening}</p>
          )}
          {nextQuestion ? (
            <NextQuestion
              question={nextQuestion.text}
              asked={nextQuestion.asked}
              onAsked={() => onAsked(nextQuestion.id)}
            />
          ) : null}
          <History cards={earlier} onFeedback={onFeedback} onAction={onAction} />
        </TabsContent>
        <TabsContent value="tracker" className="min-h-0 flex-1 overflow-y-auto pb-4">
          <Tracker state={state} checklist={checklist} onAsked={onAsked} />
        </TabsContent>
      </Tabs>

      {showTranscript ? (
        <TranscriptStream
          label="Transcript"
          className="h-28 shrink-0 border-t border-cinder pt-3"
          lines={state.transcript.map((line) => ({
            id: line.id,
            speaker: line.speaker,
            name: line.name,
            text: line.text,
          }))}
        />
      ) : null}
    </aside>
  );
}
