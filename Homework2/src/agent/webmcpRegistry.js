import { executeTimelineComparison } from './timelineTool.js'
import { executeTelemetryQuery } from './telemetryTool.js'
const reelIdSchema = {
  type: 'string',
  pattern: '^[0-9a-fA-F]{24}$',
  description: '24-character hexadecimal evidence reel ID',
}

const readInputSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    reelId: reelIdSchema,
  },
  required: ['reelId'],
}

const appealInputSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    reelId: reelIdSchema,
    verifiedData: {
      type: 'object',
      additionalProperties: false,
      properties: {
        summary: {
          type: 'string',
          minLength: 1,
          maxLength: 1000,
        },
        sources: {
          type: 'array',
          maxItems: 10,
          items: { type: 'string', maxLength: 2048 },
        },
      },
      required: ['summary', 'sources'],
    },
  },
  required: ['reelId', 'verifiedData'],
}

function pendingExecution(tool, status = 'not_implemented') {
  return async (_input, { signal } = {}) => {
    if (signal?.aborted) {
      return JSON.stringify({
        ok: false,
        status: 'canceled',
      })
    }

    return JSON.stringify({
      ok: false,
      tool,
      status,
      message: 'Tool execution is not enabled in Step 5.',
    })
  }
}

export function createWebMcpTools() {
  return [
    {
      name: 'queryEvidenceTelemetry',
      description: 'Inspects FPS stability, vertical recoil and desync for an evidence reel.',
      inputSchema: readInputSchema,
      annotations: {
        readOnlyHint: true,
        untrustedContentHint: true,
      },
      execute: executeTelemetryQuery,
    },
    {
      name: 'compareBanTimeline',
      description: 'Compares synthetic or verified ban records with handcam timestamps.',
      inputSchema: readInputSchema,
      annotations: {
        readOnlyHint: true,
        untrustedContentHint: true,
      },
      execute: executeTimelineComparison,
    },
    {
      name: 'draftCommunityAppeal',
      description: 'Stages an appeal draft only after validated, explicit human consent.',
      inputSchema: appealInputSchema,
      annotations: {
        readOnlyHint: false,
        untrustedContentHint: true,
      },
      execute: pendingExecution(
        'draftCommunityAppeal',
        'consent_not_implemented'
      ),
    },
  ]
}

export function registerWebMcpTools(modelContext) {
  if (typeof modelContext?.registerTool !== 'function') {
    return {
      available: false,
      signal: null,
      ready: Promise.resolve(false),
      cleanup() {},
    }
  }

  const controller = new AbortController()

  const ready = Promise.resolve().then(async () => {
    if (controller.signal.aborted) return false

    try {
      const tools = createWebMcpTools()

      await Promise.all(
        tools.map(tool =>
          modelContext.registerTool(tool, {
            signal: controller.signal,
          })
        )
      )

      return !controller.signal.aborted
    } catch (error) {
      controller.abort()
      throw error
    }
  })

  return {
    available: true,
    signal: controller.signal,
    ready,
    cleanup() {
      controller.abort()
    },
  }
}
