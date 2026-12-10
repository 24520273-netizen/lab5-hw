import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, renderHook } from '@testing-library/react'
import { useRoomRealtime } from '../hooks/useRoomRealtime.js'

const mocks = vi.hoisted(() => ({
  client: {},
  getPusherClient: vi.fn(),
  subscribeToRoom: vi.fn(),
  unsubscribe: vi.fn(),
}))

vi.mock('../services/realtimeService.js', () => ({
  getPusherClient: mocks.getPusherClient,
  subscribeToRoom: mocks.subscribeToRoom,
}))

beforeEach(() => {
  vi.clearAllMocks()
  mocks.getPusherClient.mockReturnValue(mocks.client)
  mocks.subscribeToRoom.mockReturnValue(mocks.unsubscribe)
})

afterEach(cleanup)

describe('Step 7 - React room realtime hook', () => {
  it('does not connect when disabled', () => {
    renderHook(() => useRoomRealtime({
      roomId: 'appeal-hub',
      enabled: false,
      onMessage: vi.fn(),
    }))

    expect(mocks.getPusherClient).not.toHaveBeenCalled()
    expect(mocks.subscribeToRoom).not.toHaveBeenCalled()
  })

  it('subscribes to the selected room', () => {
    renderHook(() => useRoomRealtime({
      roomId: 'appeal-hub',
      enabled: true,
      onMessage: vi.fn(),
    }))

    expect(mocks.subscribeToRoom).toHaveBeenCalledWith({
      client: mocks.client,
      roomId: 'appeal-hub',
      onMessage: expect.any(Function),
    })
  })

  it('unsubscribes before switching rooms', () => {
    const onMessage = vi.fn()

    const { rerender } = renderHook(
      ({ roomId }) => useRoomRealtime({
        roomId,
        enabled: true,
        onMessage,
      }),
      { initialProps: { roomId: 'appeal-hub' } }
    )

    rerender({ roomId: 'hen-ho-nhung-khong-yeu' })

    expect(mocks.unsubscribe).toHaveBeenCalledOnce()
    expect(mocks.subscribeToRoom).toHaveBeenCalledTimes(2)
  })

  it('cleans up when unmounted', () => {
    const { unmount } = renderHook(() => useRoomRealtime({
      roomId: 'appeal-hub',
      enabled: true,
      onMessage: vi.fn(),
    }))

    unmount()

    expect(mocks.unsubscribe).toHaveBeenCalledOnce()
  })

  it('uses the latest message handler without resubscribing', () => {
    const firstHandler = vi.fn()
    const latestHandler = vi.fn()

    const { rerender } = renderHook(
      ({ onMessage }) => useRoomRealtime({
        roomId: 'appeal-hub',
        enabled: true,
        onMessage,
      }),
      { initialProps: { onMessage: firstHandler } }
    )

    rerender({ onMessage: latestHandler })

    const handler =
      mocks.subscribeToRoom.mock.calls[0][0].onMessage

    handler({ _id: 'message-001' })

    expect(firstHandler).not.toHaveBeenCalled()
    expect(latestHandler).toHaveBeenCalledOnce()
    expect(mocks.subscribeToRoom).toHaveBeenCalledOnce()
  })

  it('does not reconnect after receiving 20 messages', () => {
    const onMessage = vi.fn()

    renderHook(() => useRoomRealtime({
      roomId: 'appeal-hub',
      enabled: true,
      onMessage,
    }))

    const handler =
      mocks.subscribeToRoom.mock.calls[0][0].onMessage

    for (let index = 0; index < 20; index += 1) {
      handler({ _id: `message-${index}` })
    }

    expect(onMessage).toHaveBeenCalledTimes(20)
    expect(mocks.getPusherClient).toHaveBeenCalledOnce()
    expect(mocks.subscribeToRoom).toHaveBeenCalledOnce()
  })
})
