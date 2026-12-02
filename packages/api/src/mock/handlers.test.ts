import { describe, expect, it } from "vitest";
import { api, ApiError, configureApi } from "../client";
import { resetMockDb, setNow } from "./index";
import { db } from "./db";
import { playedCallBody } from "./playedCall";

const as = (id: string) => configureApi({ getUserId: () => id });

async function failure(promise: Promise<unknown>): Promise<ApiError> {
  try {
    await promise;
  } catch (error) {
    if (error instanceof ApiError) return error;
    throw error;
  }
  throw new Error("Expected the request to fail");
}

describe("the demo world", () => {
  it("tells one story: every opportunity in My Day also shows as needing attention in Team view", async () => {
    const myDay = await api.myDay.get();
    as("priya");
    const team = await api.team.get();

    expect(myDay.items.map((i) => i.deal.company)).toEqual([
      "Blue Harbor Logistics",
      "Meridian Robotics",
      "Solvex Manufacturing",
      "Ferro Analytics",
    ]);
    for (const item of myDay.items) {
      const row = team.rows.find((r) => r.deal.id === item.deal.id);
      expect(row?.deal.status, item.deal.company).toBe("needs_attention");
      expect(row?.reason).toBe(item.reason);
    }
    expect(team.rows.find((r) => r.deal.id === "nimbus")?.deal.status).toBe("unassigned");
    expect(team.rows.find((r) => r.deal.id === "highline")?.deal.status).toBe("on_track");
  });

  it("has two calls today for Sam, with the Blue Harbor call first", async () => {
    const myDay = await api.myDay.get();
    expect(myDay.counts).toEqual({ needYou: 4, callsToday: 2 });
    expect(myDay.calls.map((c) => c.company)).toEqual([
      "Blue Harbor Logistics",
      "Solvex Manufacturing",
    ]);
    expect(myDay.calls[0]?.scenarioId).toBe("blue-harbor");
  });

  it("has the revival candidates and leaves out the one who declined", async () => {
    as("priya");
    const revival = await api.team.revival();
    expect(revival.items.map((i) => i.deal.company).sort()).toEqual([
      "Coastal Parcel Systems",
      "Ridgeline Foods",
      "Tarnhelm Industrial",
    ]);
    expect(revival.excludedCount).toBe(1);
  });

  it("shows a rep only their own revival candidates", async () => {
    const revival = await api.team.revival();
    expect(revival.items.map((i) => i.deal.company)).toEqual(["Tarnhelm Industrial"]);
  });

  it("has 11 documents and exactly one inactive", async () => {
    const docs = await api.knowledge.documents();
    expect(docs).toHaveLength(11);
    expect(docs.filter((d) => d.status === "inactive")).toHaveLength(1);
  });

  it("has six weeks of reports", async () => {
    as("priya");
    const report = await api.reports.pilot();
    expect(report.weeks).toHaveLength(6);
    expect(report.weeks.at(-1)!.answersUsed).toBeGreaterThan(report.weeks[0]!.answersUsed);
  });

  it("is identical every time it is seeded", () => {
    const at = new Date("2026-11-10T09:00:00Z");
    setNow(at);
    resetMockDb();
    const snapshot = () =>
      JSON.stringify([
        db.deal.getAll(),
        db.contact.getAll(),
        db.weekly.getAll(),
        db.overdue.getAll(),
      ]);
    const first = snapshot();
    resetMockDb();
    expect(snapshot()).toBe(first);
    setNow(null);
  });
});

describe("who can do what", () => {
  it("keeps Team view for leads and admins", async () => {
    expect((await failure(api.team.get())).status).toBe(403);
    as("priya");
    await expect(api.team.get()).resolves.toBeDefined();
  });

  it("lets only an admin change the knowledge base", async () => {
    as("priya");
    expect((await failure(api.knowledge.deactivate("doc-pricing-v4"))).status).toBe(403);
    as("alex");
    await expect(api.knowledge.deactivate("doc-pricing-v4")).resolves.toMatchObject({
      status: "inactive",
    });
  });

  it("lets a rep see only their own opportunities", async () => {
    const mine = await api.deals.list();
    expect(mine.every((d) => d.ownerId === "sam")).toBe(true);
    expect((await failure(api.deals.get("highline"))).status).toBe(403);
    as("priya");
    expect((await api.deals.list()).length).toBeGreaterThan(mine.length);
  });

  it("rejects an unknown user and a bad request", async () => {
    as("nobody");
    expect((await failure(api.session.me())).status).toBe(401);
    as("sam");
    expect((await failure(api.myDay.snooze("md-meridian", 0))).code).toBe("invalid_request");
  });

  it("returns a plain error for something that does not exist", async () => {
    const error = await failure(api.deals.get("missing"));
    expect(error.status).toBe(404);
    expect(error.message).toBe("The opportunity wasn't found.");
  });
});

