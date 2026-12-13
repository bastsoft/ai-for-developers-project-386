import { Hono } from 'hono'
import { getApiMeetingTypesHandler } from '../routes'
import { listMeetingTypes } from '../store'

export const apiHandler = new Hono().get(
  '/api/meeting-types',
  getApiMeetingTypesHandler(async (c, { query }) => listMeetingTypes(query.limit)),
)
