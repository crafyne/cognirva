import { expect, test } from "@playwright/test";
import { composer } from "./helpers";

test("mobile workspace reflows without overflow and exposes the drawer", async ({ page }) => {
  await page.goto("/workspace");
  await expect(composer(page)).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);

  await page.getByRole("button", { name: "Open navigation" }).click();
  const drawer = page.getByRole("dialog", { name: "Main navigation" });
  await expect(drawer).toBeVisible();
  await expect(drawer.getByRole("button", { name: "New session" })).toBeVisible();
  await expect(drawer.getByRole("combobox", { name: "View as" })).toBeVisible();

  await drawer.getByRole("button", { name: "New session" }).click();
  await expect(drawer).toBeHidden();
  await expect(page.getByRole("button", { name: "What is the leave policy for a five-day request?" })).toBeVisible();

  await composer(page).fill("What is the leave policy for a five-day request?");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByRole("button", { name: "Stop response" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Stop response" })).toBeHidden({ timeout: 20_000 });
  await expect(page.locator("article").last()).toContainText("ten business days");

  await page.getByRole("button", { name: "Open session details" }).click();
  await expect(page.getByRole("dialog", { name: "Session details" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Session details" })).toBeHidden();
});

test("mobile Signal landing and menu navigation hold up", async ({ page }) => {
  await page.goto("/");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);

  await page.getByRole("button", { name: "Menu" }).click();
  const menu = page.getByRole("navigation", { name: "Mobile navigation" });
  await expect(menu.getByRole("link", { name: "Product" })).toBeVisible();
  await menu.getByRole("link", { name: "Request a pilot" }).click();
  await expect(page).toHaveURL(/\/pilot$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Request a pilot.");
});

test("mobile docs menu and search work", async ({ page }) => {
  await page.goto("/docs");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);

  await page.getByText("On this page", { exact: true }).click();
  const mobileNav = page.getByRole("navigation", { name: "Mobile documentation pages" });
  await expect(mobileNav.getByRole("link", { name: "Deployment" })).toBeVisible();

  await page.locator("#docs-search-mobile").fill("Docker Compose");
  await expect(mobileNav.getByRole("link", { name: /Docker Compose installation/ })).toBeVisible();
  await expect(mobileNav.getByRole("link", { name: "Deployment" })).toHaveCount(0);

  await page.locator("#docs-search-mobile").fill("");
  await mobileNav.getByRole("link", { name: "Deployment" }).click();
  await expect(page).toHaveURL(/\/docs\/deployment$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Deploy Cognirva");
});

test("mobile role switch hides restricted sections", async ({ page }) => {
  await page.goto("/workspace");
  await page.getByRole("button", { name: "Open navigation" }).click();
  const drawer = page.getByRole("dialog", { name: "Main navigation" });
  await drawer.getByRole("combobox", { name: "View as" }).selectOption("member");
  await expect(drawer.getByRole("link", { name: "Knowledge" })).toHaveCount(0);
  await expect(drawer.getByRole("link", { name: "Insights" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
});