describe("My Day", () => {
  it("drops an item when it is handled, and the count and Team view follow", async () => {
    await api.myDay.handle("md-meridian");
    const after = await api.myDay.get();
    expect(after.counts.needYou).toBe(3);
    expect(after.items.map((i) => i.deal.id)).not.toContain("meridian");
    as("priya");
    const row = (await api.team.get()).rows.find((r) => r.deal.id === "meridian");
    expect(row?.deal.status).toBe("on_track");
    expect(row?.deal.heat).toBe("warm");
  });

  it("hides a snoozed item until its date", async () => {
    await api.myDay.snooze("md-ferro", 3);
    expect((await api.myDay.get()).items.map((i) => i.deal.id)).not.toContain("ferro");
  });
});

describe("drafts", () => {
  it("regenerates a different version", async () => {
    const [first] = await api.deals.drafts("meridian");
    const next = await api.drafts.regenerate(first!.id);
    expect(next.version).toBe(2);
    expect(next.body).not.toBe(first!.body);
    expect(next.factsUsed[0]).toBe(first!.factsUsed[0]);
  });

  it("keeps an edit", async () => {
    const [draft] = await api.deals.drafts("meridian");
    const edited = await api.drafts.update(draft!.id, { body: "Hi Priya, short one." });
    expect((await api.deals.drafts("meridian"))[0]?.body).toBe(edited.body);
  });

  it("sends once: the item leaves My Day and the timeline shows the email", async () => {
    const [draft] = await api.deals.drafts("meridian");
    const sent = await api.drafts.send(draft!.id);
    expect(sent.status).toBe("sent");
    expect((await api.myDay.get()).items.map((i) => i.deal.id)).not.toContain("meridian");
    const detail = await api.deals.get("meridian");
    expect(detail.interactions[0]).toMatchObject({ type: "email" });
    expect((await failure(api.drafts.send(draft!.id))).code).toBe("already_sent");
    expect((await failure(api.drafts.update(draft!.id, { body: "late edit" }))).code).toBe(
      "already_sent",
    );
  });
});

describe("the Blue Harbor call", () => {
  it("has a brief before the call", async () => {
    const brief = await api.calls.brief("call-blue-harbor-live");
    expect(brief.openQuestions).toContain("How long does integration take with SAP?");
  });

  it("ending the call moves it to the library with a draft summary", async () => {
    const summary = await api.calls.end("call-blue-harbor-live", {
      transcript: [
        {
          id: "s1",
          speaker: "client",
          name: "Tom Reyes",
          text: "We have six sites now.",
          atSec: 30,
        },
      ],
    });
    expect(summary.status).toBe("draft");
    const detail = await api.calls.get("call-blue-harbor-live");
    expect(detail.call.status).toBe("completed");
    expect(detail.transcript).toHaveLength(1);
    expect((await failure(api.calls.end("call-blue-harbor-live"))).code).toBe("already_ended");
  });

  it("approving the summary updates My Day, Tasks, the deal timeline and Team view", async () => {
    await api.calls.end(
      "call-blue-harbor-live",
      playedCallBody(await api.calls.scenario("call-blue-harbor-live")),
    );
    await api.calls.updateSummary("call-blue-harbor-live", {
      nextAction: "Send the plan and security answer",
    });
    const result = await api.calls.approveSummary("call-blue-harbor-live");

    expect(result.summary.status).toBe("approved");
    // The tasks were made when the call ended. Approving lists them and does not make them again.
    expect(result.createdTasks.length).toBeGreaterThanOrEqual(7);
    expect(new Set(result.createdTasks.map((t) => t.id)).size).toBe(result.createdTasks.length);
    expect(result.followUp.kind).toBe("post_call");

    // My Day: the item is gone.
    expect((await api.myDay.get()).items.map((i) => i.deal.id)).not.toContain("blue-harbor");
    // Tasks: the new tasks are there, marked as coming from the call.
    const tasks = await api.tasks.list({ status: "open" });
    expect(tasks.filter((t) => t.task.source === "call_summary").map((t) => t.task.title)).toEqual(
      expect.arrayContaining(
        result.createdTasks.filter((t) => t.ownerId === "sam").map((t) => t.title),
      ),
    );
    // The deal: today's call is on the timeline, and the next action changed.
    const detail = await api.deals.get("blue-harbor");
    expect(detail.interactions[0]).toMatchObject({ type: "call", callId: "call-blue-harbor-live" });
    expect(detail.deal.nextAction).toBe("Send the plan and security answer");
    // Team view: back on track.
    as("priya");
    expect((await api.team.get()).rows.find((r) => r.deal.id === "blue-harbor")?.deal.status).toBe(
      "on_track",
    );

    as("sam");
    expect((await failure(api.calls.approveSummary("call-blue-harbor-live"))).code).toBe(
      "already_approved",
    );
  });
});

