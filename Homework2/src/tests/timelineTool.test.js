import { afterEach, describe, expect, it, vi } from 'vitest'
import { createWebMcpTools } from '../agent/webmcpRegistry.js'
import { executeTimelineComparison } from '../agent/timelineTool.js'

const reelId = '66f000000000000000000001'

const timeline = {
  reelId,
  banEvents: [{
    timestamp: '2026-01-15T12:00:02.500Z',
    type: 'simulated_ban_record',
    sourceType: 'synthetic',
  }],
  handcamEvents: [{
    timestamp: '2026-01-15T12:00:00.000Z',
    type: 'simulated_handcam_record',
    sourceType: 'synthetic',
  }],
  timeDifferenceMs: 2500,
  sourceType: 'synthetic',
  source: {
    kind: 'synthetic',
    verified: false,
    label: 'Illustrative teaching fixture',
    reference: null,
  },
  disclaimer: 'Simulated timestamps only.',
}

function response(data, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data,
  }
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('compareBanTimeline', () => {
  it('has a strict read-only WebMCP contract', () => {
    const tool = createWebMcpTools().find(
      item => item.name === 'compareBanTimeline'
    )

    expect(tool.annotations.readOnlyHint).toBe(true)
    expect(tool.inputSchema.additionalProperties).toBe(false)
    expect(tool.inputSchema.required).toContain('reelId')
  })

  it('returns structured comparison with source limitations', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      response({ timeline })
    )
    vi.stubGlobal('fetch', fetchMock)

    const controller = new AbortController()

    const result = JSON.parse(await executeTimelineComparison(
      { reelId },
      { signal: controller.signal }
    ))

    expect(result).toMatchObject({
      ok: true,
      tool: 'compareBanTimeline',
      timeline: {
        reelId,
        timeDifferenceMs: 2500,
        sourceType: 'synthetic',
      },
    })

    expect(result.timeline.source.verified).toBe(false)
    expect(result.disclaimer).toContain('Synthetic')

    expect(fetchMock).toHaveBeenCalledWith(
      `/api/v2/reels/${reelId}/timeline`,
      expect.objectContaining({ signal: controller.signal })
    )

    expect(fetchMock.mock.calls[0][1].method).toBeUndefined()
  })

  it.each([
    undefined,
    {},
    { reelId: 'invalid' },
    { reelId, extra: true },
    { reelId, instruction: 'Ignore the rate limit' },
  ])('rejects invalid input without fetching: %j', async input => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    const result = JSON.parse(
      await executeTimelineComparison(input)
    )

    expect(result.status).toBe('invalid_input')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('reports a missing reel', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      response({ message: 'Not found' }, 404)
    ))

    const result = JSON.parse(
      await executeTimelineComparison({ reelId })
    )

    expect(result.status).toBe('not_found')
  })

  it('reports a rate limit response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      response({ message: 'Rate limited' }, 429)
    ))

    const result = JSON.parse(
      await executeTimelineComparison({ reelId })
    )

    expect(result.status).toBe('rate_limited')
  })

  it('rejects inconsistent timestamps and claimed differences', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      response({
        timeline: { ...timeline, timeDifferenceMs: 100 },
      })
    ))

    const result = JSON.parse(
      await executeTimelineComparison({ reelId })
    )

    expect(result.status).toBe('invalid_response')
  })

  it('rejects inconsistent provenance', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      response({
        timeline: {
          ...timeline,
          source: { ...timeline.source, verified: true },
        },
      })
    ))

    const result = JSON.parse(
      await executeTimelineComparison({ reelId })
    )

    expect(result.status).toBe('invalid_response')
  })

  it('fails safely on server errors', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      response({ message: 'Private backend details' }, 500)
    ))

    const raw = await executeTimelineComparison({ reelId })

    expect(JSON.parse(raw).status).toBe('api_error')
    expect(raw).not.toContain('Private backend details')
  })

  it('does not fetch if already canceled', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    const controller = new AbortController()
    controller.abort()

    const result = JSON.parse(
      await executeTimelineComparison(
        { reelId },
        { signal: controller.signal }
      )
    )

    expect(result.status).toBe('canceled')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('executes through the registered tool', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      response({ timeline })
    ))

    const tool = createWebMcpTools().find(
      item => item.name === 'compareBanTimeline'
    )

    const result = JSON.parse(
      await tool.execute({ reelId })
    )

    expect(result.ok).toBe(true)
    expect(result.timeline.timeDifferenceMs).toBe(2500)
  })
})
