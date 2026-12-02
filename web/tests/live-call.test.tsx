import { api, configureApi } from "@ember/api";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LiveCallScreen } from "@/features/calls";
import { useSession } from "@/lib/session";
import { Api, setupMockBackend } from "./helpers/mockApi";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/live/call-blue-harbor-live",
}));

setupMockBackend();
beforeEach(() => useSession.setState({ userId: null }));

function renderLive() {
  useSession.setState({ userId: "sam" });
  configureApi({ baseUrl: "http://localhost/api", getUserId: () => "sam" });
  return render(
    <Api userId="sam">
      <LiveCallScreen callId="call-blue-harbor-live" />
    </Api>,
  );
}

describe("The live call", () => {
  it("moves the call to live, jumps between client questions and holds the sensitive one with an automatic task", async () => {
    const user = userEvent.setup();
    renderLive();

    const jump = await screen.findByRole("button", { name: "Next client question" });
    await waitFor(async () =>
      expect((await api.calls.get("call-blue-harbor-live")).call.status).toBe("live"),
    );

    // Question one is answered from the knowledge base, with its source and confidence.
    await user.click(jump);
    await user.click(screen.getByRole("radio", { name: "4×" }));
    const card = await screen.findByRole("article", { name: "Answer" }, { timeout: 8000 });
    expect(within(card).getByText(/Confidence/)).toBeInTheDocument();
    expect(within(card).getByRole("button", { name: /Integration guide v3/ })).toBeInTheDocument();

    // Skip ahead to the eighth question, the one about liability.
    for (let i = 0; i < 7; i += 1) await user.click(jump);
    expect(jump).toBeDisabled();

    const held = await screen.findByRole(
      "article",
      { name: "Needs confirmation" },
      { timeout: 10_000 },
    );
    expect(within(held).getByText("Needs confirmation from Commercial lead")).toBeInTheDocument();
    expect(await within(held).findByText(/Task NOVA-\d+ created and assigned/)).toBeInTheDocument();

    // The task exists, was raised by the AI, and points at what Nadia said.
    const tickets = await api.story.tickets({ callId: "call-blue-harbor-live" });
    const ticket = tickets.find((t) => t.title.startsWith("Get a written answer"));
    expect(ticket?.reporter.kind).toBe("ai");
    expect(ticket?.origin?.quote).toMatch(/will you accept liability/i);
    expect(ticket?.origin?.speaker).toBe("Nadia Okoro");
  }, 30_000);

  it("shows a suggestion from general knowledge with its banner and creates a follow-up task from it", async () => {
    const user = userEvent.setup();
    renderLive();
    const jump = await screen.findByRole("button", { name: "Next client question" });
    await user.click(screen.getByRole("radio", { name: "4×" }));
    // Questions in order: 1 knowledge base, 2 general knowledge.
    await user.click(jump);
    await user.click(jump);

    const card = await screen.findByRole(
      "article",
      { name: "General knowledge suggestion" },
      { timeout: 10_000 },
    );
    expect(within(card).getByText("Not found in our knowledge base")).toBeInTheDocument();
    expect(within(card).getByText("Verify before committing")).toBeInTheDocument();
    await user.click(within(card).getByRole("button", { name: "Create follow-up task" }));
    expect(await within(card).findByText(/Task NOVA-\d+ created/)).toBeInTheDocument();
    const tickets = await api.story.tickets({ callId: "call-blue-harbor-live" });
    expect(tickets.some((t) => t.title.startsWith("Verify and follow up"))).toBe(true);
  }, 30_000);
});
