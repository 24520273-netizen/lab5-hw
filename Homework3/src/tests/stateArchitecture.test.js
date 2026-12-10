import { describe, expect, it } from 'vitest'
import {
  appReducer,
  initialState,
} from '../context/appReducer.js'

describe('Step 3 - Pure reducer architecture', () => {
  it('initializes exactly two chat rooms', () => {
    expect(initialState.activeRoom).toBe('appeal-hub')

    expect(
      Object.keys(initialState.messagesByRoom).sort()
    ).toEqual([
      'appeal-hub',
      'hen-ho-nhung-khong-yeu',
    ])

    expect(initialState.messagesByRoom['appeal-hub']).toEqual([])
    expect(
      initialState.messagesByRoom['hen-ho-nhung-khong-yeu']
    ).toEqual([])
  })

  it('switches rooms without mutating previous state', () => {
    const next = appReducer(initialState, {
      type: 'SET_ACTIVE_ROOM',
      roomId: 'hen-ho-nhung-khong-yeu',
    })

    expect(next).not.toBe(initialState)
    expect(next.activeRoom).toBe('hen-ho-nhung-khong-yeu')
    expect(initialState.activeRoom).toBe('appeal-hub')
    expect(next.messagesByRoom).toBe(initialState.messagesByRoom)
  })

  it('rejects unsupported rooms', () => {
    const next = appReducer(initialState, {
      type: 'SET_ACTIVE_ROOM',
      roomId: 'invalid-room',
    })

    expect(next).toBe(initialState)
  })

  it('appends messages only to their own room', () => {
    const message = {
      _id: 'message-001',
      roomId: 'appeal-hub',
      senderName: 'Test User',
      text: 'Hello room A',
    }

    const next = appReducer(initialState, {
      type: 'APPEND_MESSAGE',
      roomId: 'appeal-hub',
      message,
    })

    expect(next.messagesByRoom['appeal-hub']).toEqual([message])

    expect(
      next.messagesByRoom['hen-ho-nhung-khong-yeu']
    ).toEqual([])

    expect(initialState.messagesByRoom['appeal-hub']).toEqual([])
  })

  it('prevents duplicate messages by stable _id', () => {
    const message = {
      _id: 'message-001',
      roomId: 'appeal-hub',
      text: 'Hello',
    }

    const once = appReducer(initialState, {
      type: 'APPEND_MESSAGE',
      roomId: 'appeal-hub',
      message,
    })

    const twice = appReducer(once, {
      type: 'APPEND_MESSAGE',
      roomId: 'appeal-hub',
      message,
    })

    expect(twice.messagesByRoom['appeal-hub']).toHaveLength(1)
  })
})
