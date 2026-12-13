import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { createApp } from '../main'

// The production layout: the built SPA of `apps/client` lies next to the bundle.
let clientDir: string
let app: ReturnType<typeof createApp>

beforeAll(async () => {
  clientDir = await mkdtemp(join(tmpdir(), 'calendar-client-'))
  await mkdir(join(clientDir, 'assets'))
  await writeFile(join(clientDir, 'index.html'), '<!doctype html><div id="app"></div>')
  await writeFile(join(clientDir, 'assets', 'app.css'), 'body{}')

  app = createApp(clientDir)
})

afterAll(async () => {
  await rm(clientDir, { recursive: true, force: true })
})

describe('serving the SPA', () => {
  it('serves the entry point and static assets', async () => {
    const index = await app.request('/')
    const asset = await app.request('/assets/app.css')

    expect(index.status).toBe(200)
    expect(await index.text()).toContain('<div id="app">')

    expect(asset.status).toBe(200)
    expect(asset.headers.get('content-type')).toContain('text/css')
  })

  it('falls back to the entry point for client-side routes', async () => {
    const response = await app.request('/book/meeting-30')

    expect(response.status).toBe(200)
    expect(await response.text()).toContain('<div id="app">')
  })

  // Regression: the fallback used to swallow unknown API paths, answering with
  // the HTML of the app and status 200 instead of a 404.
  it.each(['/api', '/api/nope', '/api/meeting-types/nope'])('keeps %s a 404', async (path) => {
    const response = await app.request(path)

    expect(response.status).toBe(404)
    expect(response.headers.get('content-type')).toContain('text/plain')
    expect(await response.text()).not.toContain('<div id="app">')
  })

  it('still serves the API', async () => {
    const response = await app.request('/api/meeting-types')

    expect(response.status).toBe(200)
  })
})
