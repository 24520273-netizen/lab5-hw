import { EventEmitter } from 'node:events'
import { describe, expect, it, vi } from 'vitest'
import {
  publishNewMessage,
  startMessageChangeStream,
} from '../realtime/messageBroadcaster.js'

function makeMessage(roomId = 'appeal-hub') {
  return {
    _id: 'message-001',
    roomId,
    senderUid: 'verified-user-001',
    senderName: 'Test User',
    role: 'member',
    text: 'Hello realtime',
    createdAt: new Date('2026-12-10T00:00:00.000Z'),
  }
}

function makePusher() {
  return {
    trigger: vi.fn().mockResolvedValue({}),
  }
}

function makeWatcher() {
  const stream = new EventEmitter()
  stream.close = vi.fn().mockResolvedValue()

  const MessageModel = {
    watch: vi.fn().mockReturnValue(stream),
  }

  const pusher = makePusher()
  const onError = vi.fn()

  return { stream, MessageModel, pusher, onError }
}

describe('Step 7 - Pusher Broadcasting', () => {
  it('broadcasts to the appeal-hub channel', async () => {
    const pusher = makePusher()

    await publishNewMessage(pusher, makeMessage())

    expect(pusher.trigger).toHaveBeenCalledWith(
      'room-appeal-hub',
      'new-message',
      {
        _id: 'message-001',
        roomId: 'appeal-hub',
        senderUid: 'verified-user-001',
        senderName: 'Test User',
        role: 'member',
        text: 'Hello realtime',
        createdAt: '2026-12-10T00:00:00.000Z',
      }
    )
  })

  it('broadcasts to the second room only', async () => {
    const pusher = makePusher()

    await publishNewMessage(
      pusher,
      makeMessage('hen-ho-nhung-khong-yeu')
    )

    expect(pusher.trigger).toHaveBeenCalledOnce()

    expect(pusher.trigger).toHaveBeenCalledWith(
      'room-hen-ho-nhung-khong-yeu',
      'new-message',
      expect.objectContaining({
        roomId: 'hen-ho-nhung-khong-yeu',
      })
    )
  })

  it('does not broadcast unsupported rooms', async () => {
    const pusher = makePusher()

    await publishNewMessage(
      pusher,
      makeMessage('unknown-room')
    )

    expect(pusher.trigger).not.toHaveBeenCalled()
  })

  it('does not broadcast incomplete messages', async () => {
    const pusher = makePusher()

    await publishNewMessage(pusher, {
      roomId: 'appeal-hub',
      text: 'Missing identity and message ID',
    })

    expect(pusher.trigger).not.toHaveBeenCalled()
  })
})

describe('Step 7 - MongoDB Change Streams', () => {
  it('watches only insert operations', () => {
    const { stream, MessageModel, pusher, onError } =
      makeWatcher()

    const result = startMessageChangeStream({
      MessageModel,
      pusher,
      onError,
    })

    expect(result).toBe(stream)

    expect(MessageModel.watch).toHaveBeenCalledOnce()

    expect(MessageModel.watch).toHaveBeenCalledWith([
      {
        $match: {
          operationType: 'insert',
        },
      },
    ])
  })

  it('publishes a new MongoDB message', async () => {
    const { stream, MessageModel, pusher, onError } =
      makeWatcher()

    startMessageChangeStream({
      MessageModel,
      pusher,
      onError,
    })

    stream.emit('change', {
      operationType: 'insert',
      fullDocument: makeMessage(),
    })

    await vi.waitFor(() => {
      expect(pusher.trigger).toHaveBeenCalledOnce()
    })

    expect(pusher.trigger).toHaveBeenCalledWith(
      'room-appeal-hub',
      'new-message',
      expect.objectContaining({
        _id: 'message-001',
      })
    )
  })

  it('ignores update and delete operations', async () => {
    const { stream, MessageModel, pusher, onError } =
      makeWatcher()

    startMessageChangeStream({
      MessageModel,
      pusher,
      onError,
    })

    stream.emit('change', {
      operationType: 'update',
      fullDocument: makeMessage(),
    })

    stream.emit('change', {
      operationType: 'delete',
    })

    await Promise.resolve()

    expect(pusher.trigger).not.toHaveBeenCalled()
  })

  it('reports change stream errors', () => {
    const { stream, MessageModel, pusher, onError } =
      makeWatcher()

    startMessageChangeStream({
      MessageModel,
      pusher,
      onError,
    })

    const error = new Error('Change stream disconnected')

    stream.emit('error', error)

    expect(onError).toHaveBeenCalledWith(error)
  })
})
