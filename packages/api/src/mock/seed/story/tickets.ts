import { subDays } from "date-fns";
import type { Actor, Ticket } from "../../../domain";
import { db, nextId } from "../../db";
import { createTicket, readData, writeData } from "../../tickets";
import { daysAhead, daysAgo, iso, type SeedContext } from "../people";
import { DISCOVERY_CALL_ID, discoveryLine, discoverySegmentId } from "./discovery";

// The tickets that came out of the earlier Blue Harbor calls. They are what the team is working on
// when the live call starts, and they show what a finished call turns into.

const AI: Actor = { kind: "ai", id: null };
const user = (id: string): Actor => ({ kind: "user", id });

type Seed = {
  key: string;
  title: string;
  ownerId: string;
  type: Ticket["type"];
  priority: Ticket["priority"];
  column: Ticket["column"];
  dueInDays: number;
  line: number;
  description: string;
  acceptance: string[];
  subtasks: [string, boolean][];
  documentIds: string[];
  attachments?: Ticket["attachments"];
  comments?: [Actor, number, string][];
  /** Days ago, who, what: events after creation. */
  history: [number, Actor, string][];
};

const SEEDS: Seed[] = [
  {
    key: "NOVA-131",
    title:
      "Draft the architecture diagram: carrier portal to SAP through an Azure integration layer",
    ownerId: "rafael",
    type: "technical",
    priority: "high",
    column: "in_review",
    dueInDays: 1,
    line: 7,
    description:
      "Lena asked for a diagram before any dates. Show the carrier portal, the new connector, the Azure integration layer and the SAP interfaces, and mark where each connection gets an owner and monitoring.",
    acceptance: [
      "Shows the three build phases and what is live after each",
      "Marks the SAP interfaces that fall inside the S/4HANA freeze window",
      "Names an owner and an alert for every connection",
    ],
    subtasks: [
      ["Sketch the current batch flow", true],
      ["Draw the target layer on Azure", true],
      ["Mark the freeze-window boundary", false],
    ],
    documentIds: ["doc-integration-v3"],
    attachments: [
      {
        id: "att-131",
        name: "blue-harbor-integration-architecture-v2.png",
        kind: "diagram",
        sizeKb: 412,
      },
    ],
    comments: [
      [
        AI,
        3,
        "Lena asked for a diagram and said she does not want slides. I have kept this to one page and no deck.",
      ],
      [
        user("rafael"),
        2,
        "Draft v2 is attached. I still need the freeze dates from Lena before I can mark the SAP boundary.",
      ],
      [user("priya"), 1, "Looks clear. Please add the owner column before it goes to Lena."],
    ],
    history: [
      [3, user("sam"), "Assigned to Rafael Costa"],
      [3, user("rafael"), "Status changed from To do to In progress"],
      [1, user("rafael"), "Status changed from In progress to In review"],
    ],
  },
  {
    key: "NOVA-132",
    title: "Size the first phase and write the proposal range for Nadia",
    ownerId: "sam",
    type: "proposal",
    priority: "high",
    column: "in_progress",
    dueInDays: 2,
    line: 12,
    description:
      "Tom said Nadia will want a number. Combine Rafael's sizing with our pricing guide and give a range with what it includes. Any discount or exception needs Priya before it is written down.",
    acceptance: [
      "Range covers the ERP connector, onboarding for every pilot site and a named support lead",
      "States the assumptions behind the range",
      "Priya has reviewed it before it is sent",
    ],
    subtasks: [
      ["Get Rafael's effort estimate", true],
      ["Apply the current pricing guide", false],
      ["Priya review", false],
    ],
    documentIds: ["doc-pricing-v5", "doc-workorders"],
    attachments: [
      { id: "att-132", name: "blue-harbor-first-phase-sizing.xlsx", kind: "sheet", sizeKb: 58 },
    ],
    comments: [
      [
        AI,
        3,
        "Nadia's post says every purchase needs a named owner and a number it will move. The range should name both.",
      ],
      [user("sam"), 2, "Waiting for Rafael's estimate. I will write the range tomorrow morning."],
    ],
    history: [
      [3, AI, "Assigned to Sam Okafor based on the account owner"],
      [2, user("sam"), "Status changed from To do to In progress"],
    ],
  },
  {
    key: "NOVA-133",
    title: "Confirm Baltimore as the pilot site and agree data access",
    ownerId: "mei",
    type: "delivery",
    priority: "normal",
    column: "todo",
    dueInDays: 5,
    line: 9,
    description:
      "Tom wants to start at Baltimore and see it running before peak season. Confirm the site, who gives us read access to the carrier portal files, and a date when someone from their team is available.",
    acceptance: [
      "Pilot site and a named contact confirmed in writing",
      "Access method agreed with Lena's team",
    ],
    subtasks: [
      ["Email Tom to confirm the site", false],
      ["Agree an access method with Lena", false],
    ],
    documentIds: ["doc-checklist-v2"],
    history: [[3, user("priya"), "Assigned to Mei Lin Tan"]],
  },
  {
    key: "NOVA-134",
    title: "Prototype the carrier-portal connector against a sandbox",
    ownerId: "owen",
    type: "technical",
    priority: "normal",
    column: "in_progress",
    dueInDays: 6,
    line: 6,
    description:
      "Build the first connector the way Rafael described: carrier portal events in, validated, and written to a queue that SAP can read.",
    acceptance: [
      "Malformed confirmations are rejected with a reason, not lost",
      "Runs against the sandbox with sample files",
    ],
    subtasks: [
      ["Parse the nightly batch format", true],
      ["Validate and queue", false],
      ["Write a short runbook", false],
    ],
    documentIds: ["doc-integration-v3"],
    comments: [[user("owen"), 2, "Parsing works on the three sample files. Validation next."]],
    history: [
      [3, user("rafael"), "Assigned to Owen Blake"],
      [2, user("owen"), "Status changed from To do to In progress"],
    ],
  },
  {
    key: "NOVA-135",
    title: "Complete Lena's security questionnaire when it arrives",
    ownerId: "rafael",
    type: "research",
    priority: "high",
    column: "todo",
    dueInDays: 7,
    line: 10,
    description:
      "Lena's security team will send a questionnaire and takes about two weeks to review. Answer only from the security overview and the data handling FAQ. Anything not covered goes to Priya, not into the answer.",
    acceptance: [
      "Every answer cites a document and section",
      "Items not covered are listed for Priya",
    ],
    subtasks: [
      ["Collect current security evidence", false],
      ["Answer the questionnaire", false],
    ],
    documentIds: ["doc-security", "doc-data-faq"],
    comments: [
      [
        AI,
        3,
        "Lena said no current report means no conversation. Please check the security overview is current before answering.",
      ],
    ],
    history: [[3, AI, "Assigned to Rafael Costa as solutions architect"]],
  },
  {
    key: "NOVA-136",
    title: "Review how malformed batch files fail today",
    ownerId: "owen",
    type: "research",
    priority: "low",
    column: "done",
    dueInDays: -1,
    line: 2,
    description:
      "Find out what happens to a malformed confirmation file, and how long it takes to notice.",
    acceptance: ["Failure modes written up in two paragraphs"],
    subtasks: [
      ["Read the loader script", true],
      ["List failure modes", true],
    ],
    documentIds: [],
    comments: [
      [
        user("owen"),
        1,
        "Three failure modes. The worst is a partial file that loads without an error.",
      ],
    ],
    history: [
      [3, user("rafael"), "Assigned to Owen Blake"],
      [2, user("owen"), "Status changed from To do to In progress"],
      [1, user("owen"), "Status changed from In progress to Done"],
    ],
  },
  {
    key: "NOVA-137",
    title: "Send Lena two carrier migration stories",
    ownerId: "sam",
    type: "follow_up",
    priority: "normal",
    column: "done",
    dueInDays: -2,
    line: 5,
    description:
      "Lena asked whether we have done a single integration layer for another carrier. Send the work-order case study and the regional manufacturer ROI story.",
    acceptance: ["Both stories sent to Lena with a short note"],
    subtasks: [],
    documentIds: ["doc-workorders", "doc-roi"],
    history: [
      [3, AI, "Assigned to Sam Okafor"],
      [2, user("sam"), "Status changed from To do to Done"],
    ],
  },
  {
    key: "NOVA-138",
    title: "Book a proposal review with Nadia and Hannah",
    ownerId: "priya",
    type: "follow_up",
    priority: "normal",
    column: "todo",
    dueInDays: 4,
    line: 13,
    description:
      "Sam promised a review once the range is ready. Nadia decides and Hannah reviews terms, so invite both.",
    acceptance: ["Both invited with a one-page agenda", "Held after the range is approved"],
    subtasks: [],
    documentIds: [],
    attachments: [{ id: "att-138", name: "proposal-review-agenda.docx", kind: "doc", sizeKb: 24 }],
    history: [[3, AI, "Assigned to Priya Nair as sales lead"]],
  },
  {
    key: "NOVA-139",
    title: "Map the nightly batch file format and the causes of rejected lines",
    ownerId: "owen",
    type: "technical",
    priority: "normal",
    column: "in_review",
    dueInDays: 1,
    line: 3,
    description:
      "Tom's two people fix rejected lines by hand. List each rejection reason and how often it happens in the sample files.",
    acceptance: ["Top five rejection reasons listed with counts"],
    subtasks: [
      ["Count rejection reasons in samples", true],
      ["Write the summary", true],
    ],
    documentIds: [],
    comments: [
      [
        user("owen"),
        1,
        "Five reasons found. Missing carrier code is 41 percent of rejected lines.",
      ],
    ],
    history: [
      [3, user("rafael"), "Assigned to Owen Blake"],
      [1, user("owen"), "Status changed from In progress to In review"],
    ],
  },
  {
    key: "NOVA-140",
    title: "Draft the project plan around the S/4HANA freeze windows",
    ownerId: "mei",
    type: "delivery",
    priority: "normal",
    column: "todo",
    dueInDays: 8,
    line: 8,
    description:
      "Lena said SAP interfaces freeze for six weeks around cutover. Ask her for the exact dates, then lay out the three phases so that nothing touching SAP falls inside the freeze.",
    acceptance: ["Plan shows freeze dates and what happens before and after"],
    subtasks: [
      ["Get freeze dates from Lena", false],
      ["Draft the plan", false],
    ],
    documentIds: ["doc-checklist-v2"],
    history: [[3, AI, "Assigned to Mei Lin Tan as project manager"]],
  },
  {
    key: "NOVA-141",
    title: "Write the one-page data processing summary for Nadia",
    ownerId: "sam",
    type: "follow_up",
    priority: "normal",
    column: "in_progress",
    dueInDays: 3,
    line: 11,
    description:
      "Nadia will ask who processes the data. Summarise what we store, where, who can see it and how long we keep it, using the data handling FAQ only.",
    acceptance: ["One page, every statement taken from the data handling FAQ"],
    subtasks: [],
    documentIds: ["doc-data-faq", "doc-security"],
    attachments: [
      { id: "att-141", name: "data-processing-summary-draft.docx", kind: "doc", sizeKb: 31 },
    ],
    comments: [
      [
        AI,
        3,
        "Nadia calls every vendor a data processor she answers for. Keep it factual and cite the document.",
      ],
    ],
    history: [
      [3, AI, "Assigned to Sam Okafor"],
      [1, user("sam"), "Status changed from To do to In progress"],
    ],
  },
];

