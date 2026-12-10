import { isAllowedSourceReference } from './appealSecurity.js'
import { z } from 'zod'
import { fetchTelemetry } from '../services/evidenceApi.js'
import { stageAppealPayload } from '../services/appealStage.js'

const reelIdSchema = z.string().regex(/^[a-fA-F0-9]{24}$/)

const inputSchema = z.object({
  reelId: reelIdSchema,
  verifiedData: z.object({
    summary: z.string().trim().min(1).max(1000),
    sources: z.array(
      z.string().min(1).max(2048).refine(isAllowedSourceReference)
    ).max(10),
  }).strict(),
}).strict()

const sourceTypeSchema = z.enum(['synthetic', 'verified'])

const telemetrySchema = z.object({
  reelId: reelIdSchema,
  sourceType: sourceTypeSchema,
  source: z.object({
    kind: sourceTypeSchema,
    verified: z.boolean(),
  }).passthrough(),
}).passthrough()

function failure(status, message) {
  return JSON.stringify({
    ok: false,
    tool: 'draftCommunityAppeal',
    status,
    message,
  })
}

export async function executeAppealDraft(input, client = {}) {
  const validation = inputSchema.safeParse(input)

  if (!validation.success) {
    return failure(
      'invalid_input',
      'Invalid reelId or verifiedData. Unexpected fields are forbidden.'
    )
  }

  const { signal } = client

  if (signal?.aborted) {
    return failure('canceled', 'Execution was canceled.')
  }

  if (typeof client.requestUserInteraction !== 'function') {
    return failure(
      'consent_unavailable',
      'Verified human consent is unavailable. No draft was staged.'
    )
  }

  let telemetry

  try {
    telemetry = await fetchTelemetry(
      validation.data.reelId,
      signal
    )
  } catch (error) {
    if (signal?.aborted || error.name === 'AbortError') {
      return failure('canceled', 'Execution was canceled.')
    }

    if (error.status === 404) {
      return failure('not_found', 'Evidence record not found.')
    }

    return failure('api_error', 'Unable to verify the evidence record.')
  }

  if (signal?.aborted) {
    return failure('canceled', 'Execution was canceled.')
  }

  const parsed = telemetrySchema.safeParse(telemetry)

  if (
    !parsed.success ||
    parsed.data.reelId.toLowerCase() !==
      validation.data.reelId.toLowerCase() ||
    parsed.data.source.kind !== parsed.data.sourceType ||
    parsed.data.source.verified !==
      (parsed.data.sourceType === 'verified')
  ) {
    return failure(
      'invalid_evidence',
      'Evidence source metadata is missing or inconsistent.'
    )
  }

  let approved

  try {
    approved = await client.requestUserInteraction({
      reason: 'Generate & stage community appeal',
    })
  } catch {
    return failure(
      'consent_error',
      'The consent request failed. No draft was staged.'
    )
  }

  if (signal?.aborted) {
    return failure('canceled', 'Execution was canceled.')
  }

  if (approved === false) {
    return failure('rejected', 'The user rejected the request.')
  }

  if (approved == null) {
    return failure('canceled', 'The consent request was canceled.')
  }

  if (approved !== true) {
    return failure(
      'consent_unverified',
      'The consent response was not an explicit approval.'
    )
  }

  const draft = stageAppealPayload({
    reelId: validation.data.reelId,
    verifiedData: validation.data.verifiedData,
    evidence: parsed.data,
  })

  return JSON.stringify({
    ok: true,
    tool: 'draftCommunityAppeal',
    status: 'staged',
    draft,
    disclaimer: 'Only a local draft was staged. Nothing was published.',
  })
}
