import { z } from "zod";
import { isoDate } from "./common";
import { Task } from "./deals";

// The call-to-delivery story: what the team knows before a call, and the tickets that come out of it.
// Everything here is fictional demo data. Records point at each other by id, so a ticket can name the
// call and the transcript moment it came from, and the briefing can name the source of every claim.

/** The prefix of every ticket key, for example NOVA-142. */
export const TICKET_PREFIX = "NOVA";

// ---------- Team ----------

export const TeamMember = z.object({
  userId: z.string(),
  name: z.string(),
  initials: z.string(),
  jobTitle: z.string(),
  /** How much of their week is committed, 0 to 100. */
  workloadPct: z.number(),
  availability: z.string(),
  skills: z.array(z.string()),
});
export type TeamMember = z.infer<typeof TeamMember>;

export const TeamMemberOverview = TeamMember.extend({
  openTickets: z.number().int(),
  overdueTickets: z.number().int(),
  upcomingCalls: z.array(
    z.object({
      callId: z.string(),
      title: z.string(),
      company: z.string(),
      startsAt: isoDate,
    }),
  ),
});
export type TeamMemberOverview = z.infer<typeof TeamMemberOverview>;

// ---------- Sources and research ----------

export const sourceKinds = [
  "linkedin_post",
  "linkedin_comment",
  "linkedin_share",
  "press_release",
  "news",
  "job_posting",
  "review",
  "filing",
  "website",
  "crm_note",
  "email",
  "call",
] as const;
export const SourceKind = z.enum(sourceKinds);
export type SourceKind = z.infer<typeof SourceKind>;

/** One thing the research looked at. The excerpt is the part that was used. */
export const Source = z.object({
  id: z.string(),
  kind: SourceKind,
  title: z.string(),
  publisher: z.string(),
  date: isoDate,
  excerpt: z.string(),
});
export type Source = z.infer<typeof Source>;

export const AccountProfile = z.object({
  dealId: z.string(),
  name: z.string(),
  overview: z.string(),
  industry: z.string(),
  size: z.string(),
  hq: z.string(),
  founded: z.number().int(),
  revenueBand: z.string(),
  funding: z.array(
    z.object({ round: z.string(), amount: z.string(), date: isoDate, investors: z.string() }),
  ),
  techStack: z.array(z.object({ area: z.string(), tools: z.string() })),
  news: z.array(
    z.object({ title: z.string(), date: isoDate, summary: z.string(), sourceId: z.string() }),
  ),
  hiring: z.array(
    z.object({
      roles: z.string(),
      count: z.number().int(),
      signal: z.string(),
      sourceId: z.string(),
    }),
  ),
  competitors: z.array(z.object({ name: z.string(), note: z.string() })),
  reviews: z.array(
    z.object({ site: z.string(), rating: z.string(), theme: z.string(), sourceId: z.string() }),
  ),
});
export type AccountProfile = z.infer<typeof AccountProfile>;

export const PersonProfile = z.object({
  contactId: z.string(),
  name: z.string(),
  title: z.string(),
  tenure: z.string(),
  summary: z.string(),
  careers: z.array(
    z.object({ title: z.string(), company: z.string(), years: z.string(), note: z.string() }),
  ),
  education: z.array(z.string()),
  activity: z.array(
    z.object({
      date: isoDate,
      kind: z.enum(["post", "comment", "share"]),
      summary: z.string(),
      sourceId: z.string(),
    }),
  ),
  cares: z.array(
    z.object({ topic: z.string(), evidence: z.string(), sourceIds: z.array(z.string()) }),
  ),
  style: z.object({
    summary: z.string(),
    evidence: z.array(z.object({ text: z.string(), sourceId: z.string().nullable() })),
  }),
});
export type PersonProfile = z.infer<typeof PersonProfile>;

export const Briefing = z.object({
  callId: z.string(),
  dealId: z.string(),
  researchedAt: isoDate,
  reviewedById: z.string(),
  reviewedAt: isoDate,
  snapshot: z.object({
    goal: z.string(),
    desiredNextStep: z.string(),
    stageNote: z.string(),
    dealSize: z.string(),
    attendeeContactIds: z.array(z.string()),
  }),
  relationship: z.array(
    z.object({
      id: z.string(),
      at: isoDate,
      kind: z.enum(["email", "call", "crm_note"]),
      summary: z.string(),
      memberId: z.string(),
      sourceId: z.string().nullable(),
    }),
  ),
  painPoints: z.array(
    z.object({
      id: z.string(),
      pain: z.string(),
      evidence: z.string(),
      sourceIds: z.array(z.string()),
    }),
  ),
  talkingPoints: z.array(z.string()),
  questions: z.array(z.object({ id: z.string(), text: z.string(), topic: z.string() })),
  objections: z.array(z.object({ id: z.string(), objection: z.string(), response: z.string() })),
  landmines: z.array(z.object({ topic: z.string(), why: z.string() })),
  caseStudies: z.array(z.object({ documentId: z.string(), why: z.string() })),
  trail: z.array(
    z.object({
      at: isoDate,
      step: z.string(),
      detail: z.string(),
      count: z.number().int().nullable(),
    }),
  ),
  sourceIds: z.array(z.string()),
});
export type Briefing = z.infer<typeof Briefing>;

