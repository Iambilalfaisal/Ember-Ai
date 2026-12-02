import { db } from "../../db";
import { json } from "../../mappers";
import { daysAgo, type SeedContext } from "../people";
import { accountProfile } from "./account";
import { blueHarborBriefing, STORY_CALL_ID } from "./briefing";
import { DISCOVERY_CALL_ID, DISCOVERY_TRANSCRIPT, discoverySegmentId } from "./discovery";
import { personProfiles } from "./profiles";
import { sourceRows } from "./sources";
import { TEAM } from "./team";
import { seedStoryTickets } from "./tickets";

export { STORY_CALL_ID } from "./briefing";

/**
 * The one connected story the demo tells: research before the Blue Harbor call, the call itself, and
 * the work that follows. Every record here points at the others by id, so the briefing, the
 * transcript, the tickets and the team view always agree.
 */
export function seedStory(ctx: SeedContext): void {
  const users = db.user.getAll();
  for (const member of TEAM) {
    if (!users.some((u) => u.id === member.userId)) continue;
    db.member.create({
      userId: member.userId,
      jobTitle: member.jobTitle,
      workloadPct: member.workloadPct,
      availability: member.availability,
      skillsJson: json(member.skills),
    });
  }

  for (const source of sourceRows(ctx)) db.source.create(source);

  db.profile.create({
    id: `account:blue-harbor`,
    kind: "account",
    json: json(accountProfile(ctx)),
  });
  for (const person of personProfiles(ctx)) {
    db.profile.create({ id: `person:${person.contactId}`, kind: "person", json: json(person) });
  }
  db.profile.create({
    id: `briefing:${STORY_CALL_ID}`,
    kind: "briefing",
    json: json(blueHarborBriefing(ctx)),
  });

  seedDiscoveryCall(ctx);
  seedStoryTickets(ctx);
}

function seedDiscoveryCall(ctx: SeedContext): void {
  db.call.create({
    id: DISCOVERY_CALL_ID,
    dealId: "blue-harbor",
    title: "Technical discovery",
    startsAt: daysAgo(ctx, 4),
    durationMin: 45,
    status: "completed",
    repId: "sam",
    participantsJson: json([
      { name: "Tom Reyes", role: "Director of Operations", side: "client" },
      { name: "Lena Hoff", role: "CTO", side: "client" },
      { name: "Sam Okafor", role: "Account manager", side: "rep" },
      { name: "Rafael Costa", role: "Solutions architect", side: "rep" },
    ]),
    outcome:
      "Pilot at Baltimore agreed in principle. Architecture diagram first, then a range for Nadia.",
    scenarioId: null,
  });
  for (const line of DISCOVERY_TRANSCRIPT) {
    db.segment.create({
      id: discoverySegmentId(line.n),
      callId: DISCOVERY_CALL_ID,
      speaker: line.speaker,
      name: line.name,
      text: line.text,
      atSec: line.atSec,
    });
  }
  db.summary.create({
    callId: DISCOVERY_CALL_ID,
    status: "approved",
    keyPoints: [
      "Carrier confirmations reach SAP through a nightly batch file, and malformed files are found the next morning.",
      "Lena wants one observable integration layer on Azure with an owner for every connection.",
      "SAP interfaces freeze for six weeks around the S/4HANA cutover.",
      "Tom wants to pilot at Baltimore and see it running before peak season.",
    ],
    clientQuestions: [
      "Have you built a single integration layer for another carrier?",
      "Can we pilot at Baltimore before peak season?",
      "Roughly what does the first phase cost?",
    ],
    commitmentsJson: json([
      { text: "Send an architecture diagram before dates are discussed", dueAt: daysAgo(ctx, -1) },
      { text: "Send a first-phase range once Rafael has sized it", dueAt: daysAgo(ctx, -2) },
      { text: "Send the integration timeline", dueAt: daysAgo(ctx, 2) },
    ]),
    nextAction: "Send the architecture diagram, then the range",
    blocker: "Freeze dates for the SAP interfaces are not confirmed",
  });
  db.interaction.create({
    id: "i-story-discovery",
    dealId: "blue-harbor",
    type: "call",
    at: daysAgo(ctx, 4),
    summary: "Technical discovery with Lena and Tom. Pilot at Baltimore, diagram first.",
    userId: "sam",
    callId: DISCOVERY_CALL_ID,
  });
  db.interaction.create({
    id: "i-story-chase",
    dealId: "blue-harbor",
    type: "email",
    at: daysAgo(ctx, 3),
    summary: "Tom chased the integration timeline.",
    userId: null,
  });
  db.deal.update({
    where: { id: { equals: "blue-harbor" } },
    data: { lastMeaningfulAt: daysAgo(ctx, 3), lastActivityAt: daysAgo(ctx, 3) },
  });
}
