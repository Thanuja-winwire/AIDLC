import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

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
    include: ["tests/**/*.test.jsx"],
    setupFiles: ["./tests/setup.js"],
    coverage: { provider: "v8", include: ["src/**/*.{js,jsx}"], reporter: ["text", "json-summary"] },
  },
});
