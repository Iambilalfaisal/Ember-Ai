"use client";

import { NextQuestion, Sparkline, cn } from "@ember/ui";
import { Check, Circle } from "lucide-react";
import type { LiveCard, LiveState } from "../state/reducer";
import { PANEL_COPY, sentimentLabel } from "./copy";

const T = PANEL_COPY.tracker;

export type ChecklistItem = { id: string; text: string };

const wordCount = (text: string) => (text.trim() ? text.trim().split(/\s+/).length : 0);

/** Share of the words spoken by the rep, from 0 to 1, or null before anyone has spoken. */
export function talkShare(state: LiveState): number | null {
  const rep = state.transcript
    .filter((l) => l.speaker === "rep")
    .reduce((n, l) => n + wordCount(l.text), 0);
  const client = state.transcript
    .filter((l) => l.speaker === "client")
    .reduce((n, l) => n + wordCount(l.text), 0);
  return rep + client === 0 ? null : rep / (rep + client);
}

function Heading({ children, aside }: { children: string; aside?: string }) {
  return (
    <div className="flex items-baseline justify-between">
      <h3 className="text-detail font-medium text-smoke">{children}</h3>
      {aside ? <span className="text-detail text-smoke">{aside}</span> : null}
    </div>
  );
}

export function Tracker({
  state,
  checklist,
  onAsked,
}: {
  state: LiveState;
  checklist: ChecklistItem[];
  onAsked: (cardId: string) => void;
}) {
  const share = talkShare(state);
  const repPct = share === null ? 0 : Math.round(share * 100);
  const latest = state.sentiment.at(-1);
  const objections = state.cards.filter((c) => c.kind === "objection");
  const next: LiveCard | undefined = state.cards.findLast((c) => c.kind === "next_question");
  const done = checklist.filter((q) => state.covered.includes(q.id)).length;

  return (
    <div className="space-y-5">
      <section aria-label={T.checklist}>
        <Heading aside={T.checklistCount(done, checklist.length)}>{T.checklist}</Heading>
        <ul className="mt-2 space-y-1.5">
          {checklist.map((q) => {
            const covered = state.covered.includes(q.id);
            return (
              <li key={q.id} className="flex items-start gap-2 text-sm">
                {covered ? (
                  <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-moss" />
                ) : (
                  <Circle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-smoke" />
                )}
                <span className={cn(covered ? "text-smoke" : "text-coal")}>
                  {q.text}
                  <span className="sr-only">{covered ? ", covered" : ", not yet covered"}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-label={T.talk}>
        <Heading>{T.talk}</Heading>
        {share === null ? (
          <p className="mt-1 text-sm text-smoke">{T.talkEmpty}</p>
        ) : (
          <>
            <div
              className="mt-2 flex h-2 overflow-hidden rounded-pill bg-cinder"
              role="img"
              aria-label={`${T.talkRep} ${repPct}%, ${T.talkClient} ${100 - repPct}%`}
            >
              <span className="bg-iris" style={{ width: `${repPct}%` }} />
            </div>
            <p className="mt-1 flex justify-between text-detail text-coal">
              <span>
                {T.talkRep} {repPct}%
              </span>
              <span>
                {T.talkClient} {100 - repPct}%
              </span>
            </p>
          </>
        )}
      </section>

      <section aria-label={T.sentiment}>
        <Heading>{T.sentiment}</Heading>
        {latest ? (
          <>
            <p className="mt-1 text-sm text-coal">
              <span className="font-medium">{sentimentLabel(latest.score)}.</span> {latest.note}
            </p>
            <Sparkline
              className="mt-2"
              label="Sentiment over the call"
              points={state.sentiment.map((p) => p.score)}
            />
          </>
        ) : (
          <p className="mt-1 text-sm text-smoke">{T.sentimentEmpty}</p>
        )}
      </section>

      <section aria-label={T.objections}>
        <Heading>{T.objections}</Heading>
        {objections.length === 0 ? (
          <p className="mt-1 text-sm text-smoke">{T.objectionsEmpty}</p>
        ) : (
          <ul className="mt-2 space-y-3">
            {objections.map((o) => (
              <li key={o.id} className="text-sm">
                <p className="font-medium text-coal">&ldquo;{o.objection}&rdquo;</p>
                <p className="text-smoke">
                  {T.response}: {o.text}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-label={T.next}>
        <Heading>{T.next}</Heading>
        {next ? (
          <NextQuestion
            className="mt-2"
            question={next.text}
            asked={next.asked}
            onAsked={() => onAsked(next.id)}
          />
        ) : (
          <p className="mt-1 text-sm text-smoke">{T.nextEmpty}</p>
        )}
      </section>

      <section aria-label={T.notes}>
        <Heading>{T.notes}</Heading>
        {state.notes.length === 0 ? (
          <p className="mt-1 text-sm text-smoke">{T.notesEmpty}</p>
        ) : (
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-coal">
            {state.notes.map((n) => (
              <li key={n.id}>{n.text}</li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
