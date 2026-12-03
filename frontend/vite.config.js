import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The backend runs on port 8000 by default; /api is proxied so the
// HttpOnly session cookie is same-origin during local development.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": { target: "http://localhost:8000", changeOrigin: true },
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.js"],
    include: ["tests/**/*.test.{js,jsx}"],
    css: false,
  },
});
