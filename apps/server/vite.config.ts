import { defineConfig } from 'vite'

// Bundles the server into a single self-contained file for the production image.
export default defineConfig({
  ssr: {
    // Inline every dependency (hono, valibot, ...) so the image needs no
    // node_modules at all. Node builtins stay external.
    noExternal: true,
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    ssr: 'src/main.ts',
    minify: true,
    rollupOptions: {
      output: {
        entryFileNames: 'main.js',
      },
    },
  },
})
