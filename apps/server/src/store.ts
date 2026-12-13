import type { MeetingType } from './components'

// The data lives in the process memory: a restart resets it to these defaults.
const meetingTypes: MeetingType[] = [
  {
    id: 'meeting-15',
    title: 'Встреча на 15 минут',
    description: 'Короткая встреча, чтобы познакомиться и обсудить один вопрос.',
    durationMinutes: 15,
  },
  {
    id: 'meeting-30',
    title: 'Встреча на 30 минут',
    description: 'Встреча, на которой успеем разобрать тему подробнее.',
    durationMinutes: 30,
  },
]

export function listMeetingTypes(limit?: number): MeetingType[] {
  return limit === undefined ? [...meetingTypes] : meetingTypes.slice(0, limit)
}
