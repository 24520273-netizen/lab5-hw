import { StrictMode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { createWebMcpTools, registerWebMcpTools } from '../agent/webmcpRegistry.js'
import useWebMcpTools from '../hooks/useWebMcpTools.js'

const requiredNames = [
  'queryEvidenceTelemetry',
  'compareBanTimeline',
  'draftCommunityAppeal',
]

function mockModelContext() {
  const active = new Map()

  const registerTool = vi.fn((tool, options) => {
    if (active.has(tool.name)) {
      return Promise.reject(new Error('Duplicate tool'))
    }

    active.set(tool.name, tool)

    options.signal.addEventListener('abort', () => {
      active.delete(tool.name)
    }, { once: true })

    return Promise.resolve()
  })

  return { registerTool, active }
}

function StatusProbe() {
  const status = useWebMcpTools()
  return <output data-testid="webmcp-status">{status}</output>
}

afterEach(() => {
  cleanup()
  delete document.modelContext
  vi.restoreAllMocks()
})

describe('WebMCP tool contracts', () => {
  it('defines exactly three correctly annotated tools', () => {
    const tools = createWebMcpTools()

    expect(tools.map(tool => tool.name)).toEqual(requiredNames)

    expect(tools.map(tool => tool.annotations.readOnlyHint))
      .toEqual([true, true, false])

    for (const tool of tools) {
      expect(tool.inputSchema.type).toBe('object')
      expect(tool.inputSchema.additionalProperties).toBe(false)
      expect(tool.inputSchema.required).toContain('reelId')
      expect(typeof tool.execute).toBe('function')
    }
  })

  it('blocks appeal mutation when consent is unavailable', async () => {
    const appeal = createWebMcpTools()[2]

    const response = await appeal.execute({
      reelId: '66f000000000000000000001',
      verifiedData: { summary: 'Synthetic test', sources: [] },
    })

    expect(JSON.parse(response)).toMatchObject({
      ok: false,
      status: 'consent_unavailable',
    })
  })

  it('registers three tools and aborts on cleanup', async () => {
    const context = mockModelContext()

    const registry = registerWebMcpTools(context)

    expect(await registry.ready).toBe(true)
    expect(context.registerTool).toHaveBeenCalledTimes(3)
    expect(context.active.size).toBe(3)

    for (const call of context.registerTool.mock.calls) {
      expect(call[1].signal).toBe(registry.signal)
    }

    registry.cleanup()

    expect(registry.signal.aborted).toBe(true)
    expect(context.active.size).toBe(0)
  })

  it('does not register tools without browser support', async () => {
    const registry = registerWebMcpTools(null)

    expect(registry.available).toBe(false)
    expect(await registry.ready).toBe(false)

    registry.cleanup()
  })

  it('cleans up when registration fails', async () => {
    const context = {
      registerTool: vi.fn().mockRejectedValue(
        new Error('Registration denied')
      ),
    }

    const registry = registerWebMcpTools(context)

    await expect(registry.ready).rejects.toThrow(
      'Registration denied'
    )

    expect(registry.signal.aborted).toBe(true)
  })

  it('keeps exactly three active tools in React StrictMode', async () => {
    const context = mockModelContext()

    Object.defineProperty(document, 'modelContext', {
      configurable: true,
      value: context,
    })

    const result = render(
      <StrictMode>
        <StatusProbe />
      </StrictMode>
    )

    await waitFor(() => {
      expect(screen.getByTestId('webmcp-status'))
        .toHaveTextContent('registered')
    })

    expect(context.active.size).toBe(3)
    expect([...context.active.keys()]).toEqual(requiredNames)

    result.rerender(
      <StrictMode>
        <StatusProbe />
      </StrictMode>
    )

    expect(context.active.size).toBe(3)

    result.unmount()

    expect(context.active.size).toBe(0)
  })

  it('keeps the human interface available without WebMCP', () => {
    render(<StatusProbe />)

    expect(screen.getByTestId('webmcp-status'))
      .toHaveTextContent('unavailable')
  })
})
