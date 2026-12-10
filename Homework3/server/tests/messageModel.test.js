import { describe, expect, it } from 'vitest'
import Message from '../models/Message.js'

function createMessage(overrides = {}) {
  return new Message({
    roomId: 'appeal-hub',
    senderUid: 'user-001',
    senderName: 'Test User',
    role: 'member',
    text: 'Hello community',
    ...overrides,
  })
}

describe('Step 6 - MongoDB Message Model', () => {
  it('accepts both supported rooms', async () => {
    for (const roomId of [
      'appeal-hub',
      'hen-ho-nhung-khong-yeu',
    ]) {
      const message = createMessage({ roomId })

      await expect(message.validate()).resolves.toBeUndefined()
    }
  })

  it('rejects unsupported room IDs', async () => {
    const message = createMessage({
      roomId: 'unknown-room',
    })

    await expect(message.validate()).rejects.toMatchObject({
      name: 'ValidationError',
    })
  })

  it('rejects empty and whitespace-only messages', async () => {
    for (const text of ['', '   ']) {
      const message = createMessage({ text })

      await expect(message.validate()).rejects.toMatchObject({
        name: 'ValidationError',
      })
    }
  })

  it('enforces the 2000-character limit', async () => {
    const valid = createMessage({
      text: 'a'.repeat(2000),
    })

    const invalid = createMessage({
      text: 'a'.repeat(2001),
    })

    await expect(valid.validate()).resolves.toBeUndefined()

    await expect(invalid.validate()).rejects.toMatchObject({
      name: 'ValidationError',
    })
  })

  it('requires sender identity', async () => {
    const message = createMessage({
      senderUid: '',
      senderName: '',
    })

    await expect(message.validate()).rejects.toMatchObject({
      name: 'ValidationError',
    })
  })

  it('enables Mongoose timestamps', () => {
    expect(Message.schema.options.timestamps).toBe(true)

    expect(Message.schema.path('createdAt')).toBeDefined()
    expect(Message.schema.path('updatedAt')).toBeDefined()
  })

  it('defines an index for room message history', () => {
    const indexes = Message.schema.indexes()

    const hasRoomHistoryIndex = indexes.some(([fields]) =>
      fields.roomId === 1 &&
      fields.createdAt === -1 &&
      fields._id === -1
    )

    expect(hasRoomHistoryIndex).toBe(true)
  })
})
