import { expect, type Page } from "@playwright/test";

export async function setRole(page: Page, role: "owner" | "admin" | "knowledge_manager" | "member" | "auditor") {
  await page.getByRole("combobox", { name: "View as" }).selectOption(role);
}

export async function startEmptySession(page: Page) {
  await page.goto("/workspace");
  await page.getByRole("button", { name: "New session" }).click();
  await expect(page.getByRole("button", { name: "What is the leave policy for a five-day request?" })).toBeVisible();
}

export async function waitForAnswer(page: Page) {
  const stop = page.getByRole("button", { name: "Stop response" });
  await expect(stop).toBeVisible();
  await expect(stop).toBeHidden({ timeout: 20_000 });
}

export function composer(page: Page) {
  return page.locator("#workspace-composer");
}
