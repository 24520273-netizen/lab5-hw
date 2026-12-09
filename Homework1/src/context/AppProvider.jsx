import { createContext, useContext, useReducer } from 'react'
import { appReducer, initialState } from './appReducer.js'

export const AppStateContext = createContext(null)
export const AppDispatchContext = createContext(null)

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState)

  return (
    <AppDispatchContext.Provider value={dispatch}>
      <AppStateContext.Provider value={state}>
        {children}
      </AppStateContext.Provider>
    </AppDispatchContext.Provider>
  )
}

export function useAppState() {
  const state = useContext(AppStateContext)

  if (state === null) {
    throw new Error('useAppState must be used within AppProvider')
  }

  return state
}

export function useAppDispatch() {
  const dispatch = useContext(AppDispatchContext)

  if (dispatch === null) {
    throw new Error('useAppDispatch must be used within AppProvider')
  }

  return dispatch
}
