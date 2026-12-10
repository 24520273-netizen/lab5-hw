import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import process from 'node:process'
import { afterEach, describe, expect, it, vi } from 'vitest'
import ChatCopilot from '../components/ChatCopilot.jsx'
import AppealDraftPreview from '../components/AppealDraftPreview.jsx'
import { resetStagedAppeals } from '../services/appealStage.js'

const reelId = '66f000000000000000000001'

afterEach(() => {
  cleanup()
  act(() => resetStagedAppeals())
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('Accessibility verification', () => {
  it('exposes named regions, controls, a live log and a query status', () => {
    render(
      <>
        <ChatCopilot />
        <AppealDraftPreview />
      </>
    )

    expect(screen.getByRole('region', {
      name: 'Evidence Chat Copilot',
    })).toBeInTheDocument()

    expect(screen.getByRole('region', {
      name: 'Appeal Draft Preview',
    })).toBeInTheDocument()

    expect(screen.getByRole('textbox', {
      name: 'Ask evidence copilot',
    })).toBeInTheDocument()

    expect(screen.getByRole('button', {
      name: 'Send question',
    })).toBeDisabled()

    expect(screen.getByRole('log', {
      name: 'Evidence conversation',
    })).toHaveAttribute('aria-live', 'polite')

    expect(screen.getByRole('status', {
      name: 'Query status',
    })).toHaveTextContent('Ready for read-only requests.')
  })

  it('supports form submission and announces the result', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        telemetry: {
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
            label: 'Illustrative fixture',
            reference: null,
          },
        },
      }),
    }))

    render(<ChatCopilot />)

    const input = screen.getByRole('textbox', {
      name: 'Ask evidence copilot',
    })

    input.focus()
    expect(input).toHaveFocus()

    fireEvent.change(input, {
      target: { value: `telemetry ${reelId}` },
    })

    expect(screen.getByRole('button', {
      name: 'Send question',
    })).toBeEnabled()

    fireEvent.submit(input.closest('form'))

    expect(
      await screen.findByText(/FPS: 60 FPS/)
    ).toBeInTheDocument()

    expect(screen.getByRole('status', {
      name: 'Query status',
    })).toHaveTextContent('Ready for read-only requests.')
  })

  it('announces an in-progress request', async () => {
    const fetchMock = vi.fn(() => new Promise(() => {}))
    vi.stubGlobal('fetch', fetchMock)

    render(<ChatCopilot />)

    const input = screen.getByRole('textbox', {
      name: 'Ask evidence copilot',
    })

    fireEvent.change(input, {
      target: { value: `telemetry ${reelId}` },
    })

    fireEvent.submit(input.closest('form'))

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledOnce()
    })

    expect(screen.getByRole('status', {
      name: 'Query status',
    })).toHaveTextContent('Retrieving evidence...')

    expect(screen.getByRole('button', {
      name: 'Querying...',
    })).toBeDisabled()
  })

  it('aborts an in-flight request when the chat unmounts', async () => {
    const fetchMock = vi.fn(() => new Promise(() => {}))
    vi.stubGlobal('fetch', fetchMock)

    const view = render(<ChatCopilot />)

    const input = screen.getByRole('textbox', {
      name: 'Ask evidence copilot',
    })

    fireEvent.change(input, {
      target: { value: `telemetry ${reelId}` },
    })

    fireEvent.submit(input.closest('form'))

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledOnce()
    })

    const signal = fetchMock.mock.calls[0][1].signal

    expect(signal.aborted).toBe(false)

    view.unmount()

    expect(signal.aborted).toBe(true)
  })

  it('provides an explicit visible keyboard-focus style', () => {
    const css = readFileSync(
      resolve(process.cwd(), 'src/components/dualInterface.css'),
      'utf8'
    )

    expect(css).toContain(':focus-visible')
    expect(css).toMatch(/outline:\s*3px\s+solid/)
  })
})
