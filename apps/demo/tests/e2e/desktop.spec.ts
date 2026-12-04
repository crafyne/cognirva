import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { composer, setRole, startEmptySession, waitForAnswer } from "./helpers";

const publicRoutes = [
  "/",
  "/product",
  "/security",
  "/deployment",
  "/docs",
  "/docs/deployment",
  "/docs/security",
  "/docs/administration",
  "/docs/operations",
  "/docs/api",
  "/docs/migration",
  "/docs/self-host",
  "/docs/self-host/requirements",
  "/docs/self-host/docker-compose",
  "/docs/self-host/configuration",
  "/docs/self-host/identity",
  "/docs/self-host/operations",
  "/docs/self-host/kubernetes",
  "/docs/self-host/security",
  "/docs/self-host/troubleshooting",
  "/pilot",
  "/privacy",
  "/terms",
  "/this-page-does-not-exist",
];

test("Signal landing validates pilot intake and displays the acknowledged reference", async ({ page }) => {
  await page.route("**/api/pilot-requests", async (route) => {
    expect(route.request().method()).toBe("POST");
    expect(route.request().postDataJSON()).toMatchObject({ email: "buyer@example.com", consent: true });
    await route.fulfill({ status: 201, json: { reference: route.request().headers()["idempotency-key"] } });
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Every answer has a trace.");
  await expect(page.getByText("Synthetic preview")).toBeVisible();

  await page.getByRole("link", { name: "Request a pilot" }).first().click();
  await expect(page).toHaveURL(/\/pilot$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Request a pilot.");

  const consentLayout = await page.locator(".sig-checkbox-row").evaluate((element) => {
    const style = getComputedStyle(element);
    return { display: style.display, fontWeight: style.fontWeight, gap: style.gap };
  });
  expect(consentLayout).toEqual({ display: "flex", fontWeight: "400", gap: "10px" });

  await page.getByRole("button", { name: "Request a pilot" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Check the highlighted fields." })).toBeVisible();
  await expect(page.locator("[aria-invalid='true']")).toHaveCount(5);

  await page.getByLabel("Name").fill("Pilot Buyer");
  await page.getByLabel("Work email").fill("buyer@example.com");
  await page.getByLabel("Company").fill("Demo Company");
  await page.getByLabel("What should Cognirva answer?").fill("Maintenance SOP search for two plants");
  await page.getByLabel(/I agree that Crafyne may store these details/i).check();
  await page.getByRole("button", { name: "Request a pilot" }).click();

  await expect(page.getByRole("heading", { name: "Pilot request received." })).toBeVisible({
    timeout: 3_000,
  });
  await expect(page.getByText(/Your reference is/i)).toBeVisible();

  await page.goto("/demo");
  await expect(page).toHaveURL(/\/pilot$/);
});

test("documentation search, navigation, and deployment article work", async ({ page }) => {
  await page.goto("/docs");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Cognirva documentation");

  const sidebar = page.getByLabel("Documentation sidebar");
  const search = sidebar.getByLabel("Search documentation");
  await search.fill("Docker Compose");
  await expect(sidebar.getByRole("link", { name: /Docker Compose installation/ })).toBeVisible();
  await expect(sidebar.getByRole("link", { name: "Deployment" })).toHaveCount(0);

  await search.fill("zzzz");
  await expect(sidebar.getByText("No page matches that search.")).toBeVisible();

  await search.fill("");
  await sidebar.getByRole("link", { name: "Deployment" }).click();
  await expect(page).toHaveURL(/\/docs\/deployment$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Deploy Cognirva");
  await expect(page.getByRole("heading", { name: "Before you start" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Documentation pagination" })).toBeVisible();
});

test("workspace streams a grounded answer, cancels, retries, and opens a citation", async ({ page }) => {
  await startEmptySession(page);

  await page.getByRole("button", { name: "What is the leave policy for a five-day request?" }).click();
  await waitForAnswer(page);

  const answer = page.locator("article").last();
  await expect(answer).toContainText("ten business days");
  await expect(answer).toContainText("[1]");
  await expect(page.getByRole("tab", { name: /Activity/ })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByText("Answer complete").first()).toBeVisible();

  await page.getByRole("button", { name: /^Open source/ }).first().click();
  await expect(page.getByRole("tab", { name: "Preview" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("link", { name: "Open Document" })).toBeVisible();

  await page.getByRole("tab", { name: "Activity" }).click();
  await composer(page).fill("Summarize the Line 2 maintenance steps.");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Stop response" })).toBeVisible();
  await page.getByRole("button", { name: "Stop response" }).click();
  await expect(page.getByText("Stopped. You can retry or edit the question.")).toBeVisible();
  await page.getByRole("button", { name: "Retry answer" }).first().click();
  await waitForAnswer(page);
});

test("command palette is keyboard navigable and search respects the active role", async ({ page }) => {
  await page.goto("/workspace");
  await page.keyboard.press("Meta+k");
  const palette = page.getByRole("dialog", { name: "Search pages and actions" });
  await expect(palette).toBeVisible();
  await page.keyboard.type("search");
  await expect(palette.getByRole("button", { name: "Search", exact: true })).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/search$/);

  await setRole(page, "member");
  await expect(page.getByRole("link", { name: "Knowledge" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Search" })).toBeVisible();

  await page.locator("#knowledge-search").fill("maintenance");
  await expect(page.getByText("No authorized result")).toBeVisible();
  await expect(page.getByText("Line 2 Maintenance SOP")).toHaveCount(0);
  await expect(page.getByText("Payroll Calendar")).toHaveCount(0);

  await setRole(page, "owner");
  await expect(page.getByText("Line 2 Maintenance SOP").first()).toBeVisible();
});

test("knowledge upload rejects a bad file and adds a valid document", async ({ page }) => {
  await page.goto("/knowledge");
  await page.getByRole("button", { name: "Upload document" }).click();
  const dialog = page.getByRole("dialog", { name: "Upload a document" });
  await expect(dialog).toBeVisible();

  const input = page.getByLabel("Choose a document to upload");
  await input.setInputFiles({
    name: "payload.exe",
    mimeType: "application/octet-stream",
    buffer: Buffer.from("not a document"),
  });
  await expect(page.getByRole("alert").filter({ hasText: "Use PDF" })).toBeVisible();

  await input.setInputFiles({
    name: "Demo Upload.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("%PDF-1.4 demo"),
  });
  await expect(page.getByText("Demo Upload.pdf")).toBeVisible();
  await page.getByRole("button", { name: "Start upload" }).click();
  await expect(dialog).toBeHidden({ timeout: 15_000 });

  const row = page.getByRole("row", { name: /Demo Upload/ });
  await expect(row).toBeVisible();
  await expect(row).toContainText("Indexing");
  await expect(row).toContainText("Ready", { timeout: 8_000 });
});

test("key screens have no WCAG A or AA axe violations", async ({ page }) => {
  test.setTimeout(60_000);
  const routes = [...publicRoutes, "/workspace", "/search", "/knowledge", "/shield", "/settings"];
  for (const route of routes) {
    await page.goto(route);
    await page.waitForTimeout(300);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
    expect(results.violations, `${route} violations`).toEqual([]);
  }

  await page.goto("/workspace");
  await page.keyboard.press("Meta+k");
  await expect(page.getByRole("dialog", { name: "Search pages and actions" })).toBeVisible();
  const palette = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
  expect(palette.violations).toEqual([]);
});

test("public pages reflow across widths and pass axe at phone width", async ({ page }) => {
  test.setTimeout(120_000);
  for (const width of [1440, 1024, 768, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of publicRoutes) {
      await page.goto(route);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${route} at ${width}px`).toBeLessThanOrEqual(1);
    }
  }

  await page.goto("/product");
  await expect(page.getByRole("columnheader", { name: "Layer" })).toBeVisible();
  await page.goto("/docs/deployment");
  await expect(page.getByRole("columnheader", { name: "Check" })).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of publicRoutes) {
    await page.goto(route);
    await page.waitForTimeout(250);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
    expect(results.violations, `${route} mobile violations`).toEqual([]);
  }
});

test("public site has an English skip link and correct document language", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();

  await page.goto("/workspace");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
});

test("theme and language preferences persist across reloads", async ({ page }) => {
  await page.goto("/workspace");
  const theme = page.getByRole("button", { name: /^Theme:/ });
  await expect(theme).toHaveAccessibleName(/Dark/);

  await theme.click();
  await theme.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await theme.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(theme).toHaveAccessibleName(/Dark/);

  await page.getByLabel("Language").selectOption("id");
  await expect(page.getByRole("link", { name: "Ruang kerja" })).toBeVisible();

  await page.getByLabel(/Language|Bahasa/).selectOption("en");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("button", { name: /^Theme:/ })).toHaveAccessibleName(/Dark/);
  await expect(page.getByRole("link", { name: "Workspace" })).toBeVisible();
});

