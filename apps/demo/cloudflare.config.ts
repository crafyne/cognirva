import { bindings, defineConfig, defineWorker } from "cf/config";

const accountId = process.env.CLOUDFLARE_ACCOUNT_ID ?? "replace-with-your-account-id";
const siteDomain = process.env.COGNIRVA_SITE_DOMAIN;
const pilotDbName = process.env.PILOT_REQUESTS_DB_NAME ?? "cognirva-pilot-requests";
const pilotRateLimitNamespace = process.env.PILOT_RATE_LIMIT_NAMESPACE ?? "1001";

export default defineConfig({
  accountId,
  worker: defineWorker({
    name: "cognirva-site",
    entrypoint: "./worker.ts",
    compatibilityDate: "2026-11-29",
    domains: siteDomain ? [siteDomain] : undefined,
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
