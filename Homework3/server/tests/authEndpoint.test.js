import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'
import request from 'supertest'
import app from '../app.js'

const mocks = vi.hoisted(() => ({
  getAuth: vi.fn(),
  verifyIdToken: vi.fn(),
}))

vi.mock('firebase-admin/auth', () => ({
  getAuth: mocks.getAuth,
}))

beforeEach(() => {
  vi.clearAllMocks()
  mocks.getAuth.mockReturnValue({
    verifyIdToken: mocks.verifyIdToken,
  })
})

describe('Step 5 - Protected authentication endpoint', () => {
  it('returns 401 without a token', async () => {
    const response = await request(app)
      .get('/api/v2/auth/me')

    expect(response.status).toBe(401)
    expect(mocks.verifyIdToken).not.toHaveBeenCalled()
  })

  it('returns 401 with an invalid token', async () => {
    mocks.verifyIdToken.mockRejectedValue(
      new Error('Invalid token')
    )

    const response = await request(app)
      .get('/api/v2/auth/me')
      .set('Authorization', 'Bearer invalid-token')

    expect(response.status).toBe(401)
  })

  it('returns verified identity without exposing the token', async () => {
    mocks.verifyIdToken.mockResolvedValue({
      uid: 'verified-user',
      name: 'Test User',
    })

    const response = await request(app)
      .get('/api/v2/auth/me')
      .set('Authorization', 'Bearer valid-token')

    expect(response.status).toBe(200)
    expect(response.body).toEqual({
      uid: 'verified-user',
      name: 'Test User',
    })

    expect(response.text).not.toContain('valid-token')
  })
})
