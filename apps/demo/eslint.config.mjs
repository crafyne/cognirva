import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // The demo hydrates localStorage-backed preferences after mount to avoid
      // a server/client mismatch. This is an external-store read, not derived state.
      "react-hooks/set-state-in-effect": "off",
    },
  },
  globalIgnores([".next/**", "test-results/**", "playwright-report/**"]),
]);
