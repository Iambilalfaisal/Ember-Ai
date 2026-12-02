# 0015. One demo story, from research to team follow-up

## Context

The demo used to show separate features. A buyer could not see one deal move through the product, so the screens did not add up to a story.

## Decision

The demo follows one fictional deal: Nova Works (ticket prefix NOVA, a team of six) selling to Blue Harbor Logistics. Tom Reyes runs operations, Lena Hoff is the CTO and Nadia Okoro is the CFO and decision maker.

- **One call record.** The Blue Harbor call moves from upcoming to live to completed. Nothing is a separate copy for each stage.
- **Before the call.** A briefing with ten sections. Every claim names a source, and each source opens in a drawer. There are no real URLs.
- **During the call.** Three card states. A knowledge-base answer shows its source. A general-knowledge suggestion carries a visible label and the assumptions it rests on. A sensitive question is held for the right person and a task is created.
- **After the call.** A report with the outcome, sentiment, key moments, decisions and open questions. Tasks are created as "Created by AI, review". A person checks each one. The summary stays a review step.
- **Team follow-up.** Tasks open as tickets with an origin quote and a jump to that moment in the transcript, comments and activity. The team view and member pages are for leads and admins only.

New live event types and ticket fields are not in the backend protocol yet. Each is marked where it is defined.

## Consequences

- Seeded data is typed and consistent. Records point at each other by id.
- Filters live in the address bar and the list scroll position is restored on return.
- The end-to-end walkthrough in `web/e2e/story-walkthrough.spec.ts` follows the four steps with accessibility scans in light and dark.
