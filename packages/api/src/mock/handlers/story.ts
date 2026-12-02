import { z } from "zod";
import {
  AddCommentBody,
  LiveTaskBody,
  Call,
  BriefingBundle,
  Briefing,
  AccountProfile,
  PersonProfile,
  Source,
  TeamMember,
  TeamMemberOverview,
  Ticket,
  UpdateTicketBody,
  type TicketColumn,
} from "../../domain";
import { getNow } from "../clock";
import { db, nextId, type Row } from "../db";
import { getCall } from "../logic";
import { toCall } from "../mappers";
import { addDays } from "date-fns";
import { createTicket, moveTicket, readData, toTicket, writeData } from "../tickets";
import { ApiError, notFound, route, type UserRow } from "./shared";

function profile<T>(id: string, schema: z.ZodType<T>): T | null {
  const row = db.profile.findFirst({ where: { id: { equals: id } } });
  return row ? schema.parse(JSON.parse(row.json)) : null;
}

function toMember(row: Row<"member">): TeamMember {
  const user =
    db.user.findFirst({ where: { id: { equals: row.userId } } }) ?? notFound("The person");
  return TeamMember.parse({
    userId: row.userId,
    name: user.name,
    initials: user.initials,
    jobTitle: row.jobTitle,
    workloadPct: row.workloadPct,
    availability: row.availability,
    skills: JSON.parse(row.skillsJson),
  });
}

function ticketByKey(key: string): Row<"task"> {
  // Older tasks have no key yet, so the id works as one too.
  return (
    db.task.findFirst({ where: { key: { equals: key } } }) ??
    db.task.findFirst({ where: { id: { equals: key } } }) ??
    notFound("The ticket")
  );
}

/** Reps work with their own tickets and the ones raised on their own calls. Leads and admins see every ticket. */
function canSeeTicket(user: UserRow, row: Row<"task">): boolean {
  if (user.role !== "rep" || row.ownerId === user.id) return true;
  const origin = readData(row).origin;
  const call = origin ? db.call.findFirst({ where: { id: { equals: origin.callId } } }) : null;
  return call?.repId === user.id;
}

function overview(row: Row<"member">): TeamMemberOverview {
  const now = getNow().toISOString();
  const open = db.task
    .findMany({ where: { ownerId: { equals: row.userId } } })
    .filter((t) => t.status !== "done");
  const calls = db.call
    .getAll()
    .filter((c) => c.status === "live" || (c.status === "upcoming" && c.startsAt >= now))
    .filter((c) => c.repId === row.userId || c.participantsJson.includes(toMember(row).name))
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
    .map((c) => ({
      callId: c.id,
      title: c.title,
      company: db.deal.findFirst({ where: { id: { equals: c.dealId } } })?.company ?? "",
      startsAt: c.startsAt,
    }));
  return TeamMemberOverview.parse({
    ...toMember(row),
    openTickets: open.length,
    overdueTickets: open.filter((t) => t.dueAt < now).length,
    upcomingCalls: calls,
  });
}

