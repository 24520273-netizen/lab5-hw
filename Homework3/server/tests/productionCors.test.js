import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'
import request from 'supertest'

async function createApp(frontendOrigin) {
  vi.resetModules()
  vi.stubEnv('FRONTEND_ORIGIN', frontendOrigin)

  const { default: app } = await import('../app.js')
  return app
}

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

describe('Step 9 - Production CORS', () => {
  it('allows the configured production frontend', async () => {
    const origin = 'https://chat.example.com'
    const app = await createApp(origin)

    const response = await request(app)
      .get('/api/v2/rooms')
      .set('Origin', origin)

    expect(response.status).toBe(200)
    expect(
      response.headers['access-control-allow-origin']
    ).toBe(origin)
  })

  it('supports authenticated message preflight', async () => {
    const origin = 'https://chat.example.com'
    const app = await createApp(origin)

    const response = await request(app)
      .options('/api/v2/rooms/appeal-hub/messages')
      .set('Origin', origin)
      .set('Access-Control-Request-Method', 'POST')
      .set(
        'Access-Control-Request-Headers',
        'authorization,content-type'
      )

    expect(response.status).toBe(204)

    expect(
      response.headers['access-control-allow-origin']
    ).toBe(origin)

    expect(
      response.headers['access-control-allow-headers']
    ).toMatch(/authorization/i)
  })

  it('supports preflight for Firebase auth API', async () => {
    const origin = 'https://chat.example.com'
    const app = await createApp(origin)

    const response = await request(app)
      .options('/api/v2/auth/me')
      .set('Origin', origin)
      .set('Access-Control-Request-Method', 'GET')
      .set(
        'Access-Control-Request-Headers',
        'authorization'
      )

    expect(response.status).toBe(204)

    expect(
      response.headers['access-control-allow-origin']
    ).toBe(origin)
  })

  it('does not authorize unknown browser origins', async () => {
    const app = await createApp(
      'https://chat.example.com'
    )

    const response = await request(app)
      .get('/api/v2/rooms')
      .set('Origin', 'https://untrusted.example')

    expect(
      response.headers['access-control-allow-origin']
    ).toBeUndefined()
  })

  it('preserves localhost development access', async () => {
    const app = await createApp('')

    const response = await request(app)
      .get('/api/v2/rooms')
      .set('Origin', 'http://localhost:5173')

    expect(response.status).toBe(200)

    expect(
      response.headers['access-control-allow-origin']
    ).toBe('http://localhost:5173')
  })
})
