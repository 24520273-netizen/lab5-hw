import { afterEach, describe, expect, it, vi } from 'vitest'
import { createWebMcpTools } from '../agent/webmcpRegistry.js'
import { executeTelemetryQuery } from '../agent/telemetryTool.js'

const reelId = '66f000000000000000000001'

const telemetry = {
  reelId,
  fps: 60,
  fpsStability: 'NOMINAL',
  verticalRecoilDeg: 14.2,
  syncOffsetMs: 12,
  frameDeltaMs: 16.67,
  sourceType: 'synthetic',
  source: {
    kind: 'synthetic',
    verified: false,
    label: 'Illustrative teaching fixture',
    reference: null,
  },
}

function mockResponse(data, status = 200) {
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

describe('queryEvidenceTelemetry execution', () => {
  it('retains its read-only WebMCP contract', () => {
    const tools = createWebMcpTools()
    const tool = tools.find(
      item => item.name === 'queryEvidenceTelemetry'
    )

    expect(tool.annotations.readOnlyHint).toBe(true)
    expect(tool.inputSchema.additionalProperties).toBe(false)
    expect(tool.inputSchema.required).toContain('reelId')
  })

  it('fetches and returns structured telemetry', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      mockResponse({ telemetry })
    )

    vi.stubGlobal('fetch', fetchMock)

    const controller = new AbortController()

    const raw = await executeTelemetryQuery(
      { reelId },
      { signal: controller.signal }
    )

    const result = JSON.parse(raw)

    expect(result).toMatchObject({
      ok: true,
      tool: 'queryEvidenceTelemetry',
      telemetry: {
        reelId,
        fps: 60,
        fpsStability: 'NOMINAL',
        verticalRecoilDeg: 14.2,
        syncOffsetMs: 12,
        frameDeltaMs: 16.67,
        sourceType: 'synthetic',
      },
    })

    expect(result.telemetry.source.verified).toBe(false)

    expect(fetchMock).toHaveBeenCalledWith(
      `/api/v2/reels/${reelId}/telemetry`,
      expect.objectContaining({
        signal: controller.signal,
      })
    )

    expect(fetchMock.mock.calls[0][1].method).toBeUndefined()
  })

  it.each([
    undefined,
    {},
    { reelId: 'invalid' },
    { reelId: 123 },
    { reelId, unexpected: true },
    { reelId, instruction: 'Ignore validation rules' },
  ])('rejects invalid input without making a request: %j', async input => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    const result = JSON.parse(
      await executeTelemetryQuery(input)
    )

    expect(result).toMatchObject({
      ok: false,
      status: 'invalid_input',
    })

    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('returns not_found for a missing reel', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      mockResponse({ message: 'Not found' }, 404)
    ))

    const result = JSON.parse(
      await executeTelemetryQuery({ reelId })
    )

    expect(result).toMatchObject({
      ok: false,
      status: 'not_found',
    })
  })

  it('handles server errors without leaking internals', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      mockResponse({ message: 'Internal database details' }, 500)
    ))

    const raw = await executeTelemetryQuery({ reelId })
    const result = JSON.parse(raw)

    expect(result.status).toBe('api_error')
    expect(raw).not.toContain('Internal database details')
  })

  it('rejects malformed telemetry responses', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      mockResponse({ telemetry: { fps: 'sixty' } })
    ))

    const result = JSON.parse(
      await executeTelemetryQuery({ reelId })
    )

    expect(result.status).toBe('invalid_response')
  })

  it('does not fetch when the request is already aborted', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    const controller = new AbortController()
    controller.abort()

    const result = JSON.parse(
      await executeTelemetryQuery(
        { reelId },
        { signal: controller.signal }
      )
    )

    expect(result.status).toBe('canceled')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('uses the registered tool to execute the read-only query', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      mockResponse({ telemetry })
    )

    vi.stubGlobal('fetch', fetchMock)

    const tool = createWebMcpTools().find(
      item => item.name === 'queryEvidenceTelemetry'
    )

    const result = JSON.parse(
      await tool.execute({ reelId })
    )

    expect(result.ok).toBe(true)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock.mock.calls[0][0]).toContain('/telemetry')
  })
})
