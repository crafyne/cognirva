import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const base = "http://localhost:3000";
const browser = await chromium.launch({ channel: "chrome" });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

const routes = ["/", "/demo", "/privacy", "/terms", "/workspace", "/search", "/knowledge", "/studio", "/shield", "/insights", "/activity", "/settings"];
const report = [];

for (const route of routes) {
  await page.goto(`${base}${route}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(500);
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
  report.push({
    route,
    violations: results.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      help: violation.help,
      nodes: violation.nodes.slice(0, 3).map((node) => node.target.join(" ")),
    })),
  });
}

await page.goto(`${base}/workspace`, { waitUntil: "networkidle" });
await page.keyboard.press("Meta+k");
await page.waitForTimeout(300);
const palette = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
report.push({
  route: "/workspace palette",
  violations: palette.violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    help: violation.help,
    nodes: violation.nodes.slice(0, 3).map((node) => node.target.join(" ")),
  })),
});

const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true });
const mobilePage = await mobile.newPage();
await mobilePage.goto(`${base}/workspace`, { waitUntil: "networkidle" });
await mobilePage.getByRole("button", { name: "Buka navigasi" }).click();
await mobilePage.waitForTimeout(400);
const drawer = await new AxeBuilder({ page: mobilePage }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
report.push({
  route: "/workspace mobile drawer",
  violations: drawer.violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    help: violation.help,
    nodes: violation.nodes.slice(0, 3).map((node) => node.target.join(" ")),
  })),
});

console.log(JSON.stringify(report, null, 2));
await mobile.close();
await context.close();
await browser.close();
