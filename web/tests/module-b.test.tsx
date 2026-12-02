import { api, configureApi, playedCallBody } from "@ember/api";
import { initialLiveState, liveReducer, LivePanel } from "@ember/live";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { BriefScreen, CallDetailScreen, CallsScreen, ReviewScreen } from "@/features/calls";
import { useSession } from "@/lib/session";
import { Api, setupMockBackend } from "./helpers/mockApi";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/calls",
}));

setupMockBackend();
beforeEach(() => useSession.setState({ userId: null }));

function renderAs(userId: string, ui: React.ReactNode) {
  useSession.setState({ userId });
  return render(<Api userId={userId}>{ui}</Api>);
}

/** Ends the Blue Harbor call the way the live screen does, so there is a draft summary to review. */
async function endBlueHarbor() {
  configureApi({ baseUrl: "http://localhost/api", getUserId: () => "sam" });
  const events = await api.calls.scenario("call-blue-harbor-live");
  await api.calls.end("call-blue-harbor-live", playedCallBody(events));
}

describe("Calls", () => {
  it("lists calls and sends each to the right place", async () => {
    const user = userEvent.setup();
    renderAs("sam", <CallsScreen />);

    const list = await screen.findByRole("list", { name: "Calls" });
    expect(within(list).getByRole("link", { name: /Open brief for Blue Harbor/ })).toHaveAttribute(
      "href",
      "/calls/call-blue-harbor-live/prep",
    );
    expect(
      within(list).getByRole("link", { name: /Open call for Blue Harbor Logistics, Intro call/ }),
    ).toHaveAttribute("href", "/calls/call-blue-harbor-intro");

    await user.click(screen.getByRole("radio", { name: "Completed" }));
    await waitFor(() =>
      expect(screen.queryByRole("link", { name: /Open brief for/ })).not.toBeInTheDocument(),
    );
  });

  it("says so when nothing matches the search", async () => {
    const user = userEvent.setup();
    renderAs("sam", <CallsScreen />);
    await screen.findByRole("list", { name: "Calls" });
    await user.type(screen.getByRole("searchbox", { name: "Search calls" }), "zzzz");
    expect(await screen.findByText("No calls match")).toBeInTheDocument();
  });

  it("shows a completed call's summary, answers and transcript", async () => {
    const user = userEvent.setup();
    renderAs("sam", <CallDetailScreen callId="call-blue-harbor-intro" />);

    expect(await screen.findByRole("heading", { name: "Intro call" })).toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: "Answers" }));
    expect(await screen.findByText(/ready-made connectors/)).toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: "Transcript" }));
    expect(await screen.findByRole("list", { name: "Transcript" })).toBeInTheDocument();
  });
});

describe("Call brief", () => {
  it("shows the plan and lets the rep start the scripted call", async () => {
    renderAs("sam", <BriefScreen callId="call-blue-harbor-live" />);

    expect(await screen.findByRole("region", { name: /Questions to ask/ })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /Call snapshot/ })).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Participants" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Start call" })).toHaveAttribute(
      "href",
      "/live/call-blue-harbor-live",
    );
  });

  it("does not offer to start a call that has no script", async () => {
    renderAs("sam", <BriefScreen callId="call-solvex-qa" />);
    expect(await screen.findByText("Where things stand")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Start call" })).not.toBeInTheDocument();
    expect(screen.getByText(/only scripted for the Blue Harbor call/)).toBeInTheDocument();
  });
});

