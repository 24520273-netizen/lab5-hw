import { z } from 'zod'
import { queryBanLog } from '../services/evidenceApi.js'

const reelIdSchema = z.string().regex(/^[a-fA-F0-9]{24}$/)

const inputSchema = z.object({
  reelId: reelIdSchema,
}).strict()

const sourceTypeSchema = z.enum(['synthetic', 'verified'])

const eventSchema = z.object({
  timestamp: z.string().min(1).max(50),
  type: z.string().min(1).max(100),
  sourceType: sourceTypeSchema,
}).strict()

const responseSchema = z.object({
  reelId: reelIdSchema,
  banEvents: z.array(eventSchema).min(1).max(100),
  handcamEvents: z.array(eventSchema).min(1).max(100),
  timeDifferenceMs: z.number().finite(),
  sourceType: sourceTypeSchema,
  source: z.object({
    kind: sourceTypeSchema,
    verified: z.boolean(),
    label: z.string().min(1).max(1000),
    reference: z.string().max(2048).nullable(),
  }).strict(),
  disclaimer: z.string().max(1000).optional(),
}).strict()

function failure(status, message) {
  return JSON.stringify({
    ok: false,
    tool: 'compareBanTimeline',
    status,
    message,
  })
}

function isConsistent(timeline, requestedId) {
  if (timeline.reelId.toLowerCase() !== requestedId.toLowerCase()) {
    return false
  }

  if (timeline.source.kind !== timeline.sourceType) {
    return false
  }

  if (timeline.source.verified !== (timeline.sourceType === 'verified')) {
    return false
  }

  const events = [...timeline.banEvents, ...timeline.handcamEvents]

  if (events.some(event => event.sourceType !== timeline.sourceType)) {
    return false
  }

  const banTime = Date.parse(timeline.banEvents[0].timestamp)
  const handcamTime = Date.parse(timeline.handcamEvents[0].timestamp)

  if (!Number.isFinite(banTime) || !Number.isFinite(handcamTime)) {
    return false
  }

  return timeline.timeDifferenceMs === banTime - handcamTime
}

export async function executeTimelineComparison(input, { signal } = {}) {
  const validation = inputSchema.safeParse(input)

  if (!validation.success) {
    return failure(
      'invalid_input',
      'A valid reelId is required; unexpected fields are not allowed.'
    )
  }

  if (signal?.aborted) {
    return failure('canceled', 'The request was canceled.')
  }

  try {
    const timeline = await queryBanLog(validation.data.reelId, signal)

    if (signal?.aborted) {
      return failure('canceled', 'The request was canceled.')
    }

    const parsed = responseSchema.safeParse(timeline)

    if (
      !parsed.success ||
      !isConsistent(parsed.data, validation.data.reelId)
    ) {
      return failure(
        'invalid_response',
        'The timeline response does not satisfy the expected contract.'
      )
    }

    return JSON.stringify({
      ok: true,
      tool: 'compareBanTimeline',
      timeline: parsed.data,
      disclaimer: parsed.data.sourceType === 'synthetic'
        ? 'Synthetic teaching data only; no official ban records were verified.'
        : 'Check original sources before drawing conclusions.',
    })
  } catch (error) {
    if (signal?.aborted || error.name === 'AbortError') {
      return failure('canceled', 'The request was canceled.')
    }

    if (error.status === 404) {
      return failure('not_found', 'Evidence record not found.')
    }

    if (error.status === 429) {
      return failure(
        'rate_limited',
        'Read-only request limit reached. Try again later.'
      )
    }

    return failure(
      'api_error',
      'Unable to retrieve the timeline comparison.'
    )
  }
}
