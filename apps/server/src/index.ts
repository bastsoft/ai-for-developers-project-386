import { Hono } from 'hono'
import { apiHandler } from './handlers'

const app = new Hono()

export const api = app.route('/', apiHandler)

export default app
