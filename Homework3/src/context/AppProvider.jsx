import { useReducer } from 'react'
import { appReducer, initialState } from './appReducer.js'
import {
  AppStateContext,
  AppDispatchContext,
} from './AppContexts.js'

export default function AppProvider({ children }) {
  const [state, dispatch] = useReducer(
    appReducer,
    initialState
  )

  return (
    <AppDispatchContext.Provider value={dispatch}>
      <AppStateContext.Provider value={state}>
        {children}
      </AppStateContext.Provider>
    </AppDispatchContext.Provider>
  )
}
