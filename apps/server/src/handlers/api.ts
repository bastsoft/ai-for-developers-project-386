import { Hono } from 'hono'
import { getApiEventTypesHandler } from '../routes'
import { listEventTypes } from '../store'

export const apiHandler = new Hono().get(
  '/api/event-types',
  getApiEventTypesHandler(async (c, { query }) => listEventTypes(query.limit)),
)
