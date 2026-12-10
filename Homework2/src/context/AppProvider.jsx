import { useReducer } from 'react'
import { AppStateContext, AppDispatchContext } from './AppContexts.js'
import { appReducer, initialState } from './appReducer.js'

export default function AppProvider({
  children,
  preloadedState = initialState,
}) {
  const [state, dispatch] = useReducer(appReducer, preloadedState)

  return (
    <AppStateContext.Provider value={state}>
      <AppDispatchContext.Provider value={dispatch}>
        {children}
      </AppDispatchContext.Provider>
    </AppStateContext.Provider>
  )
}
