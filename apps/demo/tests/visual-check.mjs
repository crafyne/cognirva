import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const base = "http://localhost:3000";
const out = "test-results/visual";
await mkdir(out, { recursive: true });

async function waitForServer() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const response = await fetch(base);
      if (response.ok) return;
    } catch {
      // Server is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error("Dev server did not start");
}

await waitForServer();

const browser = await chromium.launch({ channel: "chrome" });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
const issues = [];
page.on("console", (message) => {
  if (message.type() === "error") issues.push(`console: ${message.text()}`);
});
page.on("pageerror", (error) => issues.push(`pageerror: ${error.message}`));

async function shot(name, options = {}) {
  await page.screenshot({ path: `${out}/${name}.png`, ...options });
}

await page.goto(`${base}/`, { waitUntil: "networkidle" });
await shot("01-landing-desktop");
await shot("02-landing-desktop-full", { fullPage: true });

await page.goto(`${base}/workspace`, { waitUntil: "networkidle" });
await page.waitForTimeout(600);
await page.getByRole("button", { name: "Sesi baru" }).click();
await page.waitForTimeout(400);
await shot("03-workspace-empty");

await page.getByRole("button", { name: "Bagaimana kebijakan cuti untuk pengajuan lima hari?" }).click();
await page.waitForTimeout(400);
await shot("04-workspace-streaming");
await page.waitForTimeout(7000);
await shot("05-workspace-answer");

const citation = page.locator("button[aria-label^='Buka sumber']").first();
if (await citation.count()) {
  await citation.click();
  await page.waitForTimeout(400);
  await shot("06-workspace-source-preview");
}

await page.keyboard.press("Meta+k");
await page.waitForTimeout(300);
await shot("07-command-palette");
await page.keyboard.type("pencarian");
await page.waitForTimeout(200);
await page.keyboard.press("Enter");
await page.waitForTimeout(900);
await shot("08-search-page");

const roleSelect = page.getByRole("combobox", { name: "Lihat sebagai" });
await roleSelect.selectOption("member");
await page.waitForTimeout(600);
const bodyText = await page.locator("body").innerText();
if (bodyText.includes("Line 2 Maintenance SOP")) issues.push("member saw restricted Line 2 SOP in search");
if (bodyText.includes("Payroll Calendar")) issues.push("member saw restricted Payroll Calendar in search");
await shot("09-search-member");

await page.goto(`${base}/knowledge`, { waitUntil: "networkidle" });
await page.waitForTimeout(500);
await shot("10-knowledge-denied-member");
await roleSelect.selectOption("knowledge_manager");
await page.waitForTimeout(700);
await page.getByRole("link", { name: "Line 2 Maintenance SOP" }).first().click();
await page.waitForTimeout(800);
await shot("11-knowledge-detail");

await page.goto(`${base}/studio`, { waitUntil: "networkidle" });
await page.waitForTimeout(500);
await shot("12-studio");

await page.evaluate(() => localStorage.setItem("cognirva.role", "owner"));
await page.goto(`${base}/shield`, { waitUntil: "networkidle" });
await page.waitForTimeout(500);
await shot("13-shield");
await page.getByRole("tab", { name: /Audit/ }).click();
await page.waitForTimeout(300);
await shot("14-shield-audit");

await page.goto(`${base}/insights`, { waitUntil: "networkidle" });
await page.waitForTimeout(500);
await shot("15-insights");

await page.goto(`${base}/settings`, { waitUntil: "networkidle" });
await page.waitForTimeout(500);
await shot("16-settings");

await page.goto(`${base}/demo`, { waitUntil: "networkidle" });
await page.waitForTimeout(400);
await shot("17-demo");

await page.evaluate(() => {
  localStorage.setItem("cognirva.theme", "dark");
  localStorage.setItem("cognirva.locale", "en");
  localStorage.setItem("cognirva.role", "owner");
});
await page.goto(`${base}/workspace`, { waitUntil: "networkidle" });
await page.waitForTimeout(600);
await shot("18-workspace-dark-en");

const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, deviceScaleFactor: 2 });
const mobilePage = await mobile.newPage();
await mobilePage.goto(`${base}/workspace`, { waitUntil: "networkidle" });
await mobilePage.waitForTimeout(700);
await mobilePage.screenshot({ path: `${out}/19-workspace-mobile.png` });
await mobilePage.getByRole("button", { name: "Buka navigasi" }).click();
await mobilePage.waitForTimeout(400);
await mobilePage.screenshot({ path: `${out}/20-workspace-mobile-nav.png` });
await mobilePage.keyboard.press("Escape");
await mobilePage.waitForTimeout(300);
const overflow = await mobilePage.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
if (overflow > 1) issues.push(`mobile horizontal overflow: ${overflow}px`);
await mobilePage.goto(`${base}/`, { waitUntil: "networkidle" });
await mobilePage.waitForTimeout(500);
await mobilePage.screenshot({ path: `${out}/21-landing-mobile.png` });
const landingOverflow = await mobilePage.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
if (landingOverflow > 1) issues.push(`landing mobile horizontal overflow: ${landingOverflow}px`);

await mobile.close();
await context.close();
await browser.close();

console.log(JSON.stringify({ issues, screenshots: out }, null, 2));
