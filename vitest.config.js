import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// Root config so `vitest run` from the repository root (as Verify does)
// uses jsdom and the frontend setup file.
export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    include: ["frontend/tests/**/*.test.jsx"],
    setupFiles: ["./frontend/tests/setup.js"],
    coverage: {
      provider: "v8",
      include: ["frontend/src/**/*.{js,jsx}"],
      reporter: ["text", "json-summary"],
    },
  },
});
