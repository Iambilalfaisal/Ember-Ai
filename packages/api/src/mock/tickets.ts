import { z } from "zod";
import { TICKET_PREFIX, Ticket, type Actor, type TicketColumn } from "../domain";
import { db, nextId, nextTicketKey, type Row } from "./db";
import { getNow } from "./clock";
import { json } from "./mappers";

// Tickets are tasks with more to them. They live in the task table, so My Day, the copilot and the
// call summary keep working with the same rows; the extra fields are optional and have defaults.

const Data = Ticket.pick({
  acceptance: true,
  subtasks: true,
  origin: true,
  documentIds: true,
  attachments: true,
  comments: true,
  activity: true,
  needsReview: true,
}).extend({ contactName: z.string().nullable() });
export type TicketData = z.infer<typeof Data>;

const emptyData: TicketData = {
  acceptance: [],
  subtasks: [],
  origin: null,
  documentIds: [],
  attachments: [],
  comments: [],
  activity: [],
  needsReview: false,
  contactName: null,
};

export type NewTicket = {
  id?: string;
  key?: string;
  dealId: string;
  title: string;
  dueAt: string;
  ownerId: string;
  source: "manual" | "call_summary" | "follow_up";
  type?: Ticket["type"];
  priority?: Ticket["priority"];
  column?: TicketColumn;
  reporter?: Actor;
  createdAt?: string;
  description?: string;
  data?: Partial<TicketData>;
};

const isDone = (column: TicketColumn) => column === "done";

/** Creates a task with a ticket key and every ticket field filled in. */
export function createTicket(input: NewTicket): Row<"task"> {
  const column = input.column ?? "todo";
  const reporter = input.reporter ?? { kind: "user", id: input.ownerId };
  const createdAt = input.createdAt ?? getNow().toISOString();
  const data: TicketData = {
    ...emptyData,
    ...input.data,
    activity: input.data?.activity ?? [
      {
        id: nextId("a"),
        at: createdAt,
        actor: reporter,
        text: reporter.kind === "ai" ? "Created by AI" : "Created",
      },
    ],
  };
  return db.task.create({
    id: input.id ?? nextId("t"),
    dealId: input.dealId,
    title: input.title,
    dueAt: input.dueAt,
    ownerId: input.ownerId,
    status: isDone(column) ? "done" : "open",
    source: input.source,
    key: input.key ?? nextTicketKey(TICKET_PREFIX),
    type: input.type ?? "follow_up",
    priority: input.priority ?? "normal",
    column,
    reporterKind: reporter.kind,
    reporterId: reporter.id,
    createdAt,
    description: input.description ?? "",
    dataJson: json(data),
  });
}

export const readData = (row: Row<"task">): TicketData =>
  row.dataJson ? Data.parse({ ...emptyData, ...JSON.parse(row.dataJson) }) : emptyData;

export function toTicket(row: Row<"task">): Ticket {
  const data = readData(row);
  const deal = db.deal.findFirst({ where: { id: { equals: row.dealId } } });
  const column = (row.column as TicketColumn | null) ?? (row.status === "done" ? "done" : "todo");
  return Ticket.parse({
    id: row.id,
    dealId: row.dealId,
    title: row.title,
    dueAt: row.dueAt,
    ownerId: row.ownerId,
    status: row.status,
    source: row.source,
    key: row.key ?? row.id,
    type: row.type ?? "follow_up",
    priority: row.priority ?? "normal",
    column,
    reporter: { kind: row.reporterKind ?? "user", id: row.reporterId ?? row.ownerId },
    createdAt: row.createdAt ?? row.dueAt,
    description: row.description ?? "",
    company: deal?.company ?? "",
    ...data,
  });
}

export function writeData(row: Row<"task">, data: TicketData): void {
  db.task.update({ where: { id: { equals: row.id } }, data: { dataJson: json(data) } });
}

/** Moves a ticket between columns and keeps the older open/done status in step. */
export function moveTicket(row: Row<"task">, column: TicketColumn, actor: Actor): Row<"task"> {
  const data = readData(row);
  const from = (row.column as TicketColumn | null) ?? (row.status === "done" ? "done" : "todo");
  if (from !== column) {
    data.activity = [
      ...data.activity,
      {
        id: nextId("a"),
        at: getNow().toISOString(),
        actor,
        text: `Status changed from ${LABEL[from]} to ${LABEL[column]}`,
      },
    ];
  }
  return (
    db.task.update({
      where: { id: { equals: row.id } },
      data: { column, status: isDone(column) ? "done" : "open", dataJson: json(data) },
    }) ?? row
  );
}

const LABEL: Record<TicketColumn, string> = {
  todo: "To do",
  in_progress: "In progress",
  in_review: "In review",
  done: "Done",
};
