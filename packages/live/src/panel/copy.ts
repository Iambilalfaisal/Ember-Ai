// Every label on the live panel, in one place.

export const PANEL_COPY = {
  tabs: { cards: "Cards", tracker: "Call tracker" },
  trackerTab: (done: number, total: number) => `Call tracker, ${done} of ${total} covered`,
  listening: "Listening. Answers appear here when the client asks a question.",
  clientAsked: (name: string) => `${name} asked:`,
  earlier: "Earlier on this call",
  actions: {
    task: "Create follow-up task",
    kb: "Add to KB after verification",
    copy: "Copy",
    copied: "Copied",
    creatingTask: "Creating the task",
  },
  autoTask: (key: string) => `Task ${key} created and assigned`,
  tracker: {
    checklist: "Discovery questions",
    checklistCount: (done: number, total: number) => `${done} of ${total} covered`,
    talk: "Talk ratio",
    talkRep: "You",
    talkClient: "Client",
    talkEmpty: "Nobody has spoken yet.",
    sentiment: "Client sentiment",
    sentimentEmpty: "No reading yet.",
    objections: "Objections and responses",
    objectionsEmpty: "None heard so far.",
    response: "Suggested response",
    next: "Next best question",
    nextEmpty: "A suggestion appears as the conversation develops.",
    notes: "Running notes",
    notesEmpty: "Notes are added as the call goes on.",
  },
} as const;

export const KIND_LABEL = {
  answer: "Answer",
  not_confirmed: "Not confirmed",
  objection: "Objection",
  contradiction: "Changed from earlier",
  next_question: "Ask next",
  general_knowledge: "General knowledge",
  sensitive_hold: "Needs confirmation",
} as const;

export function sentimentLabel(score: number): string {
  if (score >= 0.35) return "Positive";
  if (score <= -0.2) return "Negative";
  return "Neutral";
}
