import { api, configureApi, playedCallBody } from "@ember/api";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { TasksScreen, TicketScreen } from "@/features/tasks";
import { MemberScreen, TeamScreen } from "@/features/team-view";
import { useSession } from "@/lib/session";
import { Api, setupMockBackend } from "./helpers/mockApi";

const push = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push, replace: vi.fn(), back: vi.fn() }),
  usePathname: () => "/tasks",
}));

setupMockBackend();
beforeEach(() => useSession.setState({ userId: null }));

async function afterCall(userId = "sam") {
  configureApi({ baseUrl: "http://localhost/api", getUserId: () => "sam" });
  await api.calls.end(
    "call-blue-harbor-live",
    playedCallBody(await api.calls.scenario("call-blue-harbor-live")),
  );
  configureApi({ baseUrl: "http://localhost/api", getUserId: () => userId });
  useSession.setState({ userId });
}

describe("The task board", () => {
  it("shows four columns and moves a task between them", async () => {
    useSession.setState({ userId: "priya" });
    render(
      <Api userId="priya">
        <TasksScreen />
      </Api>,
    );
    await userEvent.click(await screen.findByRole("radio", { name: "Board" }));
    const board = await screen.findByRole("group", { name: "Task board" });
    for (const name of ["To do", "In progress", "In review", "Done"]) {
      expect(within(board).getByRole("region", { name })).toBeInTheDocument();
    }
    const todo = within(board).getByRole("region", { name: "To do" });
    const select = (await within(todo).findAllByRole("combobox"))[0]!;
    const key = select.getAttribute("aria-label")!.replace("Move ", "");
    await userEvent.selectOptions(select, "In review");
    const review = within(board).getByRole("region", { name: "In review" });
    await waitFor(() =>
      expect(within(review).getByRole("combobox", { name: `Move ${key}` })).toBeInTheDocument(),
    );
  });
});

describe("The ticket page", () => {
  it("shows where the task came from and links to the transcript moment", async () => {
    await afterCall();
    const [first] = await api.story.tickets({ callId: "call-blue-harbor-live" });
    render(
      <Api userId="sam">
        <TicketScreen ticketKey={first!.key} />
      </Api>,
    );
    const origin = await screen.findByRole("region", { name: "Where this came from" });
    expect(within(origin).getByRole("link", { name: "Open in the transcript" })).toHaveAttribute(
      "href",
      expect.stringMatching(/^\/calls\/call-blue-harbor-live\?t=call-blue-harbor-live-seg-\d+$/),
    );
  });

  it("adds a comment and marks an AI-made task as reviewed", async () => {
    await afterCall();
    const [first] = await api.story.tickets({ callId: "call-blue-harbor-live" });
    render(
      <Api userId="sam">
        <TicketScreen ticketKey={first!.key} />
      </Api>,
    );
    await screen.findByRole("region", { name: "Created by AI, review" });
    await userEvent.click(screen.getByRole("button", { name: "Mark reviewed" }));
    await waitFor(() =>
      expect(screen.queryByRole("region", { name: "Created by AI, review" })).toBeNull(),
    );
    await userEvent.type(screen.getByLabelText("Add a comment"), "Looks right to me");
    await userEvent.click(screen.getByRole("button", { name: "Post comment" }));
    const comments = await screen.findByRole("region", { name: "Comments" });
    expect(await within(comments).findByText("Looks right to me")).toBeInTheDocument();
  });

  it("says so when the task does not exist", async () => {
    useSession.setState({ userId: "sam" });
    render(
      <Api userId="sam">
        <TicketScreen ticketKey="NOVA-9999" />
      </Api>,
    );
    expect(await screen.findByText("That task doesn't exist")).toBeInTheDocument();
  });
});

describe("The team view", () => {
  it("lists people with their load and opens one", async () => {
    useSession.setState({ userId: "priya" });
    render(
      <Api userId="priya">
        <TeamScreen />
      </Api>,
    );
    await userEvent.click(await screen.findByRole("radio", { name: "People" }));
    const list = await screen.findByRole("list", { name: "Team members" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(6);
    expect(within(list).getAllByRole("progressbar").length).toBe(6);
    expect(within(list).getAllByRole("link")[0]).toHaveAttribute(
      "href",
      expect.stringMatching(/^\/team\/members\/.+/),
    );
  });

  it("shows a member's skills, calls and tasks grouped by status", async () => {
    useSession.setState({ userId: "priya" });
    render(
      <Api userId="priya">
        <MemberScreen memberId="priya" />
      </Api>,
    );
    expect(await screen.findByRole("heading", { name: "Priya Nair" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Upcoming calls" })).toBeInTheDocument();
    const tasks = await screen.findByRole("region", { name: "Tasks" });
    expect(within(tasks).getAllByRole("link").length).toBeGreaterThan(0);
  });
});

describe("The team view, opportunities", () => {
  it("opens an opportunity from its company name and from anywhere else on its row", async () => {
    useSession.setState({ userId: "priya" });
    render(
      <Api userId="priya">
        <TeamScreen />
      </Api>,
    );
    const link = await screen.findByRole("link", { name: "Solvex Manufacturing" });
    expect(link).toHaveAttribute("href", "/deals/solvex");
    await userEvent.click(within(link.closest("tr")!).getByText("Ask whether legal has questions"));
    expect(push).toHaveBeenCalledWith("/deals/solvex");
  });
});
