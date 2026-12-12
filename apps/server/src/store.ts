import type { EventType } from './components'

// The data lives in the process memory: a restart resets it to these defaults.
const eventTypes: EventType[] = [
  {
    id: 'meeting-15',
    title: 'Встреча на 15 минут',
    description: 'Короткий созвон, чтобы познакомиться и обсудить один вопрос.',
    durationMinutes: 15,
  },
  {
    id: 'meeting-30',
    title: 'Встреча на 30 минут',
    description: 'Созвон, на котором успеем разобрать тему подробнее.',
    durationMinutes: 30,
  },
]

export function listEventTypes(limit?: number): EventType[] {
  return limit === undefined ? [...eventTypes] : eventTypes.slice(0, limit)
}
