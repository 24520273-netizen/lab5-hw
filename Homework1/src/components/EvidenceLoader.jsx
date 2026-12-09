import { useEffect } from 'react'
import { useAppDispatch } from '../context/useAppContext.js'
import { fetchReels } from '../services/reelsApi.js'

export default function EvidenceLoader() {
  const dispatch = useAppDispatch()

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    dispatch({ type: 'SET_LOADING', payload: true })
    dispatch({ type: 'SET_ERROR', payload: null })

    async function load() {
      try {
        const reels = await fetchReels(controller.signal)

        if (active && !controller.signal.aborted) {
          dispatch({ type: 'SET_REELS', payload: reels })
        }
      } catch (error) {
        if (active && !controller.signal.aborted) {
          dispatch({
            type: 'SET_ERROR',
            payload: error.message,
          })
        }
      } finally {
        if (active && !controller.signal.aborted) {
          dispatch({ type: 'SET_LOADING', payload: false })
        }
      }
    }

    load()

    return () => {
      active = false
      controller.abort()
    }
  }, [dispatch])

  return null
}