/** Everything the briefing screen needs, resolved in one request. */
export const BriefingBundle = z.object({
  briefing: Briefing,
  account: AccountProfile,
  people: z.array(PersonProfile),
  sources: z.array(Source),
  reviewerName: z.string(),
});
export type BriefingBundle = z.infer<typeof BriefingBundle>;

// ---------- Tickets ----------

export const ticketColumns = ["todo", "in_progress", "in_review", "done"] as const;
export const TicketColumn = z.enum(ticketColumns);
export type TicketColumn = z.infer<typeof TicketColumn>;

export const ticketTypes = ["follow_up", "research", "technical", "proposal", "delivery"] as const;
export const TicketType = z.enum(ticketTypes);
export type TicketType = z.infer<typeof TicketType>;

export const ticketPriorities = ["low", "normal", "high", "urgent"] as const;
export const TicketPriority = z.enum(ticketPriorities);
export type TicketPriority = z.infer<typeof TicketPriority>;

export const Actor = z.object({ kind: z.enum(["ai", "user"]), id: z.string().nullable() });
export type Actor = z.infer<typeof Actor>;

export const TicketOrigin = z.object({
  callId: z.string(),
  segmentId: z.string(),
  atSec: z.number(),
  speaker: z.string(),
  quote: z.string(),
});
export type TicketOrigin = z.infer<typeof TicketOrigin>;

export const Ticket = Task.extend({
  key: z.string(),
  type: TicketType,
  priority: TicketPriority,
  column: TicketColumn,
  reporter: Actor,
  createdAt: isoDate,
  description: z.string(),
  acceptance: z.array(z.object({ id: z.string(), text: z.string(), done: z.boolean() })),
  subtasks: z.array(z.object({ id: z.string(), title: z.string(), done: z.boolean() })),
  origin: TicketOrigin.nullable(),
  company: z.string(),
  contactName: z.string().nullable(),
  documentIds: z.array(z.string()),
  attachments: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      kind: z.enum(["doc", "diagram", "sheet"]),
      sizeKb: z.number(),
    }),
  ),
  comments: z.array(z.object({ id: z.string(), author: Actor, at: isoDate, text: z.string() })),
  /** Made by the assistant and not yet looked at by a person. */
  needsReview: z.boolean(),
  activity: z.array(z.object({ id: z.string(), at: isoDate, actor: Actor, text: z.string() })),
});
export type Ticket = z.infer<typeof Ticket>;

export const UpdateTicketBody = z.object({
  column: TicketColumn.optional(),
  ownerId: z.string().optional(),
  priority: TicketPriority.optional(),
  /** True once a person has checked a ticket the assistant made. */
  reviewed: z.boolean().optional(),
});
export type UpdateTicketBody = z.infer<typeof UpdateTicketBody>;

export const AddCommentBody = z.object({ text: z.string().min(1) });
export type AddCommentBody = z.infer<typeof AddCommentBody>;

/** A task raised from the live call: a held question, a follow-up to verify, or a note for the knowledge base. */
export const liveTaskKinds = ["hold", "follow_up", "kb_review"] as const;
export const LiveTaskBody = z.object({
  kind: z.enum(liveTaskKinds),
  question: z.string().min(1),
  /** The transcript line the question was asked in, as the live call numbers it. */
  segmentId: z.string().min(1),
  atSec: z.number(),
  speaker: z.string(),
  /** What the client said, in full. Kept on the ticket as its origin. */
  quote: z.string().min(1),
  /** The role or person who must confirm. */
  role: z.string(),
  /** The holding line or the suggested answer, for the ticket description. */
  suggestion: z.string(),
});
export type LiveTaskBody = z.infer<typeof LiveTaskBody>;

// ---------- After the call ----------

export const momentKinds = [
  "answered",
  "suggested",
  "held",
  "objection",
  "scope_change",
  "next_step",
] as const;
export const MomentKind = z.enum(momentKinds);
export type MomentKind = z.infer<typeof MomentKind>;

/** What the call produced, beyond the written summary: how it went, the moments that mattered, the work it created. */
export const CallReport = z.object({
  callId: z.string(),
  outcome: z.object({ label: z.string(), detail: z.string() }),
  sentiment: z.object({
    label: z.string(),
    points: z.array(z.object({ atSec: z.number(), score: z.number(), note: z.string() })),
  }),
  /** Share of the words spoken by our side, 0 to 100. Null when there is no transcript. */
  talkRepPct: z.number().nullable(),
  keyMoments: z.array(
    z.object({
      id: z.string(),
      atSec: z.number(),
      kind: MomentKind,
      title: z.string(),
      detail: z.string(),
      /** The transcript line to jump to. */
      segmentId: z.string().nullable(),
    }),
  ),
  decisions: z.array(z.string()),
  openQuestions: z.array(
    z.object({ id: z.string(), text: z.string(), ticketKey: z.string().nullable() }),
  ),
  /** Keys of the tickets this call created, in the order they were made. */
  ticketKeys: z.array(z.string()),
});
export type CallReport = z.infer<typeof CallReport>;
