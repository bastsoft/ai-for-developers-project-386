import { serve } from '@hono/node-server'
import { serveStatic } from '@hono/node-server/serve-static'
import { existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { Hono } from 'hono'
import api from './index'

// Every API route of the contract lives under this prefix (see `@route` in the
// TypeSpec document), which is what keeps the SPA fallback away from the API.
const API_PREFIX = '/api'

export function createApp(clientDir = resolve(import.meta.dirname, 'client')) {
  const app = new Hono()

  // API routes are generated from the OpenAPI document by takibi-hono.
  app.route('/', api)

  // In a production image the server also ships the built SPA of `apps/client`,
  // placed next to this bundle. When it is absent (local development) the client
  // is served by Vite instead.
  const indexFile = join(clientDir, 'index.html')
  if (existsSync(indexFile)) {
    app.use('*', serveStatic({ root: clientDir }))
    // Client-side routes are resolved by falling back to `index.html`. An unknown
    // API path must stay a 404 instead of turning into the HTML of the app.
    const fallback = serveStatic({ path: indexFile })
    app.get('*', (c, next) => (c.req.path.startsWith(API_PREFIX) ? next() : fallback(c, next)))
  }

  return app
}

export function startServer(port = Number(process.env.PORT) || 3000) {
  return serve({ fetch: createApp().fetch, port }, (info) => {
    console.log(`Server is listening on http://localhost:${info.port}`)
  })
}

// Runs only when this file is the entry point, so tests can import `createApp`
// without a server listening on a port.
if (import.meta.main) {
  startServer()
}
