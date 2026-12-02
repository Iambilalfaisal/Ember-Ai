"use client";

import {
  ApiError,
  useAddComment,
  useTicket,
  useUpdateTicket,
  useUsers,
  type Actor,
  type Ticket,
  type TicketColumn,
  type TicketPriority,
} from "@ember/api";
import { Button, EmptyState, ErrorState, Skeleton, StatusPill, Textarea } from "@ember/ui";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { dateTime } from "@/lib/format";
import { PriorityPill, ReviewBadge } from "../components/TicketBits";
import { COLUMN_LABEL, COLUMN_ORDER, PRIORITY_LABEL, TICKET_COPY, TYPE_LABEL } from "../copy";

const selectClass =
  "h-9 rounded-control border border-smoke bg-paper px-2 text-sm text-coal transition-instant hover:border-iris focus-visible:border-iris";

const mmss = (sec: number) =>
  `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;

export function TicketScreen({ ticketKey }: { ticketKey: string }) {
  const router = useRouter();
  const { data, isPending, isError, error, refetch } = useTicket(ticketKey);
  const users = useUsers();
  const update = useUpdateTicket();

  const who = (a: Actor) =>
    a.kind === "ai" ? TICKET_COPY.ai : (users.data?.find((u) => u.id === a.id)?.name ?? "Someone");

  const back = (
    <Button type="button" variant="ghost" onClick={() => router.back()}>
      {TICKET_COPY.back}
    </Button>
  );

  if (isPending) {
    return (
      <div className="space-y-4" aria-busy="true">
        <Skeleton className="h-10 w-1/2" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }
  if (isError) {
    const missing = error instanceof ApiError && error.status === 404;
    return (
      <div className="space-y-4">
        {back}
        {missing ? (
          <EmptyState title={TICKET_COPY.notFound} description={TICKET_COPY.notFoundHint} />
        ) : (
          <ErrorState
            title={TICKET_COPY.loadFailed}
            description="Check your connection and try again."
            onRetry={() => void refetch()}
          />
        )}
      </div>
    );
  }

  const t: Ticket = data;
  const change = (body: Parameters<typeof update.mutate>[0]["body"]) =>
    update.mutate({ key: t.key, body }, { onError: () => toast.error(TICKET_COPY.updateFailed) });

  return (
    <article className="space-y-6" aria-label={t.key}>
      <div className="space-y-3">
        {back}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-detail font-medium tabular-nums text-smoke">{t.key}</span>
          <StatusPill tone="neutral">{TYPE_LABEL[t.type]}</StatusPill>
          <PriorityPill priority={t.priority} />
          <ReviewBadge ticket={t} />
        </div>
        <h2 className="text-xl font-semibold text-coal">{t.title}</h2>
      </div>

      {t.needsReview ? (
        <section
          aria-label={TICKET_COPY.reviewBanner}
          className="flex flex-wrap items-center gap-3 rounded-panel border border-flare bg-ash p-4"
        >
          <div className="min-w-0 flex-1 basis-64">
            <p className="font-medium text-coal">{TICKET_COPY.reviewBanner}</p>
            <p className="text-sm text-smoke">{TICKET_COPY.reviewHint}</p>
          </div>
          <Button
            type="button"
            disabled={update.isPending}
            onClick={() => change({ reviewed: true })}
          >
            {TICKET_COPY.markReviewed}
          </Button>
        </section>
      ) : null}

      <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
        <Field label={TICKET_COPY.status} htmlFor="ticket-status">
          <select
            id="ticket-status"
            value={t.column}
            disabled={update.isPending}
            onChange={(e) => change({ column: e.target.value as TicketColumn })}
            className={selectClass}
          >
            {COLUMN_ORDER.map((c) => (
              <option key={c} value={c}>
                {COLUMN_LABEL[c]}
              </option>
            ))}
          </select>
        </Field>
        <Field label={TICKET_COPY.priority} htmlFor="ticket-priority">
          <select
            id="ticket-priority"
            value={t.priority}
            disabled={update.isPending}
            onChange={(e) => change({ priority: e.target.value as TicketPriority })}
            className={selectClass}
          >
            {(Object.keys(PRIORITY_LABEL) as TicketPriority[]).map((p) => (
              <option key={p} value={p}>
                {PRIORITY_LABEL[p]}
              </option>
            ))}
          </select>
        </Field>
        <Field label={TICKET_COPY.assignee} htmlFor="ticket-assignee">
          <select
            id="ticket-assignee"
            value={t.ownerId}
            disabled={update.isPending}
            onChange={(e) => change({ ownerId: e.target.value })}
            className={selectClass}
          >
            {(users.data ?? []).map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label={TICKET_COPY.due}>
          <span className="text-sm text-coal">{dateTime(t.dueAt)}</span>
        </Field>
        <Field label={TICKET_COPY.reporter}>
          <span className="text-sm text-coal">{who(t.reporter)}</span>
        </Field>
        <Field label={TICKET_COPY.company}>
          <Link
            href={`/deals/${t.dealId}`}
            className="text-sm text-coal underline underline-offset-2 hover:text-iris"
          >
            {t.company}
          </Link>
          {t.contactName ? (
            <span className="block text-detail text-smoke">
              {TICKET_COPY.contact}: {t.contactName}
            </span>
          ) : null}
        </Field>
      </dl>

      {t.origin ? (
        <section aria-label={TICKET_COPY.origin} className="space-y-2">
          <h3 className="text-sm font-semibold text-coal">{TICKET_COPY.origin}</h3>
          <blockquote className="rounded-panel border border-cinder bg-ash p-4">
            <p className="text-coal">“{t.origin.quote}”</p>
            <footer className="mt-2 text-detail text-smoke">
              {TICKET_COPY.originAt(t.origin.speaker, mmss(t.origin.atSec))}
            </footer>
          </blockquote>
          <div className="flex flex-wrap gap-3 text-sm">
            <Link
              href={`/calls/${t.origin.callId}?t=${t.origin.segmentId}`}
              className="text-iris underline underline-offset-2"
            >
              {TICKET_COPY.openInTranscript}
            </Link>
            <Link
              href={`/calls/${t.origin.callId}`}
              className="text-smoke underline underline-offset-2 hover:text-coal"
            >
              {TICKET_COPY.openCall}
            </Link>
          </div>
        </section>
      ) : null}

      <Block title={TICKET_COPY.description}>
        <p className="max-w-prose whitespace-pre-line text-sm text-coal">{t.description}</p>
      </Block>

      {t.acceptance.length > 0 ? (
        <Block title={TICKET_COPY.acceptance}>
          <ul className="space-y-1 text-sm text-coal">
            {t.acceptance.map((a) => (
              <li key={a.id} className="flex gap-2">
                <input
                  type="checkbox"
                  checked={a.done}
                  readOnly
                  aria-label={a.text}
                  className="mt-1 accent-iris"
                />
                <span className={a.done ? "text-smoke line-through" : ""}>{a.text}</span>
              </li>
            ))}
          </ul>
        </Block>
      ) : null}

      {t.subtasks.length > 0 ? (
        <Block title={TICKET_COPY.subtasks}>
          <ul className="space-y-1 text-sm text-coal">
            {t.subtasks.map((s) => (
              <li key={s.id} className="flex gap-2">
                <input
                  type="checkbox"
                  checked={s.done}
                  readOnly
                  aria-label={s.title}
                  className="mt-1 accent-iris"
                />
                <span className={s.done ? "text-smoke line-through" : ""}>{s.title}</span>
              </li>
            ))}
          </ul>
        </Block>
      ) : null}

      {t.attachments.length > 0 ? (
        <Block title={TICKET_COPY.attachments}>
          <ul className="space-y-1 text-sm text-coal">
            {t.attachments.map((a) => (
              <li key={a.id}>
                {a.name} <span className="text-detail text-smoke">{a.sizeKb} KB</span>
              </li>
            ))}
          </ul>
        </Block>
      ) : null}

      <Comments ticket={t} who={who} />

      <Block title={TICKET_COPY.activity}>
        <ol className="space-y-2 border-l border-cinder pl-4 text-sm">
          {t.activity.map((a) => (
            <li key={a.id}>
              <p className="text-coal">
                {who(a.actor)} <span className="text-smoke">{a.text}</span>
              </p>
              <p className="text-detail tabular-nums text-smoke">{dateTime(a.at)}</p>
            </li>
          ))}
        </ol>
      </Block>
    </article>
  );
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <dt className="text-detail text-smoke">
        {htmlFor ? <label htmlFor={htmlFor}>{label}</label> : label}
      </dt>
      <dd>{children}</dd>
    </div>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className="space-y-2">
      <h3 className="text-sm font-semibold text-coal">{title}</h3>
      {children}
    </section>
  );
}

function Comments({ ticket, who }: { ticket: Ticket; who: (a: Actor) => string }) {
  const add = useAddComment();
  const [text, setText] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = text.trim();
    if (!value) return;
    add.mutate(
      { key: ticket.key, text: value },
      {
        onSuccess: () => setText(""),
        onError: () => toast.error(TICKET_COPY.commentFailed),
      },
    );
  };
  return (
    <Block title={TICKET_COPY.comments}>
      {ticket.comments.length === 0 ? (
        <p className="text-sm text-smoke">{TICKET_COPY.noComments}</p>
      ) : (
        <ul className="space-y-3">
          {ticket.comments.map((c) => (
            <li key={c.id} className="rounded-panel border border-cinder bg-paper p-3">
              <p className="text-detail text-smoke">
                {who(c.author)} · <span className="tabular-nums">{dateTime(c.at)}</span>
              </p>
              <p className="mt-1 text-sm text-coal">{c.text}</p>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={submit} className="space-y-2">
        <Textarea
          aria-label={TICKET_COPY.addComment}
          placeholder={TICKET_COPY.commentPlaceholder}
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
        />
        <Button type="submit" disabled={add.isPending || !text.trim()}>
          {TICKET_COPY.post}
        </Button>
      </form>
    </Block>
  );
}
