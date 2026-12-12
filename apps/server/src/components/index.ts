import * as v from 'valibot'

export const EventTypeSchema = v.pipe(
  v.object({
    id: v.pipe(v.string(), v.description('Stable identifier of the event type.')),
    title: v.pipe(
      v.string(),
      v.description('Human-readable name shown to the guest, for example "Intro call".'),
    ),
    description: v.pipe(v.string(), v.description('What the meeting is about.')),
    durationMinutes: v.pipe(
      v.pipe(v.number(), v.integer(), v.minValue(5), v.maxValue(240)),
      v.description('How long a booked slot lasts.'),
    ),
  }),
  v.description('A kind of meeting the owner offers, for example a 30 minute intro call.'),
)

export type EventType = v.InferOutput<typeof EventTypeSchema>

export const ListEventTypesParamsParamsSchema = v.pipe(
  v.string(),
  v.regex(/^-?(?:0|[1-9]\d*)$/),
  v.metadata({ type: 'integer', minimum: 1, maximum: 100 }),
  v.transform((input) => globalThis.Number(input)),
  v.number(),
  v.safeInteger(),
  v.minValue(1),
  v.maxValue(100),
)
