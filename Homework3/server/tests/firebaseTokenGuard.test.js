import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import express from 'express'
import request from 'supertest'

const mocks = vi.hoisted(() => ({
  getAuth: vi.fn(),
  verifyIdToken: vi.fn(),
}))

vi.mock('firebase-admin/auth', () => ({
  getAuth: mocks.getAuth,
}))

import verifyFirebaseToken from '../middleware/verifyFirebaseToken.js'

function createTestApp() {
  const app = express()

  app.use(express.json())

  const writeMessage = vi.fn((req, res) => {
    res.status(201).json({
      senderUid: req.user.uid,
      senderName: req.user.name ?? null,
      text: req.body.text,
    })
  })

  app.post(
    '/api/v2/rooms/appeal-hub/messages',
    verifyFirebaseToken,
    writeMessage
  )

  return { app, writeMessage }
}

beforeEach(() => {
  vi.clearAllMocks()

  mocks.getAuth.mockReturnValue({
    verifyIdToken: mocks.verifyIdToken,
  })
})

describe('Step 5 - Firebase Token Guard', () => {
  it('rejects requests without Authorization header', async () => {
    const { app, writeMessage } = createTestApp()

    const response = await request(app)
      .post('/api/v2/rooms/appeal-hub/messages')
      .send({ text: 'Hello' })

    expect(response.status).toBe(401)
    expect(writeMessage).not.toHaveBeenCalled()
    expect(mocks.verifyIdToken).not.toHaveBeenCalled()
  })

  it('rejects non-Bearer authorization', async () => {
    const { app, writeMessage } = createTestApp()

    const response = await request(app)
      .post('/api/v2/rooms/appeal-hub/messages')
      .set('Authorization', 'Basic invalid')
      .send({ text: 'Hello' })

    expect(response.status).toBe(401)
    expect(writeMessage).not.toHaveBeenCalled()
  })

  it('rejects an empty Bearer token', async () => {
    const { app, writeMessage } = createTestApp()

    const response = await request(app)
      .post('/api/v2/rooms/appeal-hub/messages')
      .set('Authorization', 'Bearer')
      .send({ text: 'Hello' })

    expect(response.status).toBe(401)
    expect(writeMessage).not.toHaveBeenCalled()
  })

  it('rejects invalid Firebase tokens', async () => {
    const { app, writeMessage } = createTestApp()

    mocks.verifyIdToken.mockRejectedValue(
      new Error('Invalid Firebase token')
    )

    const response = await request(app)
      .post('/api/v2/rooms/appeal-hub/messages')
      .set('Authorization', 'Bearer invalid-token')
      .send({ text: 'Hello' })

    expect(response.status).toBe(401)

    expect(mocks.verifyIdToken).toHaveBeenCalledWith(
      'invalid-token'
    )

    expect(writeMessage).not.toHaveBeenCalled()
  })

  it('allows verified Firebase users', async () => {
    const { app, writeMessage } = createTestApp()

    mocks.verifyIdToken.mockResolvedValue({
      uid: 'verified-user-001',
      name: 'Verified User',
      email: 'verified@example.com',
    })

    const response = await request(app)
      .post('/api/v2/rooms/appeal-hub/messages')
      .set('Authorization', 'Bearer valid-token')
      .send({ text: 'Hello from Firebase' })

    expect(response.status).toBe(201)

    expect(response.body.senderUid).toBe(
      'verified-user-001'
    )

    expect(writeMessage).toHaveBeenCalledOnce()
  })

  it('does not trust client-supplied sender identity', async () => {
    const { app } = createTestApp()

    mocks.verifyIdToken.mockResolvedValue({
      uid: 'actual-user',
      name: 'Actual User',
    })

    const response = await request(app)
      .post('/api/v2/rooms/appeal-hub/messages')
      .set('Authorization', 'Bearer valid-token')
      .send({
        text: 'Hello',
        senderUid: 'spoofed-admin',
        senderName: 'Fake Admin',
        role: 'admin',
      })

    expect(response.status).toBe(201)
    expect(response.body.senderUid).toBe('actual-user')
    expect(response.body.senderName).toBe('Actual User')
    expect(response.body.senderUid).not.toBe('spoofed-admin')
  })
})
