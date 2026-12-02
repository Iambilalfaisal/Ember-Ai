"use client";

import type { Ticket, TicketPriority } from "@ember/api";
import { StatusPill } from "@ember/ui";
import { PRIORITY_LABEL, TASKS_COPY } from "../copy";

const TONE: Record<TicketPriority, "neutral" | "attention" | "overdue"> = {
  low: "neutral",
  normal: "neutral",
  high: "attention",
  urgent: "overdue",
};

export function PriorityPill({ priority }: { priority: TicketPriority }) {
  return <StatusPill tone={TONE[priority]}>{PRIORITY_LABEL[priority]}</StatusPill>;
}

/** Shown on a ticket the assistant made and nobody has checked yet. */
export function ReviewBadge({ ticket }: { ticket: Pick<Ticket, "needsReview"> }) {
  return ticket.needsReview ? (
    <StatusPill tone="attention">{TASKS_COPY.needsReview}</StatusPill>
  ) : null;
}

export const initialsOf = (name: string) =>
  name
    .split(" ")
    .map((p) => p[0] ?? "")
    .join("")
    .slice(0, 2);
