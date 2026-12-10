export function detectWebMcpSupport(
  currentDocument = globalThis.document,
  currentNavigator = globalThis.navigator
) {
  if (typeof currentDocument?.modelContext?.registerTool === 'function') {
    return {
      available: true,
      api: 'document',
    }
  }

  if (typeof currentNavigator?.modelContext?.registerTool === 'function') {
    return {
      available: false,
      api: 'navigator-legacy',
    }
  }

  return {
    available: false,
    api: null,
  }
}
