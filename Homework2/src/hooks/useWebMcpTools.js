import { useEffect, useState } from 'react'
import { detectWebMcpSupport } from '../agent/webmcpCompatibility.js'
import { registerWebMcpTools } from '../agent/webmcpRegistry.js'

export default function useWebMcpTools() {
  const [status, setStatus] = useState(() =>
    detectWebMcpSupport().available ? 'registering' : 'unavailable'
  )

  useEffect(() => {
    const modelContext = document.modelContext

    if (typeof modelContext?.registerTool !== 'function') {
      return undefined
    }

    let mounted = true
    const registry = registerWebMcpTools(modelContext)

    registry.ready
      .then(registered => {
        if (mounted) {
          setStatus(registered ? 'registered' : 'unavailable')
        }
      })
      .catch(() => {
        if (mounted) {
          setStatus('error')
        }
      })

    return () => {
      mounted = false
      registry.cleanup()
    }
  }, [])

  return status
}
