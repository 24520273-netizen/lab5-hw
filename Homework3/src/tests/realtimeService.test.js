import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  constructor: vi.fn(),
  channel: {
    bind: vi.fn(),
    unbind: vi.fn(),
  },
  client: {
    subscribe: vi.fn(),
    unsubscribe: vi.fn(),
  },
}))

vi.mock('pusher-js', () => ({
  default: class {
    constructor(key, options) {
      mocks.constructor(key, options)
      return mocks.client
    }
  },
}))

import {
  getPusherClient,
  subscribeToRoom,
} from '../services/realtimeService.js'

beforeEach(() => {
  vi.clearAllMocks()
  mocks.client.subscribe.mockReturnValue(mocks.channel)
})

describe('Step 7 - React realtime service', () => {
  it('reuses one Pusher client', () => {
    const first = getPusherClient()
    const second = getPusherClient()

    expect(first).toBe(second)
    expect(mocks.constructor).toHaveBeenCalledOnce()
  })

  it('subscribes to the selected room', () => {
    subscribeToRoom({
      client: mocks.client,
      roomId: 'appeal-hub',
      onMessage: vi.fn(),
    })

    expect(mocks.client.subscribe)
      .toHaveBeenCalledWith('room-appeal-hub')

    expect(mocks.channel.bind)
      .toHaveBeenCalledWith(
        'new-message',
        expect.any(Function)
      )
  })

  it('ignores messages from another room', () => {
    const onMessage = vi.fn()

    subscribeToRoom({
      client: mocks.client,
      roomId: 'appeal-hub',
      onMessage,
    })

    const handler = mocks.channel.bind.mock.calls[0][1]

    handler({ _id: '1', roomId: 'appeal-hub' })
    handler({
      _id: '2',
      roomId: 'hen-ho-nhung-khong-yeu',
    })

    expect(onMessage).toHaveBeenCalledOnce()
    expect(onMessage).toHaveBeenCalledWith({
      _id: '1',
      roomId: 'appeal-hub',
    })
  })

  it('ignores messages without an ID', () => {
    const onMessage = vi.fn()

    subscribeToRoom({
      client: mocks.client,
      roomId: 'appeal-hub',
      onMessage,
    })

    const handler = mocks.channel.bind.mock.calls[0][1]

    handler({ roomId: 'appeal-hub' })

    expect(onMessage).not.toHaveBeenCalled()
  })

  it('rejects unsupported room IDs', () => {
    expect(() =>
      subscribeToRoom({
        client: mocks.client,
        roomId: 'unknown-room',
        onMessage: vi.fn(),
      })
    ).toThrow()

    expect(mocks.client.subscribe).not.toHaveBeenCalled()
  })

  it('cleans up subscription when leaving a room', () => {
    const cleanup = subscribeToRoom({
      client: mocks.client,
      roomId: 'appeal-hub',
      onMessage: vi.fn(),
    })

    const handler = mocks.channel.bind.mock.calls[0][1]

    cleanup()

    expect(mocks.channel.unbind)
      .toHaveBeenCalledWith('new-message', handler)

    expect(mocks.client.unsubscribe)
      .toHaveBeenCalledWith('room-appeal-hub')
  })
})
