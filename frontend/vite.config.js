import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Dev server on 5173 proxies /api to the backend on 8000 (uvicorn port).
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
    coverage: { provider: "v8", include: ["src/**/*.{js,jsx}"], reporter: ["text", "json-summary"] },
  },
});
