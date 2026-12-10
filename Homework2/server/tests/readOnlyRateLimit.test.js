// @vitest-environment node

import express from 'express'
import request from 'supertest'
import { describe, expect, it } from 'vitest'
import app from '../app.js'
import { createReadOnlyLimiter } from '../middleware/readOnlyLimiter.js'

const reelId = '66f000000000000000000001'

describe('Read-only rate limiting', () => {
  it('enforces one shared 100-request budget across both endpoints', async () => {
    for (let i = 0; i < 100; i += 1) {
      const endpoint = i % 2 === 0 ? 'telemetry' : 'timeline'

      const result = await request(app).get(
        `/api/v2/reels/${reelId}/${endpoint}`
      )

      expect(result.status).toBe(200)
    }

    const blocked = await request(app)
      .get(`/api/v2/reels/${reelId}/timeline`)
      .set('X-Forwarded-For', '203.0.113.99')

    expect(blocked.status).toBe(429)
    expect(blocked.body.code).toBe('RATE_LIMITED')
    expect(Number(blocked.headers['retry-after']))
      .toBeGreaterThan(0)

    const list = await request(app).get('/api/v2/reels')
    expect(list.status).toBe(200)
  })

  it('resets a fixed window after 60 seconds', async () => {
    let currentTime = 100000

    const limiter = createReadOnlyLimiter({
      limit: 2,
      windowMs: 60000,
      now: () => currentTime,
    })

    const isolated = express()
    isolated.get('/read', limiter, (req, res) => {
      res.json({ ok: true, path: req.path })
    })

    expect((await request(isolated).get('/read')).status).toBe(200)
    expect((await request(isolated).get('/read')).status).toBe(200)
    expect((await request(isolated).get('/read')).status).toBe(429)

    currentTime += 60000

    expect((await request(isolated).get('/read')).status).toBe(200)
  })
})
