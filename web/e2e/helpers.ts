import { expect, type Page } from "@playwright/test";

/**
 * Plays the Blue Harbor call at 4x, jumping from question to question: a knowledge-base answer, a
 * general-knowledge suggestion and a sensitive hold. Ends when the script has finished.
 */
export async function playStoryCall(page: Page) {
  await page.getByRole("radio", { name: "4×" }).click();
  const jump = page.getByRole("button", { name: "Next client question" });
  await jump.click();
  await expect(page.getByRole("article", { name: "Answer" })).toContainText("three phases", {
    timeout: 20_000,
  });
  await jump.click();
  await expect(page.getByRole("article", { name: "General knowledge suggestion" })).toContainText(
    "Not found in our knowledge base",
    { timeout: 20_000 },
  );
  for (let i = 0; i < 6 && (await jump.isEnabled()); i += 1) await jump.click();
  await expect(page.getByRole("article", { name: "Needs confirmation" })).toContainText(
    "Needs confirmation from Commercial lead",
    { timeout: 30_000 },
  );
  await expect(page.getByText("The script has finished.")).toBeVisible({ timeout: 60_000 });
}
