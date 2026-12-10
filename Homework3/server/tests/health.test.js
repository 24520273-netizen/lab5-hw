import { describe, expect, it } from 'vitest'
import request from 'supertest'
import app from '../app.js'

describe('Homework 3 API', () => {
  it('returns a healthy API response', async () => {
    const response = await request(app).get('/api/health')

    expect(response.status).toBe(200)
    expect(response.body).toEqual({
      status: 'ok',
      app: 'homework3',
    })
  })
})
