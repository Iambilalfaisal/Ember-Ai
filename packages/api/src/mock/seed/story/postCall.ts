import type { Ticket } from "../../../domain";

// What the Blue Harbor call turns into once it ends: the outcome, the decisions, and the tickets the
// assistant raises. Each ticket quotes the line it came from. Lines are found by a phrase, so a call
// that ended early simply raises fewer tickets.

export type TicketSpec = {
  title: string;
  ownerId: string;
  type: Ticket["type"];
  priority: Ticket["priority"];
  dueInDays: number;
  /** A phrase from the client's line the ticket came from. */
  quoteKey: string;
  description: string;
  acceptance: string[];
};

export const BLUE_HARBOR_OUTCOME = {
  label: "Next step agreed",
  detail:
    "Tom agreed to a two-week paid discovery at the Baltimore site. Nadia holds the budget and is waiting on a written answer about liability. Pricing needs reworking for six sites.",
};

export const BLUE_HARBOR_DECISIONS = [
  "Run a two-week paid discovery at the Baltimore pilot site.",
  "Hold a proposal review with Nadia and Hannah next week.",
  "Rework the pricing for six sites, not four.",
  "Keep the carrier portals in place. The connector runs alongside them.",
];

/** Questions the call left open. A ticket title that starts with `ticketStart` is the task chasing it. */
export const BLUE_HARBOR_OPEN_QUESTIONS: { text: string; ticketStart: string | null }[] = [
  {
    text: "Will we accept liability for a missed delivery window, and what is the cap?",
    ticketStart: "Get a written answer from the",
  },
  {
    text: "How does the move from ECC to S/4HANA change the connector and its dates?",
    ticketStart: "Confirm the S/4HANA",
  },
  {
    text: "Which carriers offer an API, and which only support EDI?",
    ticketStart: "Find which carriers",
  },
  {
    text: "What payback do comparable logistics firms see? Nadia wants a measured example.",
    ticketStart: "Send a worked payback",
  },
  { text: "Contract length and exit terms were not discussed.", ticketStart: null },
];

/** Moments the cards do not show on their own. */
export const BLUE_HARBOR_EXTRA_MOMENTS: {
  quoteKey: string;
  kind: "next_step" | "scope_change";
  title: string;
  detail: string;
}[] = [
  {
    quoteKey: "That works for us",
    kind: "next_step",
    title: "Tom agrees to the next step",
    detail:
      "Two-week paid discovery at Baltimore. He asked for the plan and the security answer today.",
  },
];

export const BLUE_HARBOR_TICKETS: TicketSpec[] = [
  {
    title: "Send the integration plan and the security answer today",
    ownerId: "sam",
    type: "follow_up",
    priority: "high",
    dueInDays: 0,
    quoteKey: "That works for us",
    description:
      "Tom asked for the plan and the security answer in writing today, after agreeing to the discovery.",
    acceptance: [
      "The plan covers the three phases and the six to eight week range.",
      "The security overview is attached.",
      "The liability answer is included once the commercial lead confirms it.",
    ],
  },
  {
    title: "Complete Blue Harbor's security questionnaire",
    ownerId: "rafael",
    type: "technical",
    priority: "normal",
    dueInDays: 5,
    quoteKey: "A questionnaire, and about two weeks",
    description:
      "Lena's security review needs a completed questionnaire and takes about two weeks, so it has to start now.",
    acceptance: [
      "Questionnaire returned to Lena.",
      "Anything the security overview does not cover is flagged.",
    ],
  },
  {
    title: "Confirm the S/4HANA cut-over impact on the connector",
    ownerId: "rafael",
    type: "technical",
    priority: "high",
    dueInDays: 3,
    quoteKey: "ECC to S/4HANA",
    description:
      "The assistant gave a general answer, not one from our documents. Confirm it for Blue Harbor's setup before any date is promised.",
    acceptance: [
      "Cut-over window and freeze dates confirmed with Lena.",
      "Connector target (ECC adapter or S/4HANA directly) recommended.",
    ],
  },
  {
    title: "Find which carriers offer an API and which only support EDI",
    ownerId: "rafael",
    type: "research",
    priority: "normal",
    dueInDays: 4,
    quoteKey: "EDI or through their APIs",
    description:
      "Tom asked whether status should come over EDI or APIs. The answer depends on which carriers Blue Harbor uses.",
    acceptance: ["Carrier list received from Tom.", "Each carrier marked API, EDI or both."],
  },
  {
    title: "Send a worked payback example from a comparable customer",
    ownerId: "priya",
    type: "proposal",
    priority: "normal",
    dueInDays: 3,
    quoteKey: "What payback do companies like ours",
    description:
      "Nadia needs a number with an owner. Send a comparable example with how it was measured, not an industry range.",
    acceptance: [
      "Example is from a logistics or similar customer.",
      "States how the return was measured.",
    ],
  },
  {
    title: "Rework the pricing for six sites",
    ownerId: "sam",
    type: "proposal",
    priority: "high",
    dueInDays: 2,
    quoteKey: "six sites in scope",
    description:
      "Scope grew from four sites to six. Volume discounts start at five sites. Any price exception needs Priya's approval first.",
    acceptance: [
      "Quote covers six sites.",
      "Priya has approved any discount.",
      "Compared with the other vendor on what each quote includes.",
    ],
  },
  {
    title: "Plan the two-week paid discovery at the Baltimore site",
    ownerId: "mei",
    type: "delivery",
    priority: "normal",
    dueInDays: 7,
    quoteKey: "That works for us",
    description: "Tom agreed to the discovery. Propose dates outside the peak weeks Tom named.",
    acceptance: [
      "Start date proposed.",
      "Named contact at the Baltimore site.",
      "Checklist v2 sent to Tom.",
    ],
  },
];
