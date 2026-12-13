import { defineConfig } from '@hey-api/openapi-ts'

// Source of truth is the TypeSpec contract in `../../contract`. It is compiled
// to OpenAPI first, and the server and the client are generated from that same
// document, so they can never drift apart.
export default defineConfig({
  input: '../../contract/openapi/openapi.yaml',
  output: 'src/client/generated',
  plugins: [
    '@hey-api/typescript',
    '@hey-api/schemas',
    // Runtime validation of API data on the client.
    'valibot',
    '@hey-api/sdk',
    '@hey-api/client-fetch',
    // Query/mutation hooks for Vue Query.
    '@tanstack/vue-query',
  ],
})
