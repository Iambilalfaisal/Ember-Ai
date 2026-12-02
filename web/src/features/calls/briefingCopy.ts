import type { SourceKind } from "@ember/api";

/** The ten sections of the pre-call brief, in reading order. */
export const BRIEFING_SECTIONS = [
  { id: "snapshot", label: "Call snapshot" },
  { id: "company", label: "The company" },
  { id: "signals", label: "News and hiring" },
  { id: "people", label: "The people" },
  { id: "history", label: "Our history" },
  { id: "pains", label: "Pain points" },
  { id: "talking", label: "Talking points" },
  { id: "questions", label: "Questions to ask" },
  { id: "objections", label: "Objections and landmines" },
  { id: "trail", label: "Research trail" },
] as const;

export const SOURCE_KIND_LABEL: Record<SourceKind, string> = {
  linkedin_post: "LinkedIn post",
  linkedin_comment: "LinkedIn comment",
  linkedin_share: "LinkedIn share",
  press_release: "Press release",
  news: "News",
  job_posting: "Job posting",
  review: "Review",
  filing: "Filing",
  website: "Website",
  crm_note: "CRM note",
  email: "Email",
  call: "Call",
};

export const BRIEFING_COPY = {
  error: "Couldn't load the call brief",
  errorHint: "Check your connection and try again.",
  provenance: (when: string, reviewer: string) =>
    `Researched by AI on ${when}. Reviewed by ${reviewer}.`,
  sectionNav: "Sections of the brief",
  startCall: "Start call",
  openCall: "Open call",
  liveNow: "Join the live call",
  sourcesHint: "Sources are shown as chips. Open one to read the part that was used.",
  noSignals: "Nothing new in the last 90 days.",
  sourceDrawerClose: "Close",
  sourceNotFound: "That source is no longer in the research set.",
  styleHeading: "How they like to be talked to",
  caresHeading: "What they care about",
  activityHeading: "Recent activity",
  goal: "Goal for the call",
  nextStep: "Next step to ask for",
  stage: "Stage",
  dealSize: "Deal size",
  attendees: "On the call",
  funding: "Funding",
  stack: "Tech stack",
  competitors: "Competitors they may compare us with",
  reviews: "What customers say",
  hiring: "Hiring",
  news: "News",
  caseStudies: "Proof to bring",
  landmines: "Topics to avoid",
  response: "Suggested response",
} as const;
