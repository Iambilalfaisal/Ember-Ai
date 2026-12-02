import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { BriefScreen } from "@/features/calls";
import { BRIEFING_SECTIONS } from "@/features/calls/briefingCopy";
import { useSession } from "@/lib/session";
import { Api, setupMockBackend } from "./helpers/mockApi";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/calls/call-blue-harbor-live/prep",
}));

setupMockBackend();
beforeEach(() => useSession.setState({ userId: null }));

function renderAs(userId: string, ui: React.ReactNode) {
  useSession.setState({ userId });
  return render(<Api userId={userId}>{ui}</Api>);
}

describe("The pre-call briefing", () => {
  it("shows the ten sections, who reviewed it, and opens a source from the research trail", async () => {
    const user = userEvent.setup();
    renderAs("sam", <BriefScreen callId="call-blue-harbor-live" />);

    await screen.findByRole("navigation", { name: "Sections of the brief" });
    for (const s of BRIEFING_SECTIONS) {
      expect(screen.getByRole("region", { name: new RegExp(s.label) })).toBeInTheDocument();
    }
    expect(screen.getByText(/Researched by AI on .* Reviewed by Priya Nair\./)).toBeInTheDocument();

    const trail = screen.getByRole("region", { name: /Research trail/ });
    await user.click(within(trail).getAllByRole("button", { name: /Open source/ })[0]!);
    const drawer = await screen.findByRole("dialog");
    expect(within(drawer).getByRole("heading")).toBeInTheDocument();
    expect(within(drawer).getByText(/./, { selector: "blockquote" })).toBeInTheDocument();
    await user.click(within(drawer).getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("offers to start the call", async () => {
    renderAs("sam", <BriefScreen callId="call-blue-harbor-live" />);
    expect(await screen.findByRole("link", { name: "Start call" })).toHaveAttribute(
      "href",
      "/live/call-blue-harbor-live",
    );
  });

  it("falls back to the short brief for a call without research", async () => {
    renderAs("sam", <BriefScreen callId="call-solvex-qa" />);
    expect(await screen.findByLabelText("Account summary")).toBeInTheDocument();
  });
});