describe("pipeline and assignment", () => {
  it("assigning an unassigned opportunity puts it in the new owner's My Day", async () => {
    as("priya");
    await api.deals.update("nimbus", { ownerId: "jules" });
    as("jules");
    const myDay = await api.myDay.get();
    expect(myDay.items.map((i) => i.deal.id)).toContain("nimbus");
    expect(myDay.items[0]?.hasDraft).toBe(true);
    as("priya");
    expect((await api.team.get()).rows.find((r) => r.deal.id === "nimbus")?.deal.status).toBe(
      "needs_attention",
    );
  });

  it("only a lead can assign", async () => {
    expect((await failure(api.deals.update("meridian", { ownerId: "jules" }))).status).toBe(403);
  });

  it("moving a deal logs the stage change", async () => {
    await api.deals.update("blue-harbor", { stage: "proposal" });
    const detail = await api.deals.get("blue-harbor");
    expect(detail.deal.stage).toBe("proposal");
    expect(detail.interactions[0]).toMatchObject({
      type: "stage_change",
      summary: "Moved to Proposal",
    });
  });

  it("editing the extracted notes changes the opportunity's next action", async () => {
    await api.deals.updateNotes("meridian", { nextAction: "Book a demo with the CFO" });
    expect((await api.deals.get("meridian")).deal.nextAction).toBe("Book a demo with the CFO");
  });

  it("completing a task shows up in the task list", async () => {
    const [open] = await api.tasks.list({ status: "open" });
    await api.tasks.update(open!.task.id, "done");
    expect((await api.tasks.list({ status: "open" })).map((t) => t.task.id)).not.toContain(
      open!.task.id,
    );
  });
});

describe("knowledge base", () => {
  it("answers the integration question from the Integration guide, with its source", async () => {
    const answer = await api.knowledge.ask("How long does integration take with SAP?");
    expect(answer.status).toBe("answered");
    expect(answer.answer).toContain("six to eight weeks");
    expect(answer.sources[0]).toMatchObject({
      title: "Integration guide",
      version: "v3",
      section: "section 2",
    });
  });

  it("says Not confirmed about a certification the documents do not cover", async () => {
    const answer = await api.knowledge.ask("Do you have a SOC 2 certification?");
    expect(answer).toMatchObject({
      status: "not_confirmed",
      answer: null,
      sources: [],
      confidence: 0,
    });
    expect(answer.holdingLine).toMatch(/confirm that with our team/);
  });

  it("shows the outdated pricing guide next to the new one until it is deactivated", async () => {
    const question = "What is the implementation fee?";
    const before = await api.knowledge.ask(question);
    const names = (a: typeof before) => a.sources.map((s) => `${s.title} ${s.version}`);
    expect(names(before)).toEqual(["Pricing guide v5", "Pricing guide v4"]);

    as("alex");
    await api.knowledge.deactivate("doc-pricing-v4");
    const after = await api.knowledge.ask(question);
    expect(names(after)).toContain("Pricing guide v5");
    expect(names(after)).not.toContain("Pricing guide v4");
  });

  it("replaces a document with a new version and switches the old one off", async () => {
    as("alex");
    const next = await api.knowledge.replace("doc-integration-v3");
    expect(next).toMatchObject({ version: "v4", status: "active" });
    const docs = await api.knowledge.documents();
    expect(docs.find((d) => d.id === "doc-integration-v3")?.status).toBe("inactive");
  });
});

describe("reset", () => {
  it("restores the starting state", async () => {
    await api.myDay.handle("md-meridian");
    await api.session.reset();
    expect((await api.myDay.get()).counts.needYou).toBe(4);
  });
});

