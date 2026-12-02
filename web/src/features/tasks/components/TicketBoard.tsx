"use client";

import type { Ticket, TicketColumn, User } from "@ember/api";
import { cn } from "@ember/ui";
import Link from "next/link";
import { dateTime } from "@/lib/format";
import { useNow } from "@/lib/useNow";
import { COLUMN_LABEL, COLUMN_ORDER, TASKS_COPY } from "../copy";
import { PriorityPill, ReviewBadge } from "./TicketBits";

const selectClass =
  "h-8 rounded-control border border-smoke bg-paper px-2 text-detail text-coal transition-instant hover:border-iris focus-visible:border-iris";

/** Four columns. Cards open the ticket, and a select moves one between columns. */
export function TicketBoard({
  tickets,
  users,
  onMove,
  busy,
}: {
  tickets: Ticket[];
  users: User[];
  onMove: (ticket: Ticket, column: TicketColumn) => void;
  busy: boolean;
}) {
  const now = useNow();
  const name = (id: string) => users.find((u) => u.id === id)?.name ?? TASKS_COPY.unassigned;
  return (
    <div
      role="group"
      aria-label={TASKS_COPY.boardLabel}
      className="grid gap-4 md:grid-cols-2 xl:grid-cols-4"
    >
      {COLUMN_ORDER.map((column) => {
        const cards = tickets.filter((t) => t.column === column);
        return (
          <section
            key={column}
            aria-label={COLUMN_LABEL[column]}
            className="min-w-0 rounded-panel border border-cinder bg-ash p-3"
          >
            <h3 className="flex items-baseline justify-between text-sm font-semibold text-coal">
              {COLUMN_LABEL[column]}
              <span className="text-detail font-normal text-smoke">{cards.length}</span>
            </h3>
            {cards.length === 0 ? (
              <p className="mt-3 text-detail text-smoke">{TASKS_COPY.emptyColumn}</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {cards.map((t) => {
                  const overdue = t.column !== "done" && new Date(t.dueAt).getTime() < now;
                  return (
                    <li
                      key={t.key}
                      className="space-y-2 rounded-control border border-cinder bg-paper p-3 shadow-card"
                    >
                      <Link
                        href={`/tasks/${t.key}`}
                        className="block text-sm font-medium text-coal underline-offset-2 hover:underline"
                      >
                        <span className="text-detail text-smoke">{t.key}</span> {t.title}
                      </Link>
                      <p className="text-detail text-smoke">
                        {t.company}. {name(t.ownerId)}.{" "}
                        <span className={cn(overdue && "font-medium text-flare")}>
                          {overdue ? TASKS_COPY.overdue : TASKS_COPY.due(dateTime(t.dueAt))}
                        </span>
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        <PriorityPill priority={t.priority} />
                        <ReviewBadge ticket={t} />
                      </div>
                      <select
                        aria-label={`Move ${t.key}`}
                        value={t.column}
                        disabled={busy}
                        onChange={(e) => onMove(t, e.target.value as TicketColumn)}
                        className={selectClass}
                      >
                        {COLUMN_ORDER.map((c) => (
                          <option key={c} value={c}>
                            {COLUMN_LABEL[c]}
                          </option>
                        ))}
                      </select>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
