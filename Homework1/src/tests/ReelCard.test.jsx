// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import ReelCard from '../components/ReelCard.jsx'

const reel = {
  _id: 'reel-1',
  title: 'Test POV Reel',
  player: 'Himass',
  tournamentStage: 'Final',
  videoUrl: '/videos/test.mp4',
}

let observers
let playMock
let pauseMock

beforeEach(() => {
  observers = []

  class MockIntersectionObserver {
    constructor(callback, options) {
      this.callback = callback
      this.options = options
      this.observe = vi.fn()
      this.disconnect = vi.fn()
      observers.push(this)
    }

    trigger(target, ratio) {
      this.callback([{
        target,
        isIntersecting: ratio > 0,
        intersectionRatio: ratio,
      }])
    }
  }

  vi.stubGlobal('IntersectionObserver', MockIntersectionObserver)

  playMock = vi.spyOn(HTMLMediaElement.prototype, 'play')
    .mockResolvedValue(undefined)

  pauseMock = vi.spyOn(HTMLMediaElement.prototype, 'pause')
    .mockImplementation(() => {})
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('ReelCard', () => {
  it('uses a 0.75 visibility threshold', () => {
    const { container } = render(<ReelCard reel={reel} />)
    const video = container.querySelector('video')

    expect(observers[0].options.threshold).toBe(0.75)
    expect(observers[0].observe).toHaveBeenCalledWith(video)

    act(() => observers[0].trigger(video, 0.74))
    expect(playMock).not.toHaveBeenCalled()
  })

  it('plays when visible and pauses when hidden', async () => {
    const { container } = render(<ReelCard reel={reel} />)
    const video = container.querySelector('video')

    act(() => observers[0].trigger(video, 0.75))

    await waitFor(() => {
      expect(playMock).toHaveBeenCalled()
      expect(screen.getByRole('button', {
        name: 'Pause video: Test POV Reel',
      })).toHaveAttribute('aria-pressed', 'true')
    })

    act(() => observers[0].trigger(video, 0.2))

    expect(pauseMock).toHaveBeenCalled()
    expect(screen.getByRole('button', {
      name: 'Play video: Test POV Reel',
    })).toHaveAttribute('aria-pressed', 'false')
  })

  it('handles autoplay rejection', async () => {
    playMock.mockRejectedValueOnce(new Error('NotAllowedError'))

    const { container } = render(<ReelCard reel={reel} />)

    act(() => observers[0].trigger(
      container.querySelector('video'), 0.9
    ))

    expect(await screen.findByText(
      'Autoplay blocked. Use Play to start.'
    )).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', {
      name: 'Play video: Test POV Reel',
    }))

    await waitFor(() => {
      expect(playMock).toHaveBeenCalledTimes(2)
    })
  })

  it('ignores a pending play after rapid scrolling', async () => {
    let resolvePlay

    playMock.mockImplementationOnce(
      () => new Promise((resolve) => {
        resolvePlay = resolve
      })
    )

    const { container } = render(<ReelCard reel={reel} />)
    const video = container.querySelector('video')

    act(() => observers[0].trigger(video, 0.9))
    act(() => observers[0].trigger(video, 0.1))

    await act(async () => {
      resolvePlay()
    })

    expect(pauseMock).toHaveBeenCalled()
    expect(screen.getByRole('button', {
      name: 'Play video: Test POV Reel',
    })).toHaveAttribute('aria-pressed', 'false')
  })

  it('supports manual pause', async () => {
    const { container } = render(<ReelCard reel={reel} />)

    act(() => observers[0].trigger(
      container.querySelector('video'), 0.9
    ))

    const button = await screen.findByRole('button', {
      name: 'Pause video: Test POV Reel',
    })

    fireEvent.click(button)

    expect(pauseMock).toHaveBeenCalled()
    expect(button).toHaveAttribute('aria-pressed', 'false')
  })

  it('disconnects observer on unmount', () => {
    const { unmount } = render(<ReelCard reel={reel} />)
    const observer = observers[0]

    unmount()

    expect(observer.disconnect).toHaveBeenCalled()
    expect(pauseMock).toHaveBeenCalled()
  })

  it('shows a placeholder without a video source', () => {
    render(<ReelCard reel={{ ...reel, videoUrl: '' }} />)

    expect(screen.getByText('Video source pending')).toBeInTheDocument()
    expect(observers).toHaveLength(0)
  })
})
