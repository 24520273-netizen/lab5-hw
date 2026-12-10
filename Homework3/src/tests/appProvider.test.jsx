import '@testing-library/jest-dom/vitest'
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import AppProvider from '../context/AppProvider.jsx'
import {
  AppStateContext,
  AppDispatchContext,
  useAppState,
  useAppDispatch,
} from '../context/AppContexts.js'

function ContextProbe({ dispatchReferences }) {
  const state = useAppState()
  const dispatch = useAppDispatch()

  if (dispatchReferences) {
    dispatchReferences.push(dispatch)
  }

  return (
    <section>
      <output data-testid="active-room">
        {state.activeRoom}
      </output>

      <button
        type="button"
        onClick={() =>
          dispatch({
            type: 'SET_ACTIVE_ROOM',
            roomId: 'hen-ho-nhung-khong-yeu',
          })
        }
      >
        Switch room
      </button>
    </section>
  )
}

afterEach(cleanup)

describe('Step 3 - Split Context Provider', () => {
  it('provides initial state and separate contexts', () => {
    expect(AppStateContext).not.toBe(AppDispatchContext)

    render(
      <AppProvider>
        <ContextProbe />
      </AppProvider>
    )

    expect(screen.getByTestId('active-room')).toHaveTextContent(
      'appeal-hub'
    )
  })

  it('updates state after dispatching an action', () => {
    render(
      <AppProvider>
        <ContextProbe />
      </AppProvider>
    )

    fireEvent.click(
      screen.getByRole('button', { name: 'Switch room' })
    )

    expect(screen.getByTestId('active-room')).toHaveTextContent(
      'hen-ho-nhung-khong-yeu'
    )
  })

  it('preserves dispatch identity across state updates', () => {
    const references = []

    render(
      <AppProvider>
        <ContextProbe dispatchReferences={references} />
      </AppProvider>
    )

    fireEvent.click(
      screen.getByRole('button', { name: 'Switch room' })
    )

    expect(references.length).toBeGreaterThanOrEqual(2)
    expect(references.at(-1)).toBe(references[0])
  })
})
