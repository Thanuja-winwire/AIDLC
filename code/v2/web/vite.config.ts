/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  const proxy = {
    '/api': { target: env.API_PROXY_TARGET || 'http://localhost:4000' },
  };

  return {
    plugins: [react()],
    // The API only accepts changes from its configured web origin, so the port must not drift.
    server: { port: 5173, strictPort: true, proxy },
    preview: { port: 5173, strictPort: true, proxy },
    test: {
      environment: 'jsdom',
      setupFiles: './tests/setup.ts',
      testTimeout: 15000,
      coverage: { include: ['src/**/*.{ts,tsx}'], exclude: ['src/main.tsx'] },
    },
  };
});
