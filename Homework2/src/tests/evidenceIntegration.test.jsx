import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import AppProvider from '../context/AppProvider.jsx'
import EvidenceLoader from '../components/EvidenceLoader.jsx'
import EvidencePreview from '../components/EvidencePreview.jsx'
import {
  fetchEvidenceReels,
  fetchTelemetry,
  queryBanLog,
} from '../services/evidenceApi.js'

const reel = {
  _id: '66f000000000000000000001',
  title: 'Synthetic Evidence - Himass - Final',
  player: 'Himass',
  tournamentStage: 'Final',
  source: { kind: 'synthetic', verified: false },
}

function mockResponse(data, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data,
  }
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('Frontend evidence integration', () => {
  it('fetches reels using AbortSignal', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      mockResponse({ reels: [reel] })
    )

    vi.stubGlobal('fetch', fetchMock)

    const controller = new AbortController()
    const result = await fetchEvidenceReels(controller.signal)

    expect(result).toEqual([reel])
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v2/reels?page=1&pageSize=20',
      expect.objectContaining({ signal: controller.signal })
    )
  })

  it('loads records into the human interface', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      mockResponse({ reels: [reel] })
    ))

    render(
      <AppProvider>
        <EvidenceLoader />
        <EvidencePreview />
      </AppProvider>
    )

    expect(await screen.findByText(reel.title)).toBeInTheDocument()
    expect(screen.getByText('1 records')).toBeInTheDocument()
  })

  it('aborts pending requests when unmounted', () => {
    const fetchMock = vi.fn(() => new Promise(() => {}))
    vi.stubGlobal('fetch', fetchMock)

    const { unmount } = render(
      <AppProvider>
        <EvidenceLoader />
      </AppProvider>
    )

    const signal = fetchMock.mock.calls[0][1].signal
    expect(signal.aborted).toBe(false)

    unmount()

    expect(signal.aborted).toBe(true)
  })

  it('fetches telemetry and timeline using separate endpoints', async () => {
    const fetchMock = vi.fn(url => {
      if (url.endsWith('/telemetry')) {
        return Promise.resolve(mockResponse({
          telemetry: { reelId: reel._id, fps: 60 },
        }))
      }

      return Promise.resolve(mockResponse({
        timeline: { reelId: reel._id, timeDifferenceMs: 2500 },
      }))
    })

    vi.stubGlobal('fetch', fetchMock)

    expect((await fetchTelemetry(reel._id)).fps).toBe(60)
    expect((await queryBanLog(reel._id)).timeDifferenceMs).toBe(2500)
  })

  it('rejects HTTP errors without inventing data', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      mockResponse({ message: 'Not found' }, 404)
    ))

    await expect(fetchTelemetry(reel._id))
      .rejects.toMatchObject({ status: 404 })
  })
})
