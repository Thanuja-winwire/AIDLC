import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Dev server on 5173 proxies /api to the FastAPI backend on 8000 (matches backend CORS defaults).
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
  },
});
