import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// The one story the demo tells, start to finish: research before the call, the live call, what the
// call leaves behind, and the team follow-up. Screens are reached by link, because a page reload
// resets the in-page demo data.

async function signInAs(page: Page, name: string) {
  await page.goto("/sign-in");
  await page.getByRole("button", { name: new RegExp(name) }).click();
}

async function viewAs(page: Page, current: string, next: string) {
  await page.getByRole("button", { name: `Account menu for ${current}` }).click();
  await page.getByRole("button", { name: new RegExp(next) }).click();
}

const nav = (page: Page, name: string) =>
  page.getByRole("navigation", { name: "Main" }).getByRole("link", { name, exact: true });

async function setTheme(page: Page, theme: "light" | "dark") {
  await page.evaluate((value) => {
    document.documentElement.dataset["theme"] = value;
    document.documentElement.classList.toggle("dark", value === "dark");
  }, theme);
  // Colours ease between themes; scan once they have settled.
  await page.waitForTimeout(500);
}

async function noAxeViolations(page: Page, where: string) {
  for (const theme of ["light", "dark"] as const) {
    await setTheme(page, theme);
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(
      result.violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`),
      `${where} (${theme})`,
    ).toEqual([]);
  }
  await setTheme(page, "light");
}

test("the story from briefing to team follow-up", async ({ page }) => {
  test.setTimeout(180_000);

  // 1. Before the call: read the briefing and open a source from the research trail.
  await signInAs(page, "Sam Okafor");
  await page.getByRole("link", { name: "Open the brief for Blue Harbor Logistics" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Call brief" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Call snapshot" })).toBeVisible();
  await page
    .getByRole("button", { name: /Open source/ })
    .first()
    .click();
  const drawer = page.getByRole("dialog");
  await expect(drawer).toBeVisible();
  await noAxeViolations(page, "source drawer");
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await noAxeViolations(page, "briefing");

  // 2. The live call: a knowledge-base answer, a general-knowledge suggestion, a sensitive hold.
  await page.getByRole("link", { name: "Start call" }).click();
  await page.getByRole("radio", { name: "4×" }).click();
  const jump = page.getByRole("button", { name: "Next client question" });
  await jump.click();
  const answer = page.getByRole("article", { name: "Answer" });
  await expect(answer).toContainText("three phases", { timeout: 20_000 });
  await expect(answer.getByRole("button", { name: /Integration guide v3/ })).toBeVisible();
  await jump.click();
  const general = page.getByRole("article", { name: "General knowledge suggestion" });
  await expect(general).toContainText("Not found in our knowledge base", { timeout: 20_000 });
  await expect(general).toContainText("Verify before committing");
  await noAxeViolations(page, "live call");
  for (let i = 0; i < 6 && (await jump.isEnabled()); i += 1) await jump.click();
  const held = page.getByRole("article", { name: "Needs confirmation" });
  await expect(held).toContainText("Needs confirmation from Commercial lead", { timeout: 30_000 });
  await expect(held).toContainText(/Task NOVA-\d+ created and assigned/, { timeout: 10_000 });

  // 3. After the call: the summary, a task, its origin quote, and the jump to the transcript.
  await page.getByRole("button", { name: "End call" }).click();
  await expect(page).toHaveURL(/\/calls\/call-blue-harbor-live$/);
  const report = page.getByRole("region", { name: "Call report" });
  await expect(report).toBeVisible({ timeout: 15_000 });
  await noAxeViolations(page, "call report");
  const tasks = report.getByRole("group", { name: "Tasks from this call" });
  await tasks.getByRole("link").first().click();
  await expect(page).toHaveURL(/\/tasks\/NOVA-\d+$/);
  await expect(page.getByRole("region", { name: "Created by AI, review" })).toBeVisible();
  const origin = page.getByRole("region", { name: "Where this came from" });
  await expect(origin.locator("blockquote")).toBeVisible();
  await noAxeViolations(page, "ticket");
  await origin.getByRole("link", { name: "Open in the transcript" }).click();
  await expect(page).toHaveURL(/\/calls\/call-blue-harbor-live\?t=/);
  await expect(page.locator('[aria-current="true"]')).toBeVisible();

  // 4. The team: only a lead sees it. Open a member, then one of their tasks.
  await viewAs(page, "Sam Okafor", "Priya Nair");
  await nav(page, "Team view").click();
  await page.getByRole("radio", { name: "People" }).click();
  await expect(page).toHaveURL(/view=people/);
  await noAxeViolations(page, "team people");
  await page.getByRole("link", { name: /Sam Okafor/ }).click();
  await expect(page.getByRole("heading", { name: "Sam Okafor" })).toBeVisible();
  const mine = page.getByRole("region", { name: "Tasks" });
  await mine.getByRole("link", { name: /Size the first phase/ }).click();
  await page.getByLabel("Add a comment").fill("Checked the range with Rafael.");
  await page.getByRole("button", { name: "Post comment" }).click();
  await expect(
    page.getByRole("region", { name: "Comments" }).getByText("Checked the range with Rafael."),
  ).toBeVisible();
  await expect(page.getByRole("region", { name: "Activity" })).toBeVisible();
  await noAxeViolations(page, "ticket comments");
});

test("filters stay in the address bar and survive a trip to a ticket and back", async ({
  page,
}) => {
  await signInAs(page, "Priya Nair");
  await nav(page, "Tasks").click();
  await page.getByRole("radio", { name: "Board" }).click();
  await expect(page).toHaveURL(/view=board/);
  await page.getByLabel("Search tasks").fill("proposal");
  await expect(page).toHaveURL(/q=proposal/);
  await page.getByRole("group", { name: "Task board" }).getByRole("link").first().click();
  await expect(page).toHaveURL(/\/tasks\/NOVA-\d+$/);
  await page.getByRole("button", { name: "Back" }).click();
  await expect(page).toHaveURL(/view=board.*q=proposal|q=proposal.*view=board/);
  await expect(page.getByLabel("Search tasks")).toHaveValue("proposal");
});

test("a rep cannot open the team view", async ({ page }) => {
  await signInAs(page, "Sam Okafor");
  await expect(
    page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Team view" }),
  ).toHaveCount(0);
});
