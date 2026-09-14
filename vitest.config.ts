import { defineConfig } from "vitest/config";
import path from "node:path";

// Tests run against a dedicated Postgres database (impact_intelligence_test)
// — never the dev database — so `npm test` never touches data you're
// looking at in the dashboard. See tests/README.md.
export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/unit/**/*.test.ts"],
    env: {
      DATABASE_URL:
        process.env.TEST_DATABASE_URL ??
        "postgresql://impact_app:impact_dev_pw@localhost:5432/impact_intelligence_test",
    },
    hookTimeout: 30_000,
    testTimeout: 15_000,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "server-only": path.resolve(__dirname, "./tests/stubs/server-only.ts"),
    },
  },
});
