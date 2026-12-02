"use client";

import {
  useBriefing,
  useCall,
  useEndCall,
  useLiveTask,
  useScenario,
  useStartCall,
  type Call,
  type LiveEvent,
  type LiveTaskBody,
} from "@ember/api";
import {
  Button,
  EmptyState,
  ErrorState,
  Segmented,
  Skeleton,
  TranscriptStream,
  buttonVariants,
  cn,
} from "@ember/ui";
import {
  LivePanel,
  MockLiveSession,
  useLiveSession,
  type CardActionId,
  type LiveCard,
  type PlaybackSpeed,
} from "@ember/live";
import { Pause, Play, RotateCcw, SkipForward } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { CallStage } from "../components/CallStage";
import { LIVE_COPY } from "../copy";

export function LiveCallScreen({ callId }: { callId: string }) {
  const call = useCall(callId);
  const scenario = useScenario(callId);

  if (call.isPending || (scenario.isPending && !scenario.isError)) {
    return (
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px]" aria-busy="true">
        <Skeleton className="h-96 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }
  if (call.isError) {
    return (
      <ErrorState
        title="Couldn't load this call"
        description="Check your connection and try again."
        onRetry={() => void call.refetch()}
      />
    );
  }
  const info = call.data.call;
  if (info.status === "completed") {
    return (
      <EmptyState
        title="This call has ended"
        description="Its summary and answers are in the call library."
        action={
          <Link href={`/calls/${info.id}`} className={cn(buttonVariants({ variant: "secondary" }))}>
            Open call
          </Link>
        }
      />
    );
  }
  if (scenario.isError) {
    return (
      <EmptyState
        title="No scripted call for this one"
        description="The demo plays a script for the Blue Harbor call. Open that call from My Day to see the assistant at work."
        action={
          <Link href="/calls" className={cn(buttonVariants({ variant: "secondary" }))}>
            Open calls
          </Link>
        }
      />
    );
  }
  return <Stage call={info} events={scenario.data} />;
}

function Stage({ call, events }: { call: Call; events: LiveEvent[] }) {
  const router = useRouter();
  // The script is read once. Refreshing data during the call must not restart it.
  const [session] = useState(() => new MockLiveSession(events));
  const { state, playback, feedback, markAsked, recordAction } = useLiveSession(session);
  const end = useEndCall();
  const start = useStartCall();
  const liveTask = useLiveTask();
  const briefing = useBriefing(call.id);
  const checklist = briefing.data?.briefing.questions ?? [];

  const { mutate: markLive } = start;
  useEffect(() => {
    void session.start(call.id);
    // The call moves from upcoming to live. Telling the backend twice does no harm.
    markLive(call.id);
    return () => {
      void session.end();
    };
  }, [session, call.id, markLive]);

  /** What the client said in the line where the question was asked. */
  const bodyFor = (card: LiveCard, kind: LiveTaskBody["kind"]): LiveTaskBody | null => {
    const line = state.transcript.find((l) => l.id === card.segmentId);
    if (!line || !card.question) return null;
    return {
      kind,
      question: card.question,
      segmentId: line.id,
      atSec: Math.round(line.atMs / 1000),
      speaker: line.name,
      quote: line.text,
      role: card.needsRole ?? card.verifyWith ?? "",
      suggestion: card.text,
    };
  };

  // A question only another role can answer gets its task the moment the card appears.
  const requested = useRef(new Set<string>());
  const { mutateAsync: createLiveTask } = liveTask;
  useEffect(() => {
    if (state.cards.length === 0) requested.current.clear();
    for (const card of state.cards) {
      if (card.kind !== "sensitive_hold" || card.done.task || requested.current.has(card.id))
        continue;
      const body = bodyFor(card, "hold");
      if (!body) continue;
      requested.current.add(card.id);
      createLiveTask({ callId: call.id, body })
        .then((ticket) => recordAction(card.id, "task", ticket.key))
        .catch(() => {
          requested.current.delete(card.id);
          toast.error(LIVE_COPY.taskFailed);
        });
    }
    // bodyFor reads the transcript, which changes constantly; only the cards decide when to run.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.cards, call.id, createLiveTask, recordAction]);

  const onCardAction = (card: LiveCard, action: CardActionId) => {
    if (action === "copied") {
      void navigator.clipboard?.writeText(card.text).catch(() => undefined);
      recordAction(card.id, "copied", LIVE_COPY.copied);
      return;
    }
    const body = bodyFor(card, action === "task" ? "follow_up" : "kb_review");
    if (!body) return;
    createLiveTask({ callId: call.id, body })
      .then((ticket) => recordAction(card.id, action, LIVE_COPY.taskCreated(ticket.key)))
      .catch(() => toast.error(LIVE_COPY.taskFailed));
  };

  const endCall = async () => {
    await session.end();
    const { elapsedMs } = session.snapshot();
    try {
      // Not mutate with callbacks: ending the call refreshes the call, which unmounts this stage before
      // the callbacks would run.
      await end.mutateAsync({
        id: call.id,
        body: {
          durationMin: Math.max(1, Math.round(elapsedMs / 60_000)),
          transcript: state.transcript
            .filter((line) => !line.partial)
            .map((line) => ({
              id: line.id,
              speaker: line.speaker,
              name: line.name,
              text: line.text,
              atSec: Math.round(line.atMs / 1000),
            })),
          sentiment: state.sentiment.map((p) => ({
            atSec: Math.round(p.atMs / 1000),
            score: p.score,
            note: p.note,
          })),
          covered: state.covered,
          cards: state.cards.map((card) => ({
            id: card.id,
            kind: card.kind,
            text: card.text,
            source: card.source,
            atSec: Math.round(card.atMs / 1000),
            verdict: card.verdict,
          })),
        },
      });
      router.push(`/calls/${call.id}`);
    } catch {
      toast.error(LIVE_COPY.endFailed);
      void session.start(call.id);
    }
  };

  return (
    <div className="flex min-h-[32rem] flex-col gap-4 lg:h-[calc(100dvh-8.5rem)]">
      <div
        role="group"
        aria-label="Demo controls"
        className="flex flex-wrap items-center gap-3 border-b border-cinder pb-3"
      >
        <p className="text-detail text-smoke">{LIVE_COPY.scripted}</p>
        <div className="ml-auto flex items-center gap-2">
          <Button
            size="sm"
            onClick={() => (playback.playing ? session.pause() : session.play())}
            disabled={playback.finished}
          >
            {playback.playing ? (
              <Pause aria-hidden="true" className="size-3.5" />
            ) : (
              <Play aria-hidden="true" className="size-3.5" />
            )}
            {playback.playing ? LIVE_COPY.pause : LIVE_COPY.play}
          </Button>
          <Button
            size="sm"
            onClick={() => session.jumpToNextQuestion()}
            disabled={playback.nextQuestionAtMs === null}
          >
            <SkipForward aria-hidden="true" className="size-3.5" />
            {LIVE_COPY.nextQuestion}
          </Button>
          <Button size="sm" onClick={() => session.restart()}>
            <RotateCcw aria-hidden="true" className="size-3.5" />
            {LIVE_COPY.restart}
          </Button>
          <Segmented
            label={LIVE_COPY.speed}
            value={String(playback.speed) as "1" | "2" | "4"}
            onValueChange={(value) => session.setSpeed(Number(value) as PlaybackSpeed)}
            options={[
              { value: "1", label: "1×" },
              { value: "2", label: "2×" },
              { value: "4", label: "4×" },
            ]}
          />
        </div>
      </div>
      {playback.finished ? (
        <p role="status" className="text-sm text-coal">
          {LIVE_COPY.finished}
        </p>
      ) : null}
      <div className="grid min-h-0 flex-1 gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        <CallStage
          participants={call.participants}
          onEnd={() => void endCall()}
          ending={end.isPending}
          speaking={state.transcript.findLast((line) => !line.partial)?.name ?? null}
        >
          <h2 className="mb-2 text-sm font-semibold text-coal">{LIVE_COPY.transcript}</h2>
          <TranscriptStream
            label="Transcript"
            large
            className="min-h-0 flex-1 rounded-panel border border-cinder bg-paper p-4"
            lines={state.transcript.map((line) => ({
              id: line.id,
              speaker: line.speaker,
              name: line.name,
              text: line.text,
            }))}
          />
        </CallStage>
        <div data-tour="live-panel" className="flex min-h-0 flex-col">
          <LivePanel
            state={state}
            elapsedSec={playback.elapsedMs / 1000}
            paused={!playback.playing && !playback.finished}
            checklist={checklist}
            onFeedback={feedback}
            onAsked={markAsked}
            onCardAction={onCardAction}
            showTranscript={false}
            className="min-h-0 flex-1 rounded-panel border"
          />
        </div>
      </div>
    </div>
  );
}
