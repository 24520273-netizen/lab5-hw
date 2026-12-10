import { useEffect, useRef } from 'react'
import {
  getPusherClient,
  subscribeToRoom,
} from '../services/realtimeService.js'

export function useRoomRealtime({
  roomId,
  enabled,
  onMessage,
}) {
  const onMessageRef = useRef(onMessage)

  useEffect(() => {
    onMessageRef.current = onMessage
  }, [onMessage])

  useEffect(() => {
    if (!enabled) {
      return undefined
    }

    const client = getPusherClient()

    const cleanup = subscribeToRoom({
      client,
      roomId,
      onMessage: (message) => {
        onMessageRef.current(message)
      },
    })

    return cleanup
  }, [roomId, enabled])
}
