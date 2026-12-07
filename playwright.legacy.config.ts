import { defineConfig } from "@playwright/test";
import base from "./playwright.config";

export default defineConfig(base, {
  grep: /@legacy-pad/,
  grepInvert: [],
  workers: 2,
  outputDir: "test-results/legacy-pad",
  reporter: process.env.CI ? [["list"], ["github"], ["json", { outputFile: "test-results/legacy-pad-results.json" }]] : "list",
  use: { baseURL: "http://127.0.0.1:4774/math-tutor-app/" },
  webServer: {
    command: "npm run dev -- --host 127.0.0.1 --port 4774 --strictPort",
    env: { VITE_LEGACY_SCRATCHPAD: "1" },
    url: "http://127.0.0.1:4774/math-tutor-app/",
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
