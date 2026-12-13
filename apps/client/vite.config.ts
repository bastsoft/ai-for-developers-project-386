import { fileURLToPath, URL } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    // In development the client is served by Vite and the API by the Hono server
    // started with `pnpm --filter @calendar/server dev`. In production the server
    // ships the built client itself and no proxy is needed.
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
})