export const storyHandlers = [
  route("get", "/calls/:id/briefing", {
    run: ({ user, params }) => {
      const call = getCall(params["id"] ?? "");
      if (user.role === "rep" && call.repId !== user.id) {
        throw new ApiError(403, "forbidden", "That call belongs to someone else.");
      }
      const briefing = profile(`briefing:${call.id}`, Briefing);
      if (!briefing) notFound("The briefing");
      const account =
        profile(`account:${call.dealId}`, AccountProfile) ?? notFound("The company profile");
      const people = db.profile
        .findMany({ where: { kind: { equals: "person" } } })
        .map((r) => PersonProfile.parse(JSON.parse(r.json)))
        .filter((p) =>
          db.contact.findFirst({
            where: { id: { equals: p.contactId }, dealId: { equals: call.dealId } },
          }),
        );
      const sources = briefing.sourceIds
        .map((id) => db.source.findFirst({ where: { id: { equals: id } } }))
        .filter((s): s is Row<"source"> => Boolean(s))
        .map((s) => Source.parse(s));
      const reviewer = db.user.findFirst({ where: { id: { equals: briefing.reviewedById } } });
      return BriefingBundle.parse({
        briefing,
        account,
        people,
        sources,
        reviewerName: reviewer?.name ?? "",
      });
    },
  }),

  route("get", "/sources/:id", {
    run: ({ params }) =>
      Source.parse(
        db.source.findFirst({ where: { id: { equals: params["id"] ?? "" } } }) ??
          notFound("The source"),
      ),
  }),

  route("get", "/team/members", {
    roles: ["lead", "admin"],
    run: () => {
      const rows = db.member.getAll();
      return z.array(TeamMemberOverview).parse(rows.map(overview));
    },
  }),

  route("get", "/team/members/:id", {
    roles: ["lead", "admin"],
    run: ({ params }) => {
      const row =
        db.member.findFirst({ where: { userId: { equals: params["id"] ?? "" } } }) ??
        notFound("The team member");
      return overview(row);
    },
  }),

  route("get", "/tickets", {
    run: ({ user, query }) => {
      const column = query.get("column");
      const assigneeId = query.get("assigneeId");
      const callId = query.get("callId");
      const q = query.get("q")?.toLowerCase();
      const rows = db.task
        .getAll()
        .filter((t) => canSeeTicket(user, t))
        .map(toTicket)
        .filter((t) => !column || t.column === column)
        .filter((t) => !assigneeId || t.ownerId === assigneeId)
        .filter((t) => !callId || t.origin?.callId === callId)
        .filter((t) => !q || t.title.toLowerCase().includes(q) || t.key.toLowerCase().includes(q))
        .sort((a, b) => a.dueAt.localeCompare(b.dueAt));
      return z.array(Ticket).parse(rows);
    },
  }),

  route("get", "/tickets/:key", {
    run: ({ user, params }) => {
      const row = ticketByKey(params["key"] ?? "");
      if (!canSeeTicket(user, row))
        throw new ApiError(403, "forbidden", "That ticket belongs to someone else.");
      return toTicket(row);
    },
  }),

  route("patch", "/tickets/:key", {
    body: UpdateTicketBody,
    run: ({ user, params, body }) => {
      let row = ticketByKey(params["key"] ?? "");
      if (!canSeeTicket(user, row))
        throw new ApiError(403, "forbidden", "That ticket belongs to someone else.");
      const actor = { kind: "user" as const, id: user.id };
      if (body.column) row = moveTicket(row, body.column as TicketColumn, actor);
      const data = readData(row);
      if (body.ownerId && body.ownerId !== row.ownerId) {
        const name =
          db.user.findFirst({ where: { id: { equals: body.ownerId } } })?.name ?? body.ownerId;
        data.activity = [
          ...data.activity,
          { id: nextId("a"), at: getNow().toISOString(), actor, text: `Assigned to ${name}` },
        ];
        row =
          db.task.update({ where: { id: { equals: row.id } }, data: { ownerId: body.ownerId } }) ??
          row;
      }
      if (body.priority && body.priority !== row.priority) {
        data.activity = [
          ...data.activity,
          {
            id: nextId("a"),
            at: getNow().toISOString(),
            actor,
            text: `Priority set to ${body.priority}`,
          },
        ];
        row =
          db.task.update({
            where: { id: { equals: row.id } },
            data: { priority: body.priority },
          }) ?? row;
      }
      if (body.reviewed !== undefined && data.needsReview === body.reviewed) {
        data.needsReview = !body.reviewed;
        data.activity = [
          ...data.activity,
          {
            id: nextId("a"),
            at: getNow().toISOString(),
            actor,
            text: body.reviewed ? "Reviewed" : "Sent back for review",
          },
        ];
      }
      writeData(row, data);
      return toTicket(ticketByKey(params["key"] ?? ""));
    },
  }),

  route("post", "/tickets/:key/comments", {
    body: AddCommentBody,
    run: ({ user, params, body }) => {
      const row = ticketByKey(params["key"] ?? "");
      if (!canSeeTicket(user, row))
        throw new ApiError(403, "forbidden", "That ticket belongs to someone else.");
      const data = readData(row);
      data.comments = [
        ...data.comments,
        {
          id: nextId("c"),
          author: { kind: "user", id: user.id },
          at: getNow().toISOString(),
          text: body.text,
        },
      ];
      writeData(row, data);
      return toTicket(ticketByKey(params["key"] ?? ""));
    },
  }),

  // The rep joins the call: the call moves from upcoming to live. Starting twice is harmless.
  route("post", "/calls/:id/start", {
    run: ({ user, params }) => {
      const call = getCall(params["id"] ?? "");
      if (user.role === "rep" && call.repId !== user.id) {
        throw new ApiError(403, "forbidden", "That call belongs to someone else.");
      }
      if (call.status === "completed")
        throw new ApiError(409, "already_ended", "This call has already ended.");
      const row =
        call.status === "live"
          ? call
          : (db.call.update({ where: { id: { equals: call.id } }, data: { status: "live" } }) ??
            call);
      const company = db.deal.findFirst({ where: { id: { equals: row.dealId } } })?.company ?? "";
      return Call.parse(toCall(row, company));
    },
  }),

  // A task raised during the call. Asking twice about the same moment returns the same ticket.
  route("post", "/calls/:id/live-tasks", {
    body: LiveTaskBody,
    run: ({ user, params, body }) => {
      const call = getCall(params["id"] ?? "");
      if (user.role === "rep" && call.repId !== user.id) {
        throw new ApiError(403, "forbidden", "That call belongs to someone else.");
      }
      const title = LIVE_TASK_TITLE[body.kind](body.role, body.question);
      const existing = db.task
        .findMany({ where: { dealId: { equals: call.dealId } } })
        .find((t) => t.title === title);
      if (existing) return toTicket(existing);

      const assignee = db.user
        .getAll()
        .find((u) => body.role.includes(u.name) || body.role.includes(u.name.split(" ")[0] ?? "~"));
      const owner = body.kind === "hold" ? "priya" : (assignee?.id ?? call.repId);
      const now = getNow();
      const row = createTicket({
        dealId: call.dealId,
        title,
        dueAt: (body.kind === "hold" ? now : addDays(now, 2)).toISOString(),
        ownerId: owner,
        source: "follow_up",
        type: body.kind === "hold" ? "follow_up" : "research",
        priority: body.kind === "hold" ? "urgent" : "normal",
        reporter: { kind: "ai", id: null },
        description: LIVE_TASK_DESCRIPTION[body.kind](body),
        data: {
          needsReview: true,
          activity: [
            {
              id: nextId("a"),
              at: now.toISOString(),
              actor: { kind: "ai", id: null },
              text: "Created by AI during the call, awaiting review",
            },
          ],
          origin: {
            callId: call.id,
            segmentId: `${call.id}-${body.segmentId}`,
            atSec: body.atSec,
            speaker: body.speaker,
            quote: body.quote,
          },
        },
      });
      return toTicket(row);
    },
  }),
];

const LIVE_TASK_TITLE = {
  hold: (role: string, question: string) => `Get a written answer from the ${role}: ${question}`,
  follow_up: (_role: string, question: string) => `Verify and follow up: ${question}`,
  kb_review: (_role: string, question: string) =>
    `Verify and add to the knowledge base: ${question}`,
} as const;

const LIVE_TASK_DESCRIPTION = {
  hold: (b: LiveTaskBody) =>
    `The client asked this on the call and the rep held the answer: "${b.question}" Line used on the call: "${b.suggestion}" The ${b.role} needs to confirm the position so the rep can reply in writing.`,
  follow_up: (b: LiveTaskBody) =>
    `The knowledge base had no answer, so the assistant suggested one from general knowledge. Verify it with ${b.role} before telling the client. Suggestion: "${b.suggestion}"`,
  kb_review: (b: LiveTaskBody) =>
    `The knowledge base had no answer to "${b.question}". After ${b.role} verifies it, add it to the knowledge base. Suggestion to verify: "${b.suggestion}"`,
} as const;
