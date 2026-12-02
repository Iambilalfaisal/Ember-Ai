"use client";

import { useMembers } from "@ember/api";
import { EmptyState, ErrorState, Skeleton, StatusPill } from "@ember/ui";
import Link from "next/link";
import { PEOPLE_COPY } from "../copy";

/** One card per team member with how loaded they are. Each opens that person's page. */
export function PeopleView() {
  const { data, isPending, isError, refetch } = useMembers();
  if (isPending) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-36 w-full" />
        ))}
      </div>
    );
  }
  if (isError) {
    return (
      <ErrorState
        title={PEOPLE_COPY.loadFailed}
        description={PEOPLE_COPY.retryHint}
        onRetry={() => void refetch()}
      />
    );
  }
  if (data.length === 0) {
    return <EmptyState title={PEOPLE_COPY.emptyTitle} description={PEOPLE_COPY.emptyHint} />;
  }
  return (
    <ul aria-label={PEOPLE_COPY.peopleLabel} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {data.map((m) => (
        <li key={m.userId}>
          <Link
            href={`/team/members/${m.userId}`}
            className="block h-full rounded-panel border border-cinder bg-paper p-4 shadow-card transition-instant hover:border-iris"
          >
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ash text-sm font-semibold text-coal"
              >
                {m.initials}
              </span>
              <span className="min-w-0">
                <span className="block font-medium text-coal">{m.name}</span>
                <span className="block text-detail text-smoke">{m.jobTitle}</span>
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={PEOPLE_COPY.workload(m.workloadPct)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={m.workloadPct}
              className="mt-3 h-1.5 overflow-hidden rounded-full bg-ash"
            >
              <div className="h-full bg-iris" style={{ width: `${m.workloadPct}%` }} />
            </div>
            <p className="mt-1 text-detail text-smoke">{PEOPLE_COPY.workload(m.workloadPct)}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-detail text-smoke">
              <span>{PEOPLE_COPY.openTickets(m.openTickets)}</span>
              {m.overdueTickets > 0 ? (
                <StatusPill tone="overdue">
                  {PEOPLE_COPY.overdueTickets(m.overdueTickets)}
                </StatusPill>
              ) : null}
              <span>{PEOPLE_COPY.upcoming(m.upcomingCalls.length)}</span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
