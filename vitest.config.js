import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// Root-level config so `vitest` run from the repository root (as Verify does)
// always gets the jsdom environment, even if no --config flag is passed.
export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    environmentOptions: { jsdom: { url: "http://localhost/" } },
    globals: true,
    setupFiles: ["./frontend/tests/setup.js"],
    include: ["frontend/tests/**/*.{test,spec}.{js,jsx,ts,tsx}"],
    coverage: {
      provider: "v8",
      include: ["frontend/src/**"],
    },
  },
});