describe("the copilot data foundation", () => {
  it("will not close a deal without a reason, and records who moved it from where", async () => {
    expect((await failure(api.deals.update("blue-harbor", { stage: "lost" }))).status).toBe(400);
    await api.deals.update("blue-harbor", { stage: "lost", closeReason: "Budget" });
    const detail = await api.deals.get("blue-harbor");
    expect(detail.deal.closeReason).toBe("Budget");
    expect(detail.interactions[0]).toMatchObject({
      type: "stage_change",
      fromStage: "qualified",
      toStage: "lost",
      userId: "sam",
    });
    expect((await api.myDay.get()).items.map((i) => i.deal.id)).not.toContain("blue-harbor");
  });

  it("opting a contact out clears their My Day item and drafts, and blocks sending", async () => {
    const detail = await api.deals.get("meridian");
    const [draft] = await api.deals.drafts("meridian");
    await api.contacts.update(detail.deal.primaryContactId, { status: "opted_out" });
    expect((await api.myDay.get()).items.map((i) => i.deal.id)).not.toContain("meridian");
    expect(await api.deals.drafts("meridian")).toEqual([]);
    expect(draft).toBeDefined();
    expect((await failure(api.drafts.send(draft!.id))).status).toBeGreaterThanOrEqual(400);
  });

  it("keeps opted-out contacts out of the revival queue and counts them as excluded", async () => {
    const before = await api.team.revival();
    const target = before.items[0]!;
    await api.contacts.update(target.contact.id, { status: "opted_out" });
    const after = await api.team.revival();
    expect(after.items.map((i) => i.deal.id)).not.toContain(target.deal.id);
    expect(after.excludedCount).toBe(before.excludedCount + 1);
  });

  it("adds a deal in one step and imports rows, skipping bad and duplicate ones", async () => {
    const created = await api.deals.create({
      company: "Quill & Co",
      contactName: "Ines Ray",
      contactEmail: "ines@quill.example",
      contactTitle: "COO",
      value: 12000,
      source: "Referral",
      currency: "USD",
    });
    expect(created).toMatchObject({ stage: "discovery", ownerId: "sam", source: "Referral" });
    const row = { contactTitle: "", value: 0, source: null, currency: "USD" };
    const result = await api.deals.import({
      rows: [
        { ...row, company: "A", contactName: "A", contactEmail: "a@a.example" },
        { ...row, company: "B", contactName: "B", contactEmail: "not-an-email" },
        { ...row, company: "C", contactName: "C", contactEmail: "ines@quill.example" },
      ],
    });
    expect(result.created).toBe(1);
    expect(result.skipped.map((s) => s.row)).toEqual([2, 3]);
  });

  it("only a call, meeting or email counts as meaningful contact", async () => {
    const before = (await api.deals.get("meridian")).deal.lastMeaningfulAt;
    await api.deals.updateNotes("meridian", { blocker: "Waiting on legal" });
    expect((await api.deals.get("meridian")).deal.lastMeaningfulAt).toBe(before);
  });

  it("keeps editable source and lost-reason lists in settings", async () => {
    as("alex");
    await api.settings.update({ sources: ["Inbound", "Webinar"], lostReasons: ["Price"] });
    const settings = await api.settings.get();
    expect(settings.sources).toEqual(["Inbound", "Webinar"]);
    expect(settings.lostReasons).toEqual(["Price"]);
  });
});

