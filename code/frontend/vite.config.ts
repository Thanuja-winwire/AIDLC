import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// Dev server on 5173 proxies /api to the backend on 8000 so no manual wiring is needed.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': { target: 'http://localhost:8000', changeOrigin: true },
    },
  },
  test: { environment: 'node' },
})
