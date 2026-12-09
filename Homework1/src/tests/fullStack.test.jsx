// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { AppProvider } from '../context/AppProvider.jsx'
import { appReducer, initialState } from '../context/appReducer.js'
import EvidenceBrowser from '../components/EvidenceBrowser.jsx'
import EvidenceLoader from '../components/EvidenceLoader.jsx'

const reel = {
  _id: 'demo-1',
  title: 'Himass - Final',
  player: 'Himass',
  tournamentStage: 'Final',
  videoUrl: '',
  endorsements: 2,
  sourceType: 'synthetic',
}

function mockResponse(data, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data,
  }
}

function renderPage() {
  return render(
    <AppProvider>
      <EvidenceLoader />
      <EvidenceBrowser />
    </AppProvider>
  )
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('Full-stack integration', () => {
  it('loads reels from the API and supports filtering', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      mockResponse({
        reels: [
          reel,
          { ...reel, _id: 'demo-2', title: 'TanVuu - Group',
            player: 'TanVuu', tournamentStage: 'Group' },
        ],
      })
    )

    vi.stubGlobal('fetch', fetchMock)
    renderPage()

    expect(await screen.findByText('Himass - Final'))
      .toBeInTheDocument()

    expect(screen.getAllByRole('article')).toHaveLength(2)

    fireEvent.change(screen.getByRole('combobox', {
      name: 'Player',
    }), { target: { value: 'Himass' } })

    expect(screen.getAllByRole('article')).toHaveLength(1)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('shows loading while the request is pending', () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))

    renderPage()

    expect(screen.getByText('Loading evidence...'))
      .toBeInTheDocument()
  })

  it('shows an empty state for an empty API response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      mockResponse({ reels: [] })
    ))

    renderPage()

    expect(await screen.findByText('No reels available yet.'))
      .toBeInTheDocument()
  })

  it('shows an error state when the API fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      mockResponse({ message: 'Server failure' }, 500)
    ))

    renderPage()

    expect(await screen.findByText('Unable to load evidence.'))
      .toBeInTheDocument()
  })

  it('aborts an unfinished request on unmount', () => {
    const fetchMock = vi.fn(() => new Promise(() => {}))
    vi.stubGlobal('fetch', fetchMock)

    const { unmount } = renderPage()
    const options = fetchMock.mock.calls[0][1]

    expect(options.signal.aborted).toBe(false)

    unmount()

    expect(options.signal.aborted).toBe(true)
  })

  it('updates the counter from the server response', async () => {
    const fetchMock = vi.fn((url) => {
      if (url.endsWith('/endorse')) {
        return Promise.resolve(mockResponse({
          reel: { ...reel, endorsements: 3 },
        }))
      }

      return Promise.resolve(mockResponse({ reels: [reel] }))
    })

    vi.stubGlobal('fetch', fetchMock)
    renderPage()

    fireEvent.click(await screen.findByRole('button', {
      name: 'Endorse reel: Himass - Final',
    }))

    expect(await screen.findByText('3 endorsements'))
      .toBeInTheDocument()

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v2/reels/demo-1/endorse',
      expect.objectContaining({ method: 'PATCH' })
    )
  })

  it('does not increment the counter on HTTP 409', async () => {
    const fetchMock = vi.fn((url) => {
      if (url.endsWith('/endorse')) {
        return Promise.resolve(
          mockResponse({ message: 'Already endorsed' }, 409)
        )
      }

      return Promise.resolve(mockResponse({ reels: [reel] }))
    })

    vi.stubGlobal('fetch', fetchMock)
    renderPage()

    fireEvent.click(await screen.findByRole('button', {
      name: 'Endorse reel: Himass - Final',
    }))

    expect(await screen.findByText('Already endorsed this reel.'))
      .toBeInTheDocument()

    expect(screen.getByText('2 endorsements'))
      .toBeInTheDocument()
  })

  it('updates a reel without mutating reducer state', () => {
    const state = {
      ...initialState,
      reels: [reel, { ...reel, _id: 'demo-2' }],
    }

    const next = appReducer(state, {
      type: 'UPDATE_REEL',
      payload: { ...reel, endorsements: 5 },
    })

    expect(next.reels[0].endorsements).toBe(5)
    expect(state.reels[0].endorsements).toBe(2)
    expect(next.reels[1]).toBe(state.reels[1])
  })
})