describe("the copilot module", () => {
  it("has something to suggest and something that needs attention for every person who can sign in", async () => {
    for (const id of ["sam", "jules", "priya", "alex", "rafael", "mei", "owen"]) {
      as(id);
      const [digest, suggestions] = await Promise.all([
        api.copilot.digest(),
        api.copilot.suggestions(),
      ]);
      expect(suggestions.filter((s) => s.state === "pending").length, id).toBeGreaterThan(0);
      expect(digest.counts.needYou, id).toBeGreaterThan(0);
    }
  });

  it("builds the morning digest from the same fields My Day uses", async () => {
    const digest = await api.copilot.digest();
    expect(digest.counts.needYou).toBe(4);
    expect(digest.counts.suggestions).toBe(3);
    expect(digest.highlights.length).toBeGreaterThan(0);
    expect(digest.nextCall?.company).toBe("Blue Harbor Logistics");
  });

  it("changes nothing until a suggestion is approved, then writes the deal, a task and an audit entry", async () => {
    const before = await api.deals.get("solvex");
    expect(before.deal.nextAction).toBe("Ask whether legal has questions");
    const auditBefore = (await api.copilot.audit()).length;

    const done = await api.copilot.approve("sg-solvex");
    expect(done.state).toBe("approved");
    const after = await api.deals.get("solvex");
    expect(after.deal.nextAction).toBe("Call Solvex's legal lead about the order form");
    expect(after.deal.nextActionDueAt).not.toBeNull();
    expect(after.tasks.some((t) => t.title.includes("legal lead"))).toBe(true);
    const log = await api.copilot.audit();
    expect(log.length).toBe(auditBefore + 1);
    expect(log[0]).toMatchObject({
      via: "copilot",
      approvedBy: "Sam Okafor",
      action: "next_action_set",
    });
    expect((await failure(api.copilot.approve("sg-solvex"))).status).toBe(409);
  });

  it("dismissing a suggestion leaves the deal alone", async () => {
    await api.copilot.dismiss("sg-ferro");
    expect((await api.deals.get("ferro")).deal.nextAction).toBe(
      "Check in on the security questionnaire",
    );
    expect(await api.deals.drafts("ferro")).toHaveLength(1);
  });

  it("will not act for a contact who opted out", async () => {
    const detail = await api.deals.get("tarnhelm");
    await api.contacts.update(detail.deal.primaryContactId, { status: "opted_out" });
    expect((await failure(api.copilot.approve("sg-tarnhelm"))).status).toBe(409);
  });

  it("only a lead can approve an assignment, and it lands in the new owner's day", async () => {
    as("priya");
    await api.copilot.approve("sg-nimbus");
    as("jules");
    expect((await api.myDay.get()).items.map((i) => i.deal.id)).toContain("nimbus");
    as("priya");
    const log = await api.copilot.audit();
    expect(log[0]).toMatchObject({
      action: "owner_assigned",
      via: "copilot",
      approvedBy: "Priya Nair",
    });
  });

  it("a rep sees only their own audit entries; a lead sees everyone's", async () => {
    expect((await api.copilot.audit()).every((e) => e.approvedBy === "Sam Okafor")).toBe(true);
    as("priya");
    const names = new Set((await api.copilot.audit()).map((e) => e.approvedBy));
    expect(names.size).toBeGreaterThan(1);
  });

  it("logging a call counts as real contact, creates tasks and is audited", async () => {
    const before = (await api.deals.get("meridian")).deal.lastMeaningfulAt;
    const result = await api.copilot.logCall("meridian", {
      channel: "whatsapp",
      summary: "Priya wants numbers by Friday",
      commitments: ["Send ROI numbers", "Book the board slot"],
      nextAction: "Send ROI numbers",
    });
    expect(result.tasksCreated).toBe(2);
    const after = await api.deals.get("meridian");
    expect(after.deal.lastMeaningfulAt).not.toBe(before);
    expect(after.deal.nextAction).toBe("Send ROI numbers");
    expect(after.interactions[0]?.summary).toContain("WhatsApp call");
    expect((await api.copilot.audit())[0]?.action).toBe("call_logged");
  });

  it("keeps each person's digest and reminder choices", async () => {
    expect((await api.copilot.preferences()).digestEmail).toBe(false);
    await api.copilot.updatePreferences({ digestEmail: true, digestHour: 7 });
    expect(await api.copilot.preferences()).toMatchObject({ digestEmail: true, digestHour: 7 });
    as("jules");
    expect((await api.copilot.preferences()).digestEmail).toBe(false);
  });

  it("keeps company defaults in settings", async () => {
    as("alex");
    await api.settings.update({ timeZone: "Europe/London", workingDays: [1, 2, 3] });
    expect(await api.settings.get()).toMatchObject({
      timeZone: "Europe/London",
      workingDays: [1, 2, 3],
    });
  });
});

describe("settings", () => {
  it("keeps a change", async () => {
    as("alex");
    await api.settings.update({ retentionDays: 30, followUpDays: { proposal: 5 } });
    const settings = await api.settings.get();
    expect(settings.retentionDays).toBe(30);
    expect(settings.followUpDays.proposal).toBe(5);
    expect(settings.followUpDays.discovery).toBe(5);
  });
});

describe("notifications", () => {
  const titles = async () => (await api.notifications.list()).items.map((n) => n.title);

  it("gives each role what it needs to act on", async () => {
    // The time shown is the viewer's local time, so the test matches the shape, not the hour.
    const mine = await titles();
    expect(mine[0]).toMatch(/^Blue Harbor Logistics is today at \d\d:\d\d$/);
    expect(mine[1]).toMatch(/^Solvex Manufacturing is today at \d\d:\d\d$/);
    expect(mine[2]).toBe("4 opportunities need you");
    as("priya");
    expect(await titles()).toContain("Nimbus Freight has no owner");
    expect(await titles()).toContain("Last week's pilot report is ready");
    as("alex");
    expect(await titles()).toContain("Two versions of the Pricing guide are active");
  });

  it("marks everything read, and an admin fix clears the pricing notice", async () => {
    expect((await api.notifications.list()).unread).toBe(3);
    await api.notifications.markAllRead();
    expect((await api.notifications.list()).unread).toBe(0);

    as("alex");
    await api.knowledge.deactivate("doc-pricing-v4");
    expect(await titles()).not.toContain("Two versions of the Pricing guide are active");
  });

  it("starts unread again after a reset", async () => {
    await api.notifications.markAllRead();
    await api.session.reset();
    expect((await api.notifications.list()).unread).toBe(3);
  });
});

