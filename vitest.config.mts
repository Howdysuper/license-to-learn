// vitest.config.ts: unit tests for the progress engine, toolkit logic and lab algorithms.
import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./", import.meta.url)) } },
  test: { include: ["tests/**/*.test.{ts,tsx}"], environment: "node", testTimeout: 30000 },
});
