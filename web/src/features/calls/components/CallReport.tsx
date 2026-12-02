"use client";

import { useCallReport, useTickets, useUsers } from "@ember/api";
import { ErrorState, Skeleton, Sparkline, StatusPill, formatDuration } from "@ember/ui";
import Link from "next/link";
import { dateTime } from "@/lib/format";
import { MOMENT_LABEL, REPORT_COPY as C } from "../copy";

function Heading({ children }: { children: string }) {
  return <h3 className="text-detail font-medium text-smoke">{children}</h3>;
}

/** What the call produced: outcome, how it went, the moments that mattered, decisions, open questions, tasks. */
export function CallReport({ callId }: { callId: string }) {
  const report = useCallReport(callId);
  const tickets = useTickets({ callId });
  const users = useUsers();

  if (report.isPending) {
    return (
      <div className="space-y-3" aria-busy="true">
        <Skeleton className="h-6 w-56" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }
  if (report.isError) {
    return (
      <ErrorState
        title={C.loadFailed}
        description={C.retryHint}
        onRetry={() => void report.refetch()}
      />
    );
  }

  const r = report.data;
  const owner = (id: string) => users.data?.find((u) => u.id === id)?.name ?? id;
  const byKey = new Map((tickets.data ?? []).map((t) => [t.key, t]));
  const created = r.ticketKeys.flatMap((k) => {
    const t = byKey.get(k);
    return t ? [t] : [];
  });

  return (
    <section
      aria-label="Call report"
      className="grid gap-x-10 gap-y-6 rounded-panel border border-cinder bg-paper p-5 shadow-card lg:grid-cols-2"
    >
      <div className="lg:col-span-2" aria-label={C.outcome} role="group">
        <Heading>{C.outcome}</Heading>
        <p className="mt-1 text-lg font-semibold text-coal">{r.outcome.label}</p>
        {r.outcome.detail ? (
          <p className="mt-1 max-w-[72ch] text-sm text-coal">{r.outcome.detail}</p>
        ) : null}
      </div>

      <div aria-label={C.sentiment} role="group">
        <Heading>{C.sentiment}</Heading>
        {r.sentiment.points.length === 0 ? (
          <p className="mt-1 text-sm text-smoke">{C.sentimentNone}</p>
        ) : (
          <>
            <p className="mt-1 text-sm font-medium text-coal">{r.sentiment.label}</p>
            <Sparkline
              className="mt-2"
              label={C.sentimentLine}
              points={r.sentiment.points.map((p) => p.score)}
            />
          </>
        )}
        {r.talkRepPct !== null ? (
          <p className="mt-3 text-sm text-coal">
            <span className="text-smoke">{C.talk}: </span>
            {C.talkValue(r.talkRepPct)}
          </p>
        ) : null}
      </div>

      <div aria-label={C.decisions} role="group">
        <Heading>{C.decisions}</Heading>
        {r.decisions.length === 0 ? (
          <p className="mt-1 text-sm text-smoke">{C.decisionsNone}</p>
        ) : (
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-coal">
            {r.decisions.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        )}
      </div>

      <div className="lg:col-span-2" aria-label={C.moments} role="group">
        <Heading>{C.moments}</Heading>
        {r.keyMoments.length === 0 ? (
          <p className="mt-1 text-sm text-smoke">{C.momentsNone}</p>
        ) : (
          <ol className="mt-2 divide-y divide-cinder border-y border-cinder">
            {r.keyMoments.map((m) => (
              <li key={m.id} className="flex flex-wrap items-start gap-x-4 gap-y-1 py-2.5 text-sm">
                <span className="w-12 shrink-0 text-detail text-smoke">
                  {formatDuration(m.atSec)}
                </span>
                <StatusPill tone="neutral">{MOMENT_LABEL[m.kind]}</StatusPill>
                <div className="min-w-[14rem] flex-1">
                  <p className="font-medium text-coal">{m.title}</p>
                  <p className="max-w-[72ch] text-smoke">{m.detail}</p>
                </div>
                {m.segmentId ? (
                  <Link
                    href={`/calls/${callId}?t=${m.segmentId}`}
                    aria-label={`${C.openTranscript}: ${m.title}`}
                    className="text-detail text-iris-ink underline underline-offset-2"
                  >
                    {C.openTranscript}
                  </Link>
                ) : null}
              </li>
            ))}
          </ol>
        )}
      </div>

      <div aria-label={C.open} role="group">
        <Heading>{C.open}</Heading>
        {r.openQuestions.length === 0 ? (
          <p className="mt-1 text-sm text-smoke">{C.openNone}</p>
        ) : (
          <ul className="mt-1 space-y-2 text-sm text-coal">
            {r.openQuestions.map((q) => (
              <li key={q.id}>
                {q.text}{" "}
                {q.ticketKey ? (
                  <Link
                    href={`/tasks/${q.ticketKey}`}
                    className="text-iris-ink underline underline-offset-2"
                  >
                    {q.ticketKey}
                  </Link>
                ) : (
                  <span className="text-smoke">{C.noTask}</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div aria-label={C.tasks} role="group">
        <Heading>{C.tasks}</Heading>
        {tickets.isPending ? (
          <Skeleton className="mt-2 h-20 w-full" />
        ) : created.length === 0 ? (
          <p className="mt-1 text-sm text-smoke">{C.tasksNone}</p>
        ) : (
          <ul className="mt-1 divide-y divide-cinder">
            {created.map((t) => (
              <li key={t.key} className="py-2 text-sm">
                <Link
                  href={`/tasks/${t.key}`}
                  className="font-medium text-coal underline underline-offset-2"
                >
                  <span className="text-smoke">{t.key}</span> {t.title}
                </Link>
                <p className="text-detail text-smoke">
                  {owner(t.ownerId)}, {C.due(dateTime(t.dueAt))}
                  {t.needsReview ? `. ${C.needsReview}` : `. ${C.reviewed}`}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