describe("Live panel", () => {
  async function playedToTheEnd() {
    renderAs("sam", <div />);
    configureApi({ baseUrl: "http://localhost/api", getUserId: () => "sam" });
    const events = await api.calls.scenario("call-blue-harbor-live");
    const { briefing } = await api.story.briefing("call-blue-harbor-live");
    return { state: events.reduce(liveReducer, initialLiveState), checklist: briefing.questions };
  }

  it("shows the newest card as the hero, earlier ones in history, and the next question", async () => {
    const user = userEvent.setup();
    const { state, checklist } = await playedToTheEnd();
    const onFeedback = vi.fn();

    render(
      <LivePanel
        state={state}
        checklist={checklist}
        elapsedSec={430}
        onFeedback={onFeedback}
        onAsked={vi.fn()}
      />,
    );

    expect(screen.getByText("Listening")).toBeInTheDocument();
    expect(screen.getByText("Hidden from screen share")).toBeInTheDocument();
    // The last card is the held question: who must confirm, what to say now.
    const current = screen.getByRole("region", { name: "Current card" });
    expect(
      within(current).getByText("Needs confirmation from Commercial lead"),
    ).toBeInTheDocument();
    expect(
      within(current).getByText(/I will confirm our position with our commercial lead/),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Who else must agree before a first phase can start?"),
    ).toBeInTheDocument();

    const history = screen.getByRole("region", { name: "Earlier cards" });
    await user.click(
      within(history)
        .getAllByRole("button", { name: /Answer/ })
        .at(-1)!,
    );
    await user.click(await within(history).findByRole("button", { name: "Useful" }));
    expect(onFeedback).toHaveBeenCalledWith("card-integration", "useful");
    // A knowledge base answer names its source and how sure it is.
    expect(within(history).getByText(/Confidence/)).toBeInTheDocument();

    expect(screen.getByRole("log", { name: "Transcript" })).toHaveTextContent("Thank you all.");
  });

  it("labels a suggestion from general knowledge and offers the three actions", async () => {
    const user = userEvent.setup();
    const { state } = await playedToTheEnd();
    const onCardAction = vi.fn();
    render(
      <LivePanel
        state={state}
        elapsedSec={430}
        onFeedback={vi.fn()}
        onAsked={vi.fn()}
        onCardAction={onCardAction}
      />,
    );
    const history = screen.getByRole("region", { name: "Earlier cards" });
    await user.click(
      within(history)
        .getAllByRole("button", { name: /General knowledge/ })
        .at(-1)!,
    );
    const card = await within(history).findByRole("article", {
      name: "General knowledge suggestion",
    });
    expect(within(card).getByText("Not found in our knowledge base")).toBeInTheDocument();
    expect(within(card).getByText("Verify before committing")).toBeInTheDocument();
    expect(within(card).getByText("Assumptions")).toBeInTheDocument();
    await user.click(within(card).getByRole("button", { name: "Create follow-up task" }));
    expect(onCardAction).toHaveBeenCalledWith(
      expect.objectContaining({ kind: "general_knowledge" }),
      "task",
    );
    expect(
      within(card).getByRole("button", { name: "Add to KB after verification" }),
    ).toBeInTheDocument();
    expect(within(card).getByRole("button", { name: "Copy" })).toBeInTheDocument();
  });

  it("tracks the discovery questions, talk ratio, sentiment, objections and notes", async () => {
    const user = userEvent.setup();
    const { state, checklist } = await playedToTheEnd();
    render(
      <LivePanel
        state={state}
        checklist={checklist}
        elapsedSec={430}
        onFeedback={vi.fn()}
        onAsked={vi.fn()}
      />,
    );
    await user.click(screen.getByRole("tab", { name: /Call tracker/ }));
    expect(screen.getByText(/7 of 8 covered/)).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /^You \d+%, Client \d+%$/ })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Sentiment over the call" })).toBeInTheDocument();
    expect(screen.getByText(/Another vendor quoted less/)).toBeInTheDocument();
    expect(screen.getByText(/Liability and cap: held for the commercial lead/)).toBeInTheDocument();
  });
});

describe("Review summary", () => {
  it("lets the rep fix a line, approve, and then see what changed", async () => {
    const user = userEvent.setup();
    await endBlueHarbor();
    renderAs("sam", <ReviewScreen callId="call-blue-harbor-live" />);

    expect(await screen.findByRole("heading", { name: "Draft summary" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Edit next action" }));
    const input = screen.getByRole("textbox", { name: "Next action" });
    await user.clear(input);
    await user.type(input, "Send the plan and the security answer today{Enter}");
    expect(
      await screen.findByText("Send the plan and the security answer today"),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Approve summary" }));
    const dialog = await screen.findByRole("dialog", { name: /Approve this summary/ });
    await user.click(within(dialog).getByRole("button", { name: "Approve" }));

    expect(
      await screen.findByText(/tasks from this call, and the opportunity is updated/),
    ).toBeInTheDocument();
    expect(screen.getByText("Approved")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Approve summary" })).not.toBeInTheDocument();

    const tasks = await api.tasks.list({});
    // The summary's tasks are now tickets, created by the AI, alongside the ones already on the board.
    const created = tasks.filter(
      (t) =>
        t.task.source === "call_summary" &&
        t.task.title === "Send the integration plan and the security answer today",
    );
    expect(created).toHaveLength(1);

    await user.click(screen.getByRole("button", { name: "View follow-up draft" }));
    const sheet = await screen.findByRole("dialog");
    expect(await within(sheet).findByText("Facts used")).toBeInTheDocument();
  });

  it("says there is nothing to review before the call has happened", async () => {
    renderAs("sam", <ReviewScreen callId="call-blue-harbor-live" />);
    expect(await screen.findByText("No summary to review")).toBeInTheDocument();
  });
});
