import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { appReducer, initialState } from '../context/appReducer.js'
import { selectEvidenceView } from '../context/selectors.js'
import { AppStateContext, AppDispatchContext } from '../context/AppContexts.js'
import AppProvider from '../context/AppProvider.jsx'
import { useAppState, useAppDispatch } from '../context/useAppContext.js'
import EvidencePreview from '../components/EvidencePreview.jsx'

afterEach(cleanup)

const reels = [
  { _id: 'r1', title: 'Himass Final A', player: 'Himass', tournamentStage: 'Final' },
  { _id: 'r2', title: 'TanVuu Group', player: 'TanVuu', tournamentStage: 'Group' },
  { _id: 'r3', title: 'Himass Semi-final', player: 'Himass', tournamentStage: 'Semi-final' },
  { _id: 'r4', title: 'Himass Final B', player: 'Himass', tournamentStage: 'Final' },
]

describe('Pure reducer', () => {
  it('updates evidence without mutating previous state', () => {
    const state = Object.freeze({
      ...initialState,
      reels: Object.freeze([]),
    })

    const next = appReducer(state, {
      type: 'SET_REELS',
      payload: reels,
    })

    expect(next).not.toBe(state)
    expect(next.reels).toHaveLength(4)
    expect(state.reels).toHaveLength(0)
  })

  it('resets pagination when filters change', () => {
    const state = { ...initialState, page: 3 }

    const next = appReducer(state, {
      type: 'SET_PLAYER_FILTER',
      payload: 'Himass',
    })

    expect(next.playerFilter).toBe('Himass')
    expect(next.page).toBe(1)
    expect(state.page).toBe(3)
  })

  it('ignores unknown actions and invalid pages', () => {
    expect(appReducer(initialState, { type: 'UNKNOWN' }))
      .toBe(initialState)

    expect(appReducer(initialState, {
      type: 'SET_PAGE',
      payload: -3,
    })).toBe(initialState)
  })
})

describe('Derived filtering and pagination', () => {
  it('filters records and paginates without changing source state', () => {
    const state = {
      ...initialState,
      reels,
      playerFilter: 'Himass',
      page: 2,
      pageSize: 2,
    }

    const result = selectEvidenceView(state)

    expect(result.total).toBe(3)
    expect(result.totalPages).toBe(2)
    expect(result.items.map(reel => reel._id)).toEqual(['r4'])
    expect(state.reels).toHaveLength(4)
  })

  it('clamps a page beyond the available records', () => {
    const result = selectEvidenceView({
      ...initialState,
      reels,
      page: 99,
      pageSize: 2,
    })

    expect(result.page).toBe(2)
    expect(result.items.map(reel => reel._id)).toEqual(['r3', 'r4'])
  })
})

describe('Split Context', () => {
  it('uses separate state and dispatch contexts', () => {
    expect(AppStateContext).not.toBe(AppDispatchContext)

    function Probe() {
      const state = useAppState()
      const dispatch = useAppDispatch()

      return (
        <>
          <output data-testid="page">{state.page}</output>
          <button
            onClick={() => dispatch({ type: 'SET_PAGE', payload: 2 })}
          >
            Change page
          </button>
        </>
      )
    }

    render(
      <AppProvider>
        <Probe />
      </AppProvider>
    )

    fireEvent.click(screen.getByRole('button', { name: 'Change page' }))
    expect(screen.getByTestId('page')).toHaveTextContent('2')
  })
})

describe('Evidence preview', () => {
  it('filters and navigates records from derived state', () => {
    render(
      <AppProvider preloadedState={{
        ...initialState,
        reels,
        pageSize: 2,
      }}>
        <EvidencePreview />
      </AppProvider>
    )

    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByText('Himass Final A')).toBeInTheDocument()

    fireEvent.change(
      screen.getByRole('combobox', { name: 'Player' }),
      { target: { value: 'Himass' } }
    )

    expect(screen.getByText('3 records')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Next page' }))

    expect(screen.getByText('Himass Final B')).toBeInTheDocument()
    expect(screen.queryByText('Himass Final A')).not.toBeInTheDocument()
  })
})
