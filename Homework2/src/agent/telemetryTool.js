import { z } from 'zod'
import { fetchTelemetry } from '../services/evidenceApi.js'

const reelIdSchema = z.string().regex(/^[a-fA-F0-9]{24}$/)

const inputSchema = z.object({
  reelId: reelIdSchema,
}).strict()

const responseSchema = z.object({
  reelId: reelIdSchema,
  fps: z.number().finite().nonnegative(),
  fpsStability: z.enum(['NOMINAL', 'MARGINAL', 'DESYNC']),
  verticalRecoilDeg: z.number().finite(),
  syncOffsetMs: z.number().finite(),
  frameDeltaMs: z.number().finite().nonnegative().optional(),
  sourceType: z.enum(['synthetic', 'verified']),
  source: z.object({
    kind: z.enum(['synthetic', 'verified']),
    verified: z.boolean(),
    label: z.string(),
    reference: z.string().nullable(),
  }),
})

function failure(status, message) {
  return JSON.stringify({
    ok: false,
    tool: 'queryEvidenceTelemetry',
    status,
    message,
  })
}

export async function executeTelemetryQuery(input, { signal } = {}) {
  const validation = inputSchema.safeParse(input)

  if (!validation.success) {
    return failure(
      'invalid_input',
      'A valid reelId is required; additional fields are not allowed.'
    )
  }

  if (signal?.aborted) {
    return failure('canceled', 'The request was canceled.')
  }

  try {
    const telemetry = await fetchTelemetry(
      validation.data.reelId,
      signal
    )

    if (signal?.aborted) {
      return failure('canceled', 'The request was canceled.')
    }

    const parsed = responseSchema.safeParse(telemetry)

    if (
      !parsed.success ||
      parsed.data.reelId.toLowerCase() !==
        validation.data.reelId.toLowerCase() ||
      parsed.data.sourceType !== parsed.data.source.kind ||
      parsed.data.source.verified !==
        (parsed.data.sourceType === 'verified')
    ) {
      return failure(
        'invalid_response',
        'The telemetry response does not satisfy the expected contract.'
      )
    }

    return JSON.stringify({
      ok: true,
      tool: 'queryEvidenceTelemetry',
      telemetry: parsed.data,
      disclaimer: parsed.data.sourceType === 'synthetic'
        ? 'Synthetic teaching data; not verified gameplay evidence.'
        : 'Source metadata must be independently verified.',
    })
  } catch (error) {
    if (signal?.aborted || error.name === 'AbortError') {
      return failure('canceled', 'The request was canceled.')
    }

    if (error.status === 404) {
      return failure('not_found', 'Evidence record not found.')
    }

    return failure(
      'api_error',
      'Unable to retrieve telemetry from the evidence service.'
    )
  }
}
