import { StrictMode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, waitFor } from '@testing-library/react'
import App from '../App.jsx'
import {
  listStagedAppeals,
  resetStagedAppeals,
} from '../services/appealStage.js'

const reelId = '66f000000000000000000001'

const source = {
  kind: 'synthetic',
  verified: false,
  label: 'Illustrative teaching fixture',
  reference: null,
}

const telemetry = {
  reelId,
  fps: 60,
  fpsStability: 'NOMINAL',
  verticalRecoilDeg: 14.2,
  syncOffsetMs: 12,
  frameDeltaMs: 16.67,
  sourceType: 'synthetic',
  source,
}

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
  source,
  disclaimer: 'Simulated timestamps only.',
}

function response(data, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data,
  }
}

function installFakeApi({ timelineStatus = 200 } = {}) {
  const fetchMock = vi.fn(async url => {
    const path = String(url)

    if (path.endsWith('/telemetry')) {
      return response({ telemetry })
    }

    if (path.endsWith('/timeline')) {
      return response(
        { timeline },
        timelineStatus
      )
    }

    return response({
      reels: [],
      pagination: {
        page: 1,
        pageSize: 20,
        total: 0,
        totalPages: 1,
      },
    })
  })

  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function installFakeWebMcp() {
  const active = new Map()

  const registerTool = vi.fn((tool, options) => {
    if (active.has(tool.name)) {
      return Promise.reject(new Error('Duplicate tool registration'))
    }

    active.set(tool.name, tool)

    options.signal.addEventListener(
      'abort',
      () => active.delete(tool.name),
      { once: true }
    )

    return Promise.resolve()
  })

  document.modelContext = { registerTool }

  return { active, registerTool }
}

afterEach(() => {
  cleanup()
  resetStagedAppeals()
  delete document.modelContext
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('Native WebMCP application integration', () => {
  it('registers three tools, executes reads and cleans up in StrictMode', async () => {
    const fetchMock = installFakeApi()
    const registry = installFakeWebMcp()

    const view = render(
      <StrictMode>
        <App />
      </StrictMode>
    )

    await waitFor(() => {
      expect(registry.active.size).toBe(3)
    })

    expect([...registry.active.keys()].sort()).toEqual([
      'compareBanTimeline',
      'draftCommunityAppeal',
      'queryEvidenceTelemetry',
    ])

    const telemetryTool = registry.active.get(
      'queryEvidenceTelemetry'
    )

    const timelineTool = registry.active.get(
      'compareBanTimeline'
    )

    const appealTool = registry.active.get(
      'draftCommunityAppeal'
    )

    const telemetryResult = JSON.parse(
      await telemetryTool.execute({ reelId })
    )

    const timelineResult = JSON.parse(
      await timelineTool.execute({ reelId })
    )

    const appealResult = JSON.parse(
      await appealTool.execute({
        reelId,
        verifiedData: {
          summary: 'Request a review of this synthetic demonstration.',
          sources: [],
        },
      })
    )

    expect(telemetryResult.ok).toBe(true)
    expect(telemetryResult.telemetry.fps).toBe(60)

    expect(timelineResult.ok).toBe(true)
    expect(timelineResult.timeline.timeDifferenceMs).toBe(2500)

    expect(telemetryResult.telemetry.source.verified).toBe(false)
    expect(timelineResult.timeline.source.verified).toBe(false)

    expect(appealResult).toMatchObject({
      ok: false,
      status: 'consent_unavailable',
    })

    expect(listStagedAppeals()).toHaveLength(0)

    expect(fetchMock.mock.calls.every(([, options]) => {
      return !options?.method || options.method === 'GET'
    })).toBe(true)

    view.unmount()

    expect(registry.active.size).toBe(0)
  })

  it('propagates backend rate limiting through the registered tool', async () => {
    installFakeApi({ timelineStatus: 429 })
    const registry = installFakeWebMcp()

    render(<App />)

    await waitFor(() => {
      expect(registry.active.size).toBe(3)
    })

    const timelineTool = registry.active.get(
      'compareBanTimeline'
    )

    const result = JSON.parse(
      await timelineTool.execute({ reelId })
    )

    expect(result).toMatchObject({
      ok: false,
      status: 'rate_limited',
    })

    expect(listStagedAppeals()).toHaveLength(0)
  })
})
