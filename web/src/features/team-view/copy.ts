export const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "needs_attention", label: "Needs attention" },
  { value: "stalled", label: "Stalled" },
  { value: "unassigned", label: "Unassigned" },
] as const;

export type StatusFilter = (typeof STATUS_FILTERS)[number]["value"];

export const STATUS_LABEL: Record<string, string> = {
  on_track: "On track",
  needs_attention: "Needs attention",
  stalled: "Stalled",
  unassigned: "Unassigned",
};

export const STATUS_TONE: Record<string, "neutral" | "done" | "attention" | "overdue"> = {
  on_track: "done",
  needs_attention: "attention",
  stalled: "attention",
  unassigned: "neutral",
};

export const PEOPLE_COPY = {
  view: "Team view",
  opportunities: "Opportunities",
  people: "People",
  peopleLabel: "Team members",
  loadFailed: "Couldn't load the team",
  retryHint: "Check your connection and try again.",
  emptyTitle: "No team members yet",
  emptyHint: "People appear here once they are added to the workspace.",
  workload: (pct: number) => `${pct}% of the week committed`,
  openTickets: (n: number) => `${n} open ${n === 1 ? "task" : "tasks"}`,
  overdueTickets: (n: number) => `${n} overdue`,
  upcoming: (n: number) => `${n} upcoming ${n === 1 ? "call" : "calls"}`,
  back: "Back",
  notFound: "That team member doesn't exist",
  notFoundHint: "They may have been removed from the workspace.",
  skills: "Skills",
  availability: "Availability",
  tickets: "Tasks",
  noTickets: "No tasks assigned.",
  calls: "Upcoming calls",
  noCalls: "No calls coming up.",
} as const;
