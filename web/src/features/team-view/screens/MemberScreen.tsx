"use client";

import { ApiError, useMember, useTickets } from "@ember/api";
import { Button, EmptyState, ErrorState, Skeleton } from "@ember/ui";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { dateTime } from "@/lib/format";
import { COLUMN_LABEL, COLUMN_ORDER, PriorityPill, ReviewBadge } from "@/features/tasks";
import { PEOPLE_COPY } from "../copy";

export function MemberScreen({ memberId }: { memberId: string }) {
  const router = useRouter();
  const member = useMember(memberId);
  const tickets = useTickets({ assigneeId: memberId });
  const back = (
    <Button type="button" variant="ghost" onClick={() => router.back()}>
      {PEOPLE_COPY.back}
    </Button>
  );

  if (member.isPending) {
    return (
      <div className="space-y-4" aria-busy="true">
        <Skeleton className="h-16 w-1/2" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }
  if (member.isError) {
    const missing = member.error instanceof ApiError && member.error.status === 404;
    return (
      <div className="space-y-4">
        {back}
        {missing ? (
          <EmptyState title={PEOPLE_COPY.notFound} description={PEOPLE_COPY.notFoundHint} />
        ) : (
          <ErrorState
            title={PEOPLE_COPY.loadFailed}
            description={PEOPLE_COPY.retryHint}
            onRetry={() => void member.refetch()}
          />
        )}
      </div>
    );
  }
  const m = member.data;
  return (
    <div className="space-y-6">
      {back}
      <header className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-12 items-center justify-center rounded-full bg-ash font-semibold text-coal"
        >
          {m.initials}
        </span>
        <div>
          <h2 className="text-xl font-semibold text-coal">{m.name}</h2>
          <p className="text-sm text-smoke">{m.jobTitle}</p>
        </div>
      </header>

      <dl className="grid gap-4 sm:grid-cols-2">
        <div>
          <dt className="text-detail text-smoke">{PEOPLE_COPY.availability}</dt>
          <dd className="text-sm text-coal">{m.availability}</dd>
          <dd className="text-detail text-smoke">{PEOPLE_COPY.workload(m.workloadPct)}</dd>
        </div>
        <div>
          <dt className="text-detail text-smoke">{PEOPLE_COPY.skills}</dt>
          <dd>
            <ul className="mt-1 flex flex-wrap gap-2">
              {m.skills.map((s) => (
                <li key={s} className="rounded-full bg-ash px-2 py-0.5 text-detail text-coal">
                  {s}
                </li>
              ))}
            </ul>
          </dd>
        </div>
      </dl>

      <section aria-label={PEOPLE_COPY.calls} className="space-y-2">
        <h3 className="text-sm font-semibold text-coal">{PEOPLE_COPY.calls}</h3>
        {m.upcomingCalls.length === 0 ? (
          <p className="text-sm text-smoke">{PEOPLE_COPY.noCalls}</p>
        ) : (
          <ul className="divide-y divide-cinder rounded-panel border border-cinder bg-paper">
            {m.upcomingCalls.map((c) => (
              <li key={c.callId} className="px-4 py-3 text-sm">
                <Link href={`/calls/${c.callId}`} className="font-medium text-coal hover:text-iris">
                  {c.title}
                </Link>
                <span className="block text-detail text-smoke">
                  {c.company} · {dateTime(c.startsAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-label={PEOPLE_COPY.tickets} className="space-y-3">
        <h3 className="text-sm font-semibold text-coal">{PEOPLE_COPY.tickets}</h3>
        {tickets.isPending ? (
          <Skeleton className="h-24 w-full" />
        ) : tickets.isError ? (
          <ErrorState
            title={PEOPLE_COPY.loadFailed}
            description={PEOPLE_COPY.retryHint}
            onRetry={() => void tickets.refetch()}
          />
        ) : tickets.data.length === 0 ? (
          <p className="text-sm text-smoke">{PEOPLE_COPY.noTickets}</p>
        ) : (
          COLUMN_ORDER.map((column) => {
            const rows = tickets.data.filter((t) => t.column === column);
            if (rows.length === 0) return null;
            return (
              <div key={column} className="space-y-1">
                <h4 className="text-detail font-medium text-smoke">
                  {COLUMN_LABEL[column]} ({rows.length})
                </h4>
                <ul className="divide-y divide-cinder rounded-panel border border-cinder bg-paper">
                  {rows.map((t) => (
                    <li key={t.id} className="flex flex-wrap items-center gap-2 px-4 py-3 text-sm">
                      <span className="text-detail tabular-nums text-smoke">{t.key}</span>
                      <Link
                        href={`/tasks/${t.key}`}
                        className="min-w-0 flex-1 basis-56 text-coal hover:text-iris"
                      >
                        {t.title}
                      </Link>
                      <PriorityPill priority={t.priority} />
                      <ReviewBadge ticket={t} />
                    </li>
                  ))}
                </ul>
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}
