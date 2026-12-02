import { db } from "../db";
import { json } from "../mappers";
import { daysAgo, daysAhead, type SeedContext } from "./people";

type SuggestionSeed = {
  id: string;
  dealId: string;
  userId: string;
  kind: "set_next_action" | "nudge_draft" | "revive" | "assign_owner";
  title: string;
  why: string;
  facts: string[];
  proposedAction: string;
  dueInDays: number | null;
  assigneeId?: string;
};

// What the copilot has noticed overnight, for each person. Approving one is the demo's key moment: it
// is the only way the copilot changes anything, and every approval lands in the audit log.
const SUGGESTIONS: SuggestionSeed[] = [
  {
    id: "sg-solvex",
    dealId: "solvex",
    userId: "sam",
    kind: "set_next_action",
    title: "Solvex has gone quiet after the proposal",
    why: "The proposal went out 8 days ago and nobody has replied. The follow-up rule for proposals is 7 days.",
    facts: [
      "Proposal sent 8 days ago",
      "Rule: 7 days in Proposal",
      "Last real contact: a call, 8 days ago",
    ],
    proposedAction: "Call Solvex's legal lead about the order form",
    dueInDays: 1,
  },
  {
    id: "sg-ferro",
    dealId: "ferro",
    userId: "sam",
    kind: "nudge_draft",
    title: "Ferro is waiting on the security answers",
    why: "Ferro asked about the security questionnaire 4 days ago and the answer has not gone out.",
    facts: [
      "Asked about SOC 2 on the last call",
      "Questionnaire still open",
      "Contact is a decision maker",
    ],
    proposedAction: "Draft a reply with the security summary",
    dueInDays: 0,
  },
  {
    id: "sg-tarnhelm",
    dealId: "tarnhelm",
    userId: "sam",
    kind: "revive",
    title: "Tarnhelm may be ready to talk again",
    why: "Their budget freeze ended with the new financial year, and their original need still stands.",
    facts: [
      "Lost reason: budget",
      "Original need: connect parcel tracking to their warehouse system",
      "Contact has not opted out",
    ],
    proposedAction: "Ask if the freeze has lifted and offer a short call",
    dueInDays: 2,
  },
  {
    id: "sg-ridgeline",
    dealId: "ridgeline",
    userId: "jules",
    kind: "revive",
    title: "Ridgeline's timing may have changed",
    why: "It has been 96 days since they paused. Their season ends this month.",
    facts: ["Lost reason: bad timing", "Last stage: Qualified", "Contact has not opted out"],
    proposedAction: "Send a short check-in about their new season",
    dueInDays: 2,
  },
  {
    id: "sg-nimbus",
    dealId: "nimbus",
    userId: "priya",
    kind: "assign_owner",
    title: "Nimbus Freight has had no owner for 3 days",
    why: "A request came in and nobody has replied. Jules has the lightest queue today.",
    facts: ["Wrote in 3 days ago", "No owner, no next action", "Jules has 1 open item"],
    proposedAction: "Assign to Jules Park and draft a first reply",
    dueInDays: null,
    assigneeId: "jules",
  },
  // The rest of the team gets their own overnight notes, so every sign-in opens on a working Copilot.
  {
    id: "sg-jules-highline",
    dealId: "highline",
    userId: "jules",
    kind: "nudge_draft",
    title: "Highline is waiting for the revised order form",
    why: "Rosa agreed the scope on yesterday's pricing call and asked for the order form with the second site.",
    facts: [
      "Rosa Delgado agreed the scope yesterday",
      "The revised order form includes the second site",
      "Open question: who signs the order form",
    ],
    proposedAction: "Draft the cover note that goes with the revised order form",
    dueInDays: 0,
  },
  {
    id: "sg-jules-coastal",
    dealId: "coastal",
    userId: "jules",
    kind: "revive",
    title: "Coastal Parcel Systems finished their migration",
    why: "They paused 118 days ago until their warehouse system migration was done. It should be finished by now.",
    facts: [
      "Lost reason: paused for a system migration",
      "Original need: connect parcel tracking to the new warehouse system",
      "Contact has not opted out",
    ],
    proposedAction: "Ask how tracking is working now and share the integration guide",
    dueInDays: 2,
  },
  {
    id: "sg-priya-meridian",
    dealId: "meridian",
    userId: "priya",
    kind: "set_next_action",
    title: "Meridian has had no next action for 6 days",
    why: "Their VP asked for ROI evidence on the discovery call and nothing has been set since. Their board meets next month.",
    facts: [
      "Discovery call 6 days ago",
      "Asked for a similar case study",
      "Board review is next month",
    ],
    proposedAction: "Send the ROI case study and book a 20-minute follow-up",
    dueInDays: 1,
  },
  {
    id: "sg-priya-solvex",
    dealId: "solvex",
    userId: "priya",
    kind: "nudge_draft",
    title: "Solvex has not replied to the proposal",
    why: "The proposal went out 8 days ago. Dana said she would loop in legal and has not come back.",
    facts: ["Proposal sent 8 days ago", "Legal reviews every vendor contract", "No reply since"],
    proposedAction: "Draft a short note asking whether legal has questions",
    dueInDays: 0,
  },
  {
    id: "sg-priya-ridgeline",
    dealId: "ridgeline",
    userId: "priya",
    kind: "revive",
    title: "Ridgeline's season ends this month",
    why: "They paused 96 days ago because of timing. Their busy season is almost over.",
    facts: ["Lost reason: bad timing", "Last stage: Qualified", "Contact has not opted out"],
    proposedAction: "Send a short check-in about their new season",
    dueInDays: 3,
  },
  {
    id: "sg-alex-meridian",
    dealId: "meridian",
    userId: "alex",
    kind: "set_next_action",
    title: "Meridian has no next action",
    why: "The discovery call was 6 days ago and the next step was never set. The owner is Sam.",
    facts: ["Owner: Sam Okafor", "Discovery call 6 days ago", "Waiting on ROI numbers"],
    proposedAction: "Share the ROI case study",
    dueInDays: 1,
  },
  {
    id: "sg-alex-solvex",
    dealId: "solvex",
    userId: "alex",
    kind: "nudge_draft",
    title: "Solvex went quiet after the proposal",
    why: "The proposal went out 8 days ago and nobody has replied. The follow-up rule for proposals is 7 days.",
    facts: ["Proposal sent 8 days ago", "Rule: 7 days in Proposal", "Owner: Sam Okafor"],
    proposedAction: "Draft a follow-up asking whether legal has questions",
    dueInDays: 0,
  },
  {
    id: "sg-alex-coastal",
    dealId: "coastal",
    userId: "alex",
    kind: "revive",
    title: "Coastal Parcel Systems may be ready again",
    why: "Their migration should be done by now, and their original need still stands.",
    facts: ["Paused 118 days ago", "Original need: parcel tracking", "Contact has not opted out"],
    proposedAction: "Ask how tracking is working and offer a short call",
    dueInDays: 2,
  },
  {
    id: "sg-rafael-blue-harbor",
    dealId: "blue-harbor",
    userId: "rafael",
    kind: "nudge_draft",
    title: "Lena is waiting for the architecture diagram",
    why: "Lena asked for one diagram of the carrier portal, SAP and Azure before dates are discussed.",
    facts: [
      "Lena Hoff is the CTO",
      "She wants one observable integration layer",
      "Commitment owed before the proposal review",
    ],
    proposedAction: "Draft the note that goes with the architecture diagram",
    dueInDays: 1,
  },
  {
    id: "sg-rafael-ferro",
    dealId: "ferro",
    userId: "rafael",
    kind: "nudge_draft",
    title: "Ferro still needs the security answers",
    why: "Marcus asked about the security questionnaire 4 days ago. The technical answers are yours.",
    facts: ["Asked about SOC 2", "Questionnaire still open", "Contact is a decision maker"],
    proposedAction: "Draft a reply with the security summary",
    dueInDays: 1,
  },
  {
    id: "sg-mei-blue-harbor",
    dealId: "blue-harbor",
    userId: "mei",
    kind: "set_next_action",
    title: "Blue Harbor's discovery needs a start date",
    why: "Tom agreed a two-week paid discovery at Baltimore. Nobody has booked the kickoff.",
    facts: [
      "Agreed on the last call",
      "Site: Baltimore",
      "Peak season starts in the second week of November",
    ],
    proposedAction: "Book the discovery kickoff with Tom and the Baltimore site lead",
    dueInDays: 2,
  },
  {
    id: "sg-owen-blue-harbor",
    dealId: "blue-harbor",
    userId: "owen",
    kind: "nudge_draft",
    title: "The carrier-portal prototype needs sandbox access",
    why: "The connector prototype cannot start until the client shares a sandbox for the carrier portal.",
    facts: [
      "Priority one: carrier portal to SAP",
      "No sandbox shared yet",
      "Prototype is due in a week",
    ],
    proposedAction: "Draft the request for sandbox access",
    dueInDays: 1,
  },
];

