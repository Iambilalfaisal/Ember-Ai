import type { TicketColumn, TicketPriority, TicketType } from "@ember/api";

export const COLUMN_LABEL: Record<TicketColumn, string> = {
  todo: "To do",
  in_progress: "In progress",
  in_review: "In review",
  done: "Done",
};

export const COLUMN_ORDER: TicketColumn[] = ["todo", "in_progress", "in_review", "done"];

export const PRIORITY_LABEL: Record<TicketPriority, string> = {
  low: "Low",
  normal: "Normal",
  high: "High",
  urgent: "Urgent",
};

export const TYPE_LABEL: Record<TicketType, string> = {
  follow_up: "Follow-up",
  research: "Research",
  technical: "Technical",
  proposal: "Proposal",
  delivery: "Delivery",
};

export const TASKS_COPY = {
  view: "View",
  list: "List",
  board: "Board",
  boardLabel: "Task board",
  show: "Show tasks",
  assignee: "Assignee",
  allPeople: "Everyone",
  search: "Search tasks",
  searchPlaceholder: "Search by title or key",
  loadFailed: "Couldn't load your tasks",
  retryHint: "Check your connection and try again.",
  emptyBoard: "Nothing on the board",
  emptyBoardHint: "Tasks appear here when a call ends or someone adds one.",
  emptyColumn: "Nothing here",
  moveFailed: "Couldn't move that task. Try again.",
  moved: (key: string, column: string) => `${key} moved to ${column}.`,
  needsReview: "Created by AI, review",
  reviewed: "Reviewed",
  due: (when: string) => `Due ${when}`,
  overdue: "Overdue",
  unassigned: "Unassigned",
} as const;

export const TICKET_COPY = {
  back: "Back",
  notFound: "That task doesn't exist",
  notFoundHint: "It may have been removed, or it belongs to someone else.",
  loadFailed: "Couldn't load this task",
  status: "Status",
  priority: "Priority",
  assignee: "Assignee",
  due: "Due",
  type: "Type",
  reporter: "Created by",
  ai: "Ember One",
  company: "Opportunity",
  contact: "Contact",
  reviewBanner: "Created by AI, review",
  reviewHint: "The assistant made this task from the call. Check it, then mark it reviewed.",
  markReviewed: "Mark reviewed",
  origin: "Where this came from",
  originAt: (who: string, at: string) => `${who}, ${at} into the call`,
  openInTranscript: "Open in the transcript",
  openCall: "Open the call",
  description: "Description",
  acceptance: "Acceptance criteria",
  subtasks: "Subtasks",
  attachments: "Attachments",
  comments: "Comments",
  noComments: "No comments yet.",
  addComment: "Add a comment",
  commentPlaceholder: "Write a comment",
  post: "Post comment",
  commentFailed: "Couldn't post that comment. Try again.",
  activity: "Activity",
  none: "None",
  updateFailed: "Couldn't update this task. Try again.",
} as const;
