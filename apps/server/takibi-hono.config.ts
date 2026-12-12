import { defineConfig } from 'takibi-hono/config'

// Source of truth is the TypeSpec contract in `../../contract`. It is compiled to
// OpenAPI first (`pnpm openapi` in that package), and every generator reads that
// same document, so the server and the client can never drift apart.
export default defineConfig({
  input: '../../contract/openapi/openapi.yaml',
  schema: 'valibot',
  output: 'src/handlers',
  defineHandler: {
    output: 'src/routes.ts',
    template: true,
  },
  components: {
    output: 'src/components/index.ts',
  },
})