/** The call ended 4 days ago at 15:50; the tickets were created a few minutes later. */
const CREATED_DAYS_AGO = 4;

export function seedStoryTickets(ctx: SeedContext): void {
  const at = (daysBack: number, minute = 0) => {
    const d = subDays(ctx.now, daysBack);
    d.setUTCHours(15, 55 + minute, 0, 0);
    return iso(d);
  };

  for (const s of SEEDS) {
    const line = discoveryLine(s.line);
    const createdAt = at(CREATED_DAYS_AGO);
    createTicket({
      id: `t-${s.key.toLowerCase()}`,
      key: s.key,
      dealId: "blue-harbor",
      title: s.title,
      dueAt: daysAhead(ctx, s.dueInDays),
      ownerId: s.ownerId,
      source: "call_summary",
      type: s.type,
      priority: s.priority,
      column: s.column,
      reporter: AI,
      createdAt,
      description: s.description,
      data: {
        acceptance: s.acceptance.map((text, i) => ({
          id: `${s.key}-ac${i + 1}`,
          text,
          done: s.column === "done",
        })),
        subtasks: s.subtasks.map(([title, done], i) => ({
          id: `${s.key}-st${i + 1}`,
          title,
          done,
        })),
        origin: {
          callId: DISCOVERY_CALL_ID,
          segmentId: discoverySegmentId(s.line),
          atSec: line.atSec,
          speaker: line.name,
          quote: line.text,
        },
        documentIds: s.documentIds,
        attachments: s.attachments ?? [],
        contactName: line.speaker === "client" ? line.name : null,
        comments: (s.comments ?? []).map(([author, ago, text], i) => ({
          id: `${s.key}-c${i + 1}`,
          author,
          at: at(ago, i * 7),
          text,
        })),
        activity: [
          {
            id: nextId("a"),
            at: createdAt,
            actor: AI,
            text: "Created by AI from the call summary",
          },
          ...s.history.map(([ago, actor, text]) => ({
            id: nextId("a"),
            at: at(ago, 12),
            actor,
            text,
          })),
        ],
      },
    });
  }

  // The intro-call task already existed. Give it the same detail so it opens like the others.
  const legacy = db.task.findFirst({ where: { id: { equals: "t-2" } } });
  if (legacy) {
    const data = readData(legacy);
    writeData(legacy, {
      ...data,
      origin: {
        callId: "call-blue-harbor-intro",
        segmentId: "call-blue-harbor-intro-s5",
        atSec: 200,
        speaker: "Tom Reyes",
        quote: "I also need to know how long integration takes before I take this to my IT lead.",
      },
      documentIds: ["doc-integration-v3"],
      contactName: "Tom Reyes",
      acceptance: [
        {
          id: "NOVA-102-ac1",
          text: "Three phases with dates, tied to the S/4HANA freeze windows",
          done: false,
        },
        { id: "NOVA-102-ac2", text: "Reviewed by Rafael before it is sent", done: false },
      ],
      comments: [
        {
          id: "NOVA-102-c1",
          author: AI,
          at: daysAgo(ctx, 3),
          text: "Tom has asked for this twice, including by email three days ago. It is the oldest open promise on this account.",
        },
      ],
    });
    db.task.update({
      where: { id: { equals: "t-2" } },
      data: {
        description:
          "Promised on the intro call. Tom needs it before he takes the project to Lena. Use the integration guide and Rafael's architecture diagram.",
        type: "follow_up",
        priority: "urgent",
      },
    });
  }
}