describe("the live call script", () => {
  it("plays the Blue Harbor scenario in order, with every kind of card", async () => {
    as("sam");
    const events = await api.calls.scenario("call-blue-harbor-live");

    expect(events[0]?.type).toBe("session.ready");
    expect(events.map((e) => e.at)).toEqual([...events.map((e) => e.at)].sort((a, b) => a - b));
    const types = new Set(events.map((e) => e.type));
    for (const type of [
      "transcript.partial",
      "transcript.final",
      "card.start",
      "card.delta",
      "card.end",
      "card.objection",
      "alert.contradiction",
      "suggestion.next_question",
      "card.general_knowledge",
      "card.sensitive_hold",
      "checklist.covered",
      "sentiment.update",
      "note.add",
    ]) {
      expect(types.has(type as never), type).toBe(true);
    }
    // The first answer streams in token by token and comes out as the full sentence.
    const answer = events
      .filter((e) => e.type === "card.delta" && e.cardId === "card-integration")
      .map((e) => (e.type === "card.delta" ? e.text : ""))
      .join("");
    expect(answer).toBe(
      "Integration runs in three phases over six to eight weeks. The ERP connector is built first, then data migration, then user rollout.",
    );
  });

  it("is a six to eight minute call with eight client questions, each answered the way it should be", async () => {
    as("sam");
    const events = await api.calls.scenario("call-blue-harbor-live");
    const minutes = (events.at(-1)?.at ?? 0) / 60_000;
    expect(minutes).toBeGreaterThanOrEqual(6);
    expect(minutes).toBeLessThanOrEqual(8);

    const questions = events.filter((e) => e.type === "client.question");
    expect(questions.map((q) => (q.type === "client.question" ? q.route : ""))).toHaveLength(8);
    const routes = (r: string) =>
      questions.filter((q) => q.type === "client.question" && q.route === r).length;
    expect(routes("knowledge_base")).toBe(4);
    expect(routes("general_knowledge")).toBe(3);
    expect(routes("sensitive")).toBe(1);

    // After each question, the next card the assistant shows is of the matching kind.
    const cardTypes = new Set(["card.start", "card.general_knowledge", "card.sensitive_hold"]);
    for (const q of questions) {
      if (q.type !== "client.question") continue;
      const next = events.find((e) => e.at > q.at && cardTypes.has(e.type));
      const expected = {
        knowledge_base: "card.start",
        general_knowledge: "card.general_knowledge",
        sensitive: "card.sensitive_hold",
      }[q.route];
      expect(next?.type, q.segmentId).toBe(expected);
    }
    // Knowledge base answers carry a source and a confidence. General knowledge ones state their assumptions.
    for (const e of events) {
      if (e.type === "card.start") {
        expect(e.source).not.toBeNull();
        expect(e.confidence).toBeGreaterThan(0);
      }
      if (e.type === "card.general_knowledge") {
        expect(e.assumptions.length).toBeGreaterThan(0);
        expect(e.verifyWith).not.toBe("");
      }
    }
  });

  it("moves the call to live, and raises tasks that point at the moment they came from", async () => {
    as("sam");
    expect((await api.calls.start("call-blue-harbor-live")).status).toBe("live");
    expect((await api.calls.start("call-blue-harbor-live")).status).toBe("live");

    const body = {
      kind: "hold" as const,
      question: "Will you accept liability?",
      segmentId: "seg-39",
      atSec: 360,
      speaker: "Nadia Okoro",
      quote: "Will you accept liability, and what is the cap?",
      role: "Commercial lead",
      suggestion: "I will confirm in writing today.",
    };
    const first = await api.story.liveTask("call-blue-harbor-live", body);
    expect(first.key).toBe("NOVA-142");
    expect(first.reporter.kind).toBe("ai");
    expect(first.ownerId).toBe("priya");
    expect(first.origin).toMatchObject({
      callId: "call-blue-harbor-live",
      segmentId: "call-blue-harbor-live-seg-39",
      quote: body.quote,
    });
    // Asking again about the same moment gives the same ticket, not a second one.
    expect((await api.story.liveTask("call-blue-harbor-live", body)).key).toBe(first.key);

    as("priya");
    expect((await api.story.ticket(first.key)).key).toBe(first.key);
    as("sam");
    expect((await api.story.ticket(first.key)).key).toBe(first.key);
  });

  it("has no script for a call that is not scripted", async () => {
    as("sam");
    expect((await failure(api.calls.scenario("call-solvex-qa"))).status).toBe(404);
  });
});

