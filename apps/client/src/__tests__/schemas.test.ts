import { describe, expect, it } from 'vitest'
import * as v from 'valibot'

import { vListMeetingTypesQuery, vMeetingType } from '@/client/generated/valibot.gen'

// The schemas are generated from the OpenAPI document, so they carry the very
// limits the server validates with: `@minValue` / `@maxValue` of the contract.
describe('generated Valibot schemas', () => {
  it('accepts a meeting type that conforms to the contract', () => {
    const result = v.safeParse(vMeetingType, {
      id: 'meeting-30',
      title: 'Встреча на 30 минут',
      description: 'Встреча на 30 минут',
      durationMinutes: 30,
    })

    expect(result.success).toBe(true)
  })

  it.each([
    { durationMinutes: 0, what: 'below the minimum' },
    { durationMinutes: 300, what: 'above the maximum' },
    { durationMinutes: 22.5, what: 'not an integer' },
  ])('rejects a duration $what', (fields) => {
    const result = v.safeParse(vMeetingType, {
      id: 'meeting-30',
      title: 'Встреча на 30 минут',
      description: 'Встреча на 30 минут',
      ...fields,
    })

    expect(result.success).toBe(false)
  })

  it('rejects a missing required field', () => {
    const result = v.safeParse(vMeetingType, { id: 'meeting-30', title: 'x', description: 'y' })

    expect(result.success).toBe(false)
  })

  it.each([
    { limit: 1, success: true },
    { limit: 100, success: true },
    { limit: 0, success: false },
    { limit: 500, success: false },
  ])('validates limit=$limit as $success', ({ limit, success }) => {
    expect(v.safeParse(vListMeetingTypesQuery, { limit }).success).toBe(success)
  })
})
