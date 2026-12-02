import type { Call } from "@ember/api";

export const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "upcoming", label: "Upcoming" },
  { value: "completed", label: "Completed" },
] as const;

export type StatusFilter = (typeof STATUS_FILTERS)[number]["value"];

export const AWAITING_SUMMARY = "Summary waiting for approval";

/** What a call is, in a word, and how the pill should look. */
export function callState(call: Call): {
  label: string;
  tone: "neutral" | "done" | "attention";
} {
  if (call.status === "upcoming") return { label: "Upcoming", tone: "neutral" };
  if (call.status === "live") return { label: "Live now", tone: "attention" };
  if (call.outcome === AWAITING_SUMMARY) return { label: "Summary to approve", tone: "attention" };
  return { label: "Completed", tone: "done" };
}

export const CARD_KIND_LABEL = {
  answer: "Answer",
  not_confirmed: "Not confirmed",
  objection: "Objection",
  contradiction: "Changed from earlier",
  next_question: "Suggested question",
  general_knowledge: "General knowledge",
  sensitive_hold: "Needs confirmation",
} as const;

export const clientParticipants = (call: Call) =>
  call.participants.filter((p) => p.side === "client");

export const LIVE_COPY = {
  scripted: "A scripted demo call. Nothing is recorded. Use Next client question to skip ahead.",
  play: "Play",
  pause: "Pause",
  restart: "Restart",
  speed: "Speed",
  nextQuestion: "Next client question",
  finished: "The script has finished. End the call to review the summary.",
  transcript: "Live transcript",
  endFailed: "Couldn't end the call. Try again.",
  taskFailed: "Couldn't create the task. Try again.",
  taskCreated: (key: string) => `Task ${key} created`,
  copied: "Copied",
} as const;

export const REPORT_COPY = {
  loadFailed: "Couldn't load the call report",
  retryHint: "Check your connection and try again.",
  outcome: "Outcome",
  sentiment: "How the client felt",
  sentimentLine: "Sentiment over the call",
  sentimentNone: "No readings were taken on this call.",
  talk: "Share of the talking",
  talkValue: (rep: number) => `Our side ${rep}%, the client ${100 - rep}%`,
  moments: "Key moments",
  momentsNone: "No answers or objections were recorded on this call.",
  openTranscript: "Open in the transcript",
  decisions: "Decisions",
  decisionsNone: "No decisions were recorded.",
  open: "Open questions",
  openNone: "Nothing was left open.",
  noTask: "No task yet",
  tasks: "Tasks from this call",
  tasksNone: "This call created no tasks.",
  needsReview: "Created by AI, review",
  reviewed: "Reviewed",
  due: (when: string) => `due ${when}`,
  reviewSummary: "Review summary",
} as const;

export const MOMENT_LABEL = {
  answered: "Answered",
  suggested: "Suggested",
  held: "Held",
  objection: "Objection",
  scope_change: "Changed",
  next_step: "Next step",
} as const;