describe("the Blue Harbor story", () => {
  it("has a research brief where every claim points at a source that exists", async () => {
    as("sam");
    const bundle = await api.story.briefing("call-blue-harbor-live");
    const ids = new Set(bundle.sources.map((s) => s.id));
    expect(bundle.briefing.questions.length).toBeGreaterThanOrEqual(6);
    expect(bundle.briefing.questions.length).toBeLessThanOrEqual(8);
    for (const pain of bundle.briefing.painPoints) {
      expect(pain.sourceIds.length, pain.pain).toBeGreaterThanOrEqual(2);
      for (const id of pain.sourceIds) expect(ids.has(id), id).toBe(true);
    }
    for (const person of bundle.people) {
      for (const a of person.activity) expect(ids.has(a.sourceId), a.sourceId).toBe(true);
    }
    for (const item of bundle.briefing.relationship) {
      if (item.sourceId) expect(ids.has(item.sourceId), item.sourceId).toBe(true);
    }
    expect(bundle.reviewerName).toBe("Priya Nair");
    expect(bundle.people.map((p) => p.name)).toEqual(
      expect.arrayContaining(["Nadia Okoro", "Tom Reyes", "Lena Hoff", "Hannah Brandt"]),
    );
    const source = await api.story.source("src-li-nadia-erp");
    expect(source.kind).toBe("linkedin_post");
  });

  it("keeps a rep out of someone else's briefing", async () => {
    as("jules");
    expect((await failure(api.story.briefing("call-blue-harbor-live"))).status).toBe(403);
  });

  it("gives every ticket the transcript moment it came from, word for word", async () => {
    as("priya");
    const tickets = await api.story.tickets({ callId: "call-blue-harbor-discovery" });
    expect(tickets.length).toBeGreaterThanOrEqual(10);
    const detail = await api.calls.get("call-blue-harbor-discovery");
    for (const ticket of tickets) {
      const origin = ticket.origin;
      expect(origin, ticket.key).not.toBeNull();
      const segment = detail.transcript.find((s) => s.id === origin?.segmentId);
      expect(segment?.text, ticket.key).toBe(origin?.quote);
      expect(segment?.atSec, ticket.key).toBe(origin?.atSec);
      expect(ticket.reporter.kind).toBe("ai");
    }
    const keys = (await api.story.tickets()).map((t) => t.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys).toContain("NOVA-131");
  });

  it("shows the same tickets in the team view and moves them with a trail", async () => {
    as("priya");
    const members = await api.story.members();
    expect(members).toHaveLength(6);
    const rafael = members.find((m) => m.userId === "rafael");
    expect(rafael?.jobTitle).toBe("Solutions Architect");
    const mine = await api.story.tickets({ assigneeId: "rafael" });
    expect(rafael?.openTickets).toBe(mine.filter((t) => t.column !== "done").length);

    const before = await api.story.ticket("NOVA-134");
    const moved = await api.story.updateTicket("NOVA-134", { column: "in_review" });
    expect(moved.column).toBe("in_review");
    expect(moved.status).toBe("open");
    expect(moved.activity.length).toBe(before.activity.length + 1);
    expect(moved.activity.at(-1)?.text).toContain("In review");

    const done = await api.story.updateTicket("NOVA-134", { column: "done" });
    expect(done.status).toBe("done");
  });

  it("lets anyone comment on a ticket they can open and keeps reps to their own", async () => {
    as("rafael");
    const withComment = await api.story.comment("NOVA-131", "Freight dates arrived from Lena.");
    expect(withComment.comments.at(-1)?.author).toEqual({ kind: "user", id: "rafael" });
    as("jules");
    expect((await failure(api.story.ticket("NOVA-131"))).status).toBe(403);
    as("rafael");
    expect((await failure(api.story.members())).status).toBe(403);
  });

  it("keeps older tasks working: marking one done moves it to the Done column", async () => {
    as("sam");
    await api.tasks.update("t-1", "done");
    const ticket = await api.story.ticket("NOVA-101");
    expect(ticket.column).toBe("done");
    expect(db.task.findFirst({ where: { id: { equals: "t-1" } } })?.status).toBe("done");
  });
});

