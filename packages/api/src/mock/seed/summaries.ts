import { addDays } from "date-fns";

export type SummaryContent = {
  keyPoints: string[];
  clientQuestions: string[];
  commitments: { text: string; dueAt: string }[];
  nextAction: string;
  blocker: string;
};

/** The draft summary a call produces when it ends. The Blue Harbor one matches the scripted live call. */
export function draftSummaryFor(
  call: { scenarioId: string | null; title: string },
  openQuestions: string[],
  now: Date,
): SummaryContent {
  if (call.scenarioId === "blue-harbor") {
    return {
      keyPoints: [
        "Integration runs in three phases over six to eight weeks, with the ERP connector first.",
        "Blue Harbor now has six sites in scope, not four. Volume discounts start at five sites, so the pricing needs reworking.",
        "The price is higher than another vendor's. Sam will compare what each quote includes.",
        "Lena's security review needs a questionnaire and takes about two weeks.",
        "Next step agreed: a two-week paid discovery at the Baltimore site and a proposal review next week.",
      ],
      clientQuestions: [
        "How long does integration take with SAP?",
        "How does a move from ECC to S/4HANA usually affect an integration like this?",
        "How is pricing structured, and what is included?",
        "What does your data protection look like?",
        "Is it better to get shipment status over EDI or through carrier APIs?",
        "What payback do companies like ours normally see on shipment visibility?",
        "How do you handle the carrier portals?",
        "If your connector causes a missed delivery window, will you accept liability, and what is the cap?",
      ],
      commitments: [
        {
          text: "Send the integration plan and the security answer today",
          dueAt: now.toISOString(),
        },
        {
          text: "Reply in writing on liability once the commercial lead confirms",
          dueAt: now.toISOString(),
        },
        {
          text: "Send a worked payback example from a comparable customer",
          dueAt: addDays(now, 3).toISOString(),
        },
      ],
      nextAction: "Send the integration plan and the security answer today",
      blocker: "Liability and the cap are not confirmed by the commercial lead yet",
    };
  }
  return {
    keyPoints: [`Discussed: ${call.title.toLowerCase()}.`],
    clientQuestions: openQuestions.slice(0, 2),
    commitments: [{ text: "Send a written follow-up", dueAt: addDays(now, 1).toISOString() }],
    nextAction: "Send a written follow-up",
    blocker: "",
  };
}
