// @vitest-environment jsdom

import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { AppProvider } from '../context/AppProvider.jsx'
import { useAppState, useAppDispatch } from '../context/useAppContext.js'

afterEach(cleanup)

describe('AppProvider', () => {
  it('provides initial state', () => {
    function StateViewer() {
      const state = useAppState()
      return <p>Player: {state.playerFilter}</p>
    }

    render(
      <AppProvider>
        <StateViewer />
      </AppProvider>
    )

    expect(screen.getByText('Player: all')).toBeInTheDocument()
  })

  it('updates state through dispatch', () => {
    function TestComponent() {
      const state = useAppState()
      const dispatch = useAppDispatch()

      return (
        <>
          <p>Player: {state.playerFilter}</p>
          <button onClick={() => dispatch({
            type: 'SET_PLAYER_FILTER',
            payload: 'Himass',
          })}>
            Update player
          </button>
        </>
      )
    }

    render(
      <AppProvider>
        <TestComponent />
      </AppProvider>
    )

    fireEvent.click(screen.getByRole('button', {
      name: 'Update player',
    }))

    expect(screen.getByText('Player: Himass')).toBeInTheDocument()
  })

  it('does not re-render dispatch-only consumers on state updates', () => {
    let dispatchRenders = 0

    function DispatchOnly() {
      const dispatch = useAppDispatch()
      dispatchRenders += 1

      return (
        <button onClick={() => dispatch({
          type: 'SET_PLAYER_FILTER',
          payload: 'TanVuu',
        })}>
          Change player
        </button>
      )
    }

    function StateViewer() {
      const state = useAppState()
      return <p>Player: {state.playerFilter}</p>
    }

    render(
      <AppProvider>
        <DispatchOnly />
        <StateViewer />
      </AppProvider>
    )

    const initialRenders = dispatchRenders

    fireEvent.click(screen.getByRole('button', {
      name: 'Change player',
    }))

    expect(screen.getByText('Player: TanVuu')).toBeInTheDocument()
    expect(dispatchRenders).toBe(initialRenders)
  })
})

