import * as v from 'valibot'

export const MeetingTypeSchema = v.pipe(
  v.object({
    id: v.pipe(v.string(), v.description('Stable identifier of the meeting type.')),
    title: v.pipe(
      v.string(),
      v.description('Human-readable name shown to the guest, for example "Intro meeting".'),
    ),
    description: v.pipe(v.string(), v.description('What the meeting is about.')),
    durationMinutes: v.pipe(
      v.pipe(v.number(), v.integer(), v.minValue(5), v.maxValue(240)),
      v.description('How long a booked slot lasts.'),
    ),
  }),
  v.description('A kind of meeting the owner offers, for example a 30 minute introduction.'),
)

export type MeetingType = v.InferOutput<typeof MeetingTypeSchema>

export const ListMeetingTypesParamsParamsSchema = v.pipe(
  v.string(),
  v.regex(/^-?(?:0|[1-9]\d*)$/),
  v.metadata({ type: 'integer', minimum: 1, maximum: 100 }),
  v.transform((input) => globalThis.Number(input)),
  v.number(),
  v.safeInteger(),
  v.minValue(1),
  v.maxValue(100),
)
