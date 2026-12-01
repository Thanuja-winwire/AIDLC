import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// The browser calls /api/*; the dev proxy strips the prefix and forwards to FastAPI on port 8000.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:8000",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },
  test: { environment: "node" },
});
