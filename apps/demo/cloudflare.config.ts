import { bindings, defineConfig, defineWorker } from "cf/config";

const accountId = process.env.CLOUDFLARE_ACCOUNT_ID ?? "3a4fa2a58ce1d87349849743500a7420";
const siteDomain = process.env.COGNIRVA_SITE_DOMAIN ?? "cognirva-site.crafyne.com";
const pilotDbName = process.env.PILOT_REQUESTS_DB_NAME ?? "cognirva-pilot-requests";
const pilotRateLimitNamespace = process.env.PILOT_RATE_LIMIT_NAMESPACE ?? "721903";

export default defineConfig({
  accountId,
  worker: defineWorker({
    name: "cognirva-site",
    entrypoint: "./worker.ts",
    compatibilityDate: "2026-11-29",
    domains: [siteDomain],
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      PILOT_REQUESTS_DB: bindings.d1({ name: pilotDbName }),
      PILOT_REQUESTS_LIMIT: bindings.rateLimit({ namespace: pilotRateLimitNamespace, simple: { limit: 5, period: 60 } }),
    },
  }),
});
