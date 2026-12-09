import { describe, expect, it } from 'vitest'
import { appReducer, initialState } from '../context/appReducer.js'

describe('appReducer', () => {
  it('has the correct initial state', () => {
    expect(initialState).toEqual({
      reels: [],
      playerFilter: 'all',
      stageFilter: 'all',
      loading: false,
      error: null,
    })
  })

  it('updates filters without mutating state', () => {
    const state = { ...initialState }
    Object.freeze(state)

    const next = appReducer(state, {
      type: 'SET_PLAYER_FILTER',
      payload: 'Himass',
    })

    expect(next.playerFilter).toBe('Himass')
    expect(state.playerFilter).toBe('all')
    expect(next).not.toBe(state)
  })

  it('updates tournament stage', () => {
    const next = appReducer(initialState, {
      type: 'SET_STAGE_FILTER',
      payload: 'Final',
    })

    expect(next.stageFilter).toBe('Final')
  })

  it('updates reels without mutating the original state', () => {
    const reels = [{ _id: 'reel-1', endorsements: 0 }]
    const next = appReducer(initialState, {
      type: 'SET_REELS',
      payload: reels,
    })

    expect(next.reels).toEqual(reels)
    expect(initialState.reels).toEqual([])
  })

  it('returns the same state for unknown actions', () => {
    const next = appReducer(initialState, {
      type: 'UNKNOWN_ACTION',
    })

    expect(next).toBe(initialState)
  })
})
