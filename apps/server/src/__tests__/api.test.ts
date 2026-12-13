import { describe, expect, it } from 'vitest'

import app from '../index'

// The app without the SPA: only the routes generated from the OpenAPI document.
describe('GET /api/meeting-types', () => {
  it('returns the meeting types', async () => {
    const response = await app.request('/api/meeting-types')

    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toContain('application/json')

    const body = (await response.json()) as unknown[]
    expect(body).toHaveLength(2)
    expect(body[0]).toMatchObject({
      id: 'meeting-15',
      title: 'Встреча на 15 минут',
      durationMinutes: 15,
    })
  })

  it('honours the `limit` query parameter', async () => {
    const response = await app.request('/api/meeting-types?limit=1')

    expect(response.status).toBe(200)
    expect(await response.json()).toHaveLength(1)
  })

  // The limits come from the TypeSpec contract (`@minValue(1)`, `@maxValue(100)`)
  // and are enforced by the Valibot schemas generated from it.
  it.each(['abc', '0', '500', '1.5'])('rejects limit=%s with 400', async (limit) => {
    const response = await app.request(`/api/meeting-types?limit=${limit}`)

    expect(response.status).toBe(400)
    const body = (await response.json()) as {
      error: string
      issues: { slot: string; issues: { path: string }[] }[]
    }
    expect(body.error).toBe('Validation failed')
    expect(body.issues[0]?.slot).toBe('query')
    expect(body.issues[0]?.issues[0]?.path).toBe('limit')
  })

  it('responds 404 to an unknown API path', async () => {
    const response = await app.request('/api/nope')

    expect(response.status).toBe(404)
  })
})
