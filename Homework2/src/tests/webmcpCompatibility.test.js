import { describe, expect, it } from 'vitest'
import { detectWebMcpSupport } from '../agent/webmcpCompatibility.js'

describe('WebMCP compatibility detection', () => {
  it('detects document.modelContext', () => {
    const doc = {
      modelContext: { registerTool() {} },
    }

    expect(detectWebMcpSupport(doc, {})).toEqual({
      available: true,
      api: 'document',
    })
  })

  it('identifies the legacy navigator API', () => {
    const nav = {
      modelContext: { registerTool() {} },
    }

    expect(detectWebMcpSupport({}, nav)).toEqual({
      available: false,
      api: 'navigator-legacy',
    })
  })

  it('handles unsupported browsers', () => {
    expect(detectWebMcpSupport({}, {})).toEqual({
      available: false,
      api: null,
    })
  })
})
