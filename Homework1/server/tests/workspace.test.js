import { describe, expect, it } from 'vitest'
import request from 'supertest'
import app from '../app.js'

describe('Backend workspace', () => {
  it('returns 404 for an unknown route', async () => {
    const response = await request(app).get('/unknown')

    expect(response.status).toBe(404)
  })
})
