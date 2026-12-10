import { useCallback, useReducer } from 'react'
import { appReducer, initialState } from './appReducer.js'
import {
  AppStateContext,
  AppDispatchContext,
} from './AppContexts.js'
import { useRoomRealtime } from '../hooks/useRoomRealtime.js'

export default function AppProvider({ children }) {
  const [state, dispatch] = useReducer(
    appReducer,
    initialState
  )

  const handleRealtimeMessage = useCallback((message) => {
    dispatch({
      type: 'APPEND_MESSAGE',
      roomId: message.roomId,
      message,
    })
  }, [])

  useRoomRealtime({
    roomId: state.activeRoom,
    enabled: Boolean(state.authUser),
    onMessage: handleRealtimeMessage,
  })

  return (
    <AppDispatchContext.Provider value={dispatch}>
      <AppStateContext.Provider value={state}>
        {children}
      </AppStateContext.Provider>
    </AppDispatchContext.Provider>
  )
}