describe("after the call", () => {
  async function endPlayedCall() {
    const events = await api.calls.scenario("call-blue-harbor-live");
    await api.calls.start("call-blue-harbor-live");
    await api.calls.end("call-blue-harbor-live", playedCallBody(events));
    return api.calls.report("call-blue-harbor-live");
  }

  it("raises tickets when the call ends, each quoting the line it came from", async () => {
    const report = await endPlayedCall();
    expect(report.ticketKeys.length).toBeGreaterThanOrEqual(7);
    expect(new Set(report.ticketKeys).size).toBe(report.ticketKeys.length);

    const detail = await api.calls.get("call-blue-harbor-live");
    const lines = new Map(detail.transcript.map((l) => [l.id, l]));
    for (const key of report.ticketKeys) {
      const ticket = await api.story.ticket(key);
      expect(ticket.reporter.kind, key).toBe("ai");
      expect(ticket.needsReview, key).toBe(true);
      expect(ticket.origin, key).not.toBeNull();
      const line = lines.get(ticket.origin?.segmentId ?? "");
      expect(line?.text, key).toBe(ticket.origin?.quote);
      expect(line?.atSec, key).toBe(ticket.origin?.atSec);
    }
  });

  it("reports the outcome, key moments for each kind of card, and what is still open", async () => {
    const report = await endPlayedCall();
    expect(report.outcome.label).toBe("Next step agreed");
    expect(report.decisions.length).toBeGreaterThanOrEqual(3);
    const kinds = new Set(report.keyMoments.map((m) => m.kind));
    for (const kind of [
      "answered",
      "suggested",
      "held",
      "objection",
      "scope_change",
      "next_step",
    ]) {
      expect(kinds.has(kind as never), kind).toBe(true);
    }
    const detail = await api.calls.get("call-blue-harbor-live");
    const ids = new Set(detail.transcript.map((l) => l.id));
    for (const moment of report.keyMoments) expect(ids.has(moment.segmentId ?? "")).toBe(true);
    expect(report.sentiment.points.length).toBeGreaterThan(5);
    expect(report.sentiment.label).toBe("Positive");
    expect(report.talkRepPct).toBeGreaterThan(10);
    // Each open question that has a task points at a ticket that exists. The held question's task is raised
    // during the call, so it is only here when the live screen raised it (see the next test).
    const chased = report.openQuestions.filter((q) => q.ticketKey);
    expect(chased.length).toBe(3);
    for (const q of chased) expect(report.ticketKeys).toContain(q.ticketKey);
  });

  it("keeps the ticket raised during the call and does not raise it twice", async () => {
    const events = await api.calls.scenario("call-blue-harbor-live");
    const body = playedCallBody(events);
    const hold = events.find((e) => e.type === "card.sensitive_hold");
    if (hold?.type !== "card.sensitive_hold") throw new Error("no held question in the script");
    const live = await api.story.liveTask("call-blue-harbor-live", {
      kind: "hold",
      question: hold.question,
      segmentId: hold.segmentId,
      atSec: 360,
      speaker: "Nadia Okoro",
      quote: body.transcript?.find((l) => l.id === hold.segmentId)?.text ?? "x",
      role: hold.needsRole,
      suggestion: hold.holdingLine,
    });
    await api.calls.end("call-blue-harbor-live", body);
    const report = await api.calls.report("call-blue-harbor-live");
    expect(report.ticketKeys[0]).toBe(live.key);
    expect(report.ticketKeys.filter((k) => k === live.key)).toHaveLength(1);
    expect(report.openQuestions[0]?.ticketKey).toBe(live.key);
  });

  it("ends early with fewer tickets, and lets a person mark one reviewed", async () => {
    await api.calls.end("call-blue-harbor-live", {
      transcript: [
        {
          id: "seg-1",
          speaker: "client",
          name: "Tom Reyes",
          text: "That works for us.",
          atSec: 20,
        },
      ],
    });
    const report = await api.calls.report("call-blue-harbor-live");
    expect(report.ticketKeys.length).toBe(2);
    const key = report.ticketKeys[0] ?? "";
    const reviewed = await api.story.updateTicket(key, { reviewed: true });
    expect(reviewed.needsReview).toBe(false);
    expect(reviewed.activity.at(-1)?.text).toBe("Reviewed");
  });

  it("builds a plain report for a call that ended before the assistant", async () => {
    const report = await api.calls.report("call-blue-harbor-intro");
    expect(report.outcome.label).not.toBe("");
    expect(report.ticketKeys).toEqual([]);
  });
});
