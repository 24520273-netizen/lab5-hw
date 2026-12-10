import { useEffect } from 'react'
import { useAppDispatch } from '../context/useAppContext.js'
import { fetchEvidenceReels } from '../services/evidenceApi.js'

export default function EvidenceLoader() {
  const dispatch = useAppDispatch()

  useEffect(() => {
    const controller = new AbortController()

    dispatch({ type: 'SET_LOADING', payload: true })
    dispatch({ type: 'SET_ERROR', payload: null })

    async function load() {
      try {
        const reels = await fetchEvidenceReels(controller.signal)

        if (!controller.signal.aborted) {
          dispatch({ type: 'SET_REELS', payload: reels })
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          dispatch({
            type: 'SET_ERROR',
            payload: error.message,
          })
        }
      } finally {
        if (!controller.signal.aborted) {
          dispatch({ type: 'SET_LOADING', payload: false })
        }
      }
    }

    load()

    return () => controller.abort()
  }, [dispatch])

  return null
}
