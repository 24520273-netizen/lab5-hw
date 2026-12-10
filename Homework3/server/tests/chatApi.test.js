import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import request from 'supertest'

const mocks = vi.hoisted(() => ({
  getAuth: vi.fn(),
  verifyIdToken: vi.fn(),
  create: vi.fn(),
  find: vi.fn(),
}))

vi.mock('firebase-admin/auth', () => ({
  getAuth: mocks.getAuth,
}))

vi.mock('../models/Message.js', () => ({
  default: {
    create: mocks.create,
    find: mocks.find,
  },
}))

import app from '../app.js'

const validRoom = 'appeal-hub'
const invalidRoom = 'unknown-room'

beforeEach(() => {
  vi.clearAllMocks()

  mocks.getAuth.mockReturnValue({
    verifyIdToken: mocks.verifyIdToken,
  })

  mocks.verifyIdToken.mockResolvedValue({
    uid: 'verified-user-001',
    name: 'Verified User',
  })

  mocks.create.mockImplementation(async (data) => ({
    _id: 'message-001',
    ...data,
    createdAt: '2026-12-10T00:00:00.000Z',
  }))

  mocks.find.mockReturnValue({
    sort: vi.fn().mockReturnValue({
      limit: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue([]),
      }),
    }),
  })
})

describe('Step 6 - REST Chat API', () => {
  it('returns exactly two supported rooms', async () => {
    const response = await request(app)
      .get('/api/v2/rooms')

    expect(response.status).toBe(200)

    expect(
      response.body.rooms.map((room) => room.id).sort()
    ).toEqual([
      'appeal-hub',
      'hen-ho-nhung-khong-yeu',
    ])
  })

  it('returns message history scoped to the selected room', async () => {
    const response = await request(app)
      .get(`/api/v2/rooms/${validRoom}/messages`)

    expect(response.status).toBe(200)
    expect(response.body.messages).toEqual([])

    expect(mocks.find).toHaveBeenCalledWith({
      roomId: validRoom,
    })
  })

  it('rejects unknown rooms when requesting history', async () => {
    const response = await request(app)
      .get(`/api/v2/rooms/${invalidRoom}/messages`)

    expect(response.status).toBe(404)
    expect(mocks.find).not.toHaveBeenCalled()
  })

  it('rejects message posts without Firebase authentication', async () => {
    const response = await request(app)
      .post(`/api/v2/rooms/${validRoom}/messages`)
      .send({ text: 'Hello' })

    expect(response.status).toBe(401)
    expect(mocks.create).not.toHaveBeenCalled()
  })

  it('rejects invalid Firebase tokens before database writes', async () => {
    mocks.verifyIdToken.mockRejectedValue(
      new Error('Invalid token')
    )

    const response = await request(app)
      .post(`/api/v2/rooms/${validRoom}/messages`)
      .set('Authorization', 'Bearer invalid-token')
      .send({ text: 'Hello' })

    expect(response.status).toBe(401)
    expect(mocks.create).not.toHaveBeenCalled()
  })

  it('saves messages with verified sender identity', async () => {
    const response = await request(app)
      .post(`/api/v2/rooms/${validRoom}/messages`)
      .set('Authorization', 'Bearer valid-token')
      .send({ text: 'Hello community' })

    expect(response.status).toBe(201)

    expect(mocks.create).toHaveBeenCalledWith(
      expect.objectContaining({
        roomId: validRoom,
        senderUid: 'verified-user-001',
        senderName: 'Verified User',
        role: 'member',
        text: 'Hello community',
      })
    )

    expect(response.body.message._id).toBe('message-001')
  })

  it('does not trust spoofed sender identity or role', async () => {
    const response = await request(app)
      .post(`/api/v2/rooms/${validRoom}/messages`)
      .set('Authorization', 'Bearer valid-token')
      .send({
        text: 'Hello',
        senderUid: 'fake-admin',
        senderName: 'Fake Admin',
        role: 'moderator',
      })

    expect(response.status).toBe(201)

    const saved = mocks.create.mock.calls[0][0]

    expect(saved.senderUid).toBe('verified-user-001')
    expect(saved.senderName).toBe('Verified User')
    expect(saved.role).toBe('member')
  })

  it('rejects empty message content', async () => {
    const response = await request(app)
      .post(`/api/v2/rooms/${validRoom}/messages`)
      .set('Authorization', 'Bearer valid-token')
      .send({ text: '   ' })

    expect(response.status).toBe(400)
    expect(mocks.create).not.toHaveBeenCalled()
  })

  it('rejects posts to unsupported rooms', async () => {
    const response = await request(app)
      .post(`/api/v2/rooms/${invalidRoom}/messages`)
      .set('Authorization', 'Bearer valid-token')
      .send({ text: 'Hello' })

    expect(response.status).toBe(404)
    expect(mocks.create).not.toHaveBeenCalled()
  })
})
