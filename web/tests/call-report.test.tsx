import { api, configureApi, playedCallBody } from "@ember/api";
import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CallDetailScreen } from "@/features/calls";
import { useSession } from "@/lib/session";
import { Api, setupMockBackend } from "./helpers/mockApi";

const nav = vi.hoisted(() => ({ search: "" }));
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(nav.search),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/calls/call-blue-harbor-live",
}));

setupMockBackend();
beforeEach(() => {
  useSession.setState({ userId: null });
  nav.search = "";
});

async function renderAfterCall() {
  configureApi({ baseUrl: "http://localhost/api", getUserId: () => "sam" });
  await api.calls.end(
    "call-blue-harbor-live",
    playedCallBody(await api.calls.scenario("call-blue-harbor-live")),
  );
  useSession.setState({ userId: "sam" });
  return render(
    <Api userId="sam">
      <CallDetailScreen callId="call-blue-harbor-live" />
    </Api>,
  );
}

describe("The post-call summary", () => {
  it("shows the outcome, how it went, key moments, decisions, open questions and the tasks it created", async () => {
    await renderAfterCall();
    const report = await screen.findByRole("region", { name: "Call report" });

    expect(within(report).getByText("Next step agreed")).toBeInTheDocument();
    expect(
      within(report).getByRole("img", { name: "Sentiment over the call" }),
    ).toBeInTheDocument();
    expect(within(report).getByText(/Our side \d+%, the client \d+%/)).toBeInTheDocument();

    const moments = within(report).getByRole("group", { name: "Key moments" });
    expect(within(moments).getAllByRole("listitem").length).toBeGreaterThanOrEqual(8);
    for (const label of ["Answered", "Suggested", "Held", "Objection", "Changed", "Next step"]) {
      expect(within(moments).getAllByText(label).length, label).toBeGreaterThan(0);
    }
    expect(within(report).getByText(/Run a two-week paid discovery/)).toBeInTheDocument();
    const open = within(report).getByRole("group", { name: "Open questions" });
    expect(within(open).getByText(/Contract length and exit terms/)).toBeInTheDocument();

    const tasks = await within(report).findByRole("group", { name: "Tasks from this call" });
    const first = await within(tasks).findAllByRole("link");
    expect(first.length).toBeGreaterThanOrEqual(7);
    expect(first[0]).toHaveAttribute("href", expect.stringMatching(/^\/tasks\/NOVA-\d+$/));
    expect(within(tasks).getAllByText(/Created by AI, review/).length).toBeGreaterThanOrEqual(7);
  });

  it("links every key moment to the line in the transcript", async () => {
    await renderAfterCall();
    const report = await screen.findByRole("region", { name: "Call report" });
    const links = within(report).getAllByRole("link", { name: /Open in the transcript/ });
    expect(links.length).toBeGreaterThanOrEqual(8);
    for (const link of links) {
      expect(link.getAttribute("href")).toMatch(
        /^\/calls\/call-blue-harbor-live\?t=call-blue-harbor-live-seg-\d+$/,
      );
    }
  });

  it("opens the transcript at the line a link points to", async () => {
    configureApi({ baseUrl: "http://localhost/api", getUserId: () => "sam" });
    await api.calls.end(
      "call-blue-harbor-live",
      playedCallBody(await api.calls.scenario("call-blue-harbor-live")),
    );
    const held = (await api.calls.report("call-blue-harbor-live")).keyMoments.find(
      (m) => m.kind === "held",
    );
    nav.search = `t=${held?.segmentId}`;
    useSession.setState({ userId: "sam" });
    render(
      <Api userId="sam">
        <CallDetailScreen callId="call-blue-harbor-live" />
      </Api>,
    );
    const log = await screen.findByRole("list", { name: "Transcript" });
    const line = log.querySelector(`[id="line-${held?.segmentId}"]`);
    expect(line).not.toBeNull();
    expect(line).toHaveAttribute("aria-current", "true");
    expect(line?.textContent).toMatch(/liability/);
  });
});