export function seedCopilot(ctx: SeedContext): void {
  for (const s of SUGGESTIONS) {
    db.suggestion.create({
      id: s.id,
      dealId: s.dealId,
      userId: s.userId,
      kind: s.kind,
      title: s.title,
      why: s.why,
      factsJson: json(s.facts),
      proposedAction: s.proposedAction,
      proposedDueAt: s.dueInDays === null ? null : daysAhead(ctx, s.dueInDays),
      assigneeId: s.assigneeId ?? null,
      state: "pending",
    });
  }

  // Yesterday's approvals, so the activity page has a history before the demo starts.
  const history: [number, string, string, string, string, "copilot" | "manual"][] = [
    [
      1,
      "sam",
      "highline",
      "draft_sent",
      'Sent "Revised order form" (written by Ember One from 3 facts)',
      "copilot",
    ],
    [
      1,
      "jules",
      "highline",
      "next_action_set",
      "Next action: Send the revised order form",
      "copilot",
    ],
    [
      2,
      "sam",
      "blue-harbor",
      "tasks_created",
      "Approved the call summary: 3 tasks created",
      "copilot",
    ],
    [
      3,
      "priya",
      "nimbus",
      "stage_changed",
      "Moved from Discovery to Discovery (kept, owner pending)",
      "manual",
    ],
  ];
  history.forEach(([days, userId, dealId, action, summary, via], i) => {
    const deal = db.deal.findFirst({ where: { id: { equals: dealId } } });
    db.audit.create({
      id: `au-seed-${i}`,
      at: daysAgo(ctx, days),
      userId,
      dealId,
      company: deal?.company ?? dealId,
      action,
      summary,
      via,
    });
  });
}
