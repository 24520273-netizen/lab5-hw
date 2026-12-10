// @vitest-environment node

import { describe, expect, it } from 'vitest'
import request from 'supertest'
import app from '../app.js'

const knownId = '66f000000000000000000001'
const missingId = '66f000000000000000000099'

describe('Evidence API contracts', () => {
  it('returns four clearly labeled synthetic evidence records', async () => {
    const response = await request(app).get('/api/v2/reels')

    expect(response.status).toBe(200)
    expect(response.body.reels).toHaveLength(4)
    expect(new Set(response.body.reels.map(r => r._id)).size).toBe(4)

    for (const reel of response.body.reels) {
      expect(reel.source.kind).toBe('synthetic')
      expect(reel.source.verified).toBe(false)
      expect(reel.player).toMatch(/^(Himass|TanVuu)$/)
    }
  })

  it('supports bounded pagination', async () => {
    const response = await request(app)
      .get('/api/v2/reels?page=2&pageSize=2')

    expect(response.status).toBe(200)
    expect(response.body.reels).toHaveLength(2)
    expect(response.body.pagination).toMatchObject({
      page: 2,
      pageSize: 2,
      total: 4,
      totalPages: 2,
    })
  })

  it('rejects invalid pagination', async () => {
    const response = await request(app)
      .get('/api/v2/reels?page=abc&pageSize=999')

    expect(response.status).toBe(400)
  })

  it('returns typed telemetry including FPS classification', async () => {
    const response = await request(app)
      .get(`/api/v2/reels/${knownId}/telemetry`)

    expect(response.status).toBe(200)
    expect(response.body.telemetry).toMatchObject({
      reelId: knownId,
      fps: 60,
      fpsStability: 'NOMINAL',
      sourceType: 'synthetic',
    })

    expect(response.body.telemetry.verticalRecoilDeg)
      .toEqual(expect.any(Number))
    expect(response.body.telemetry.syncOffsetMs)
      .toEqual(expect.any(Number))
    expect(response.body.telemetry.frameDeltaMs)
      .toEqual(expect.any(Number))
  })

  it('compares synthetic timeline timestamps', async () => {
    const response = await request(app)
      .get(`/api/v2/reels/${knownId}/timeline`)

    expect(response.status).toBe(200)

    expect(response.body.timeline).toMatchObject({
      reelId: knownId,
      timeDifferenceMs: 2500,
      sourceType: 'synthetic',
    })

    expect(response.body.timeline.banEvents).toHaveLength(1)
    expect(response.body.timeline.handcamEvents).toHaveLength(1)
  })

  it('returns 400 for malformed reel IDs', async () => {
    const response = await request(app)
      .get('/api/v2/reels/not-an-object-id/telemetry')

    expect(response.status).toBe(400)
  })

  it('returns 404 for missing reels', async () => {
    const response = await request(app)
      .get(`/api/v2/reels/${missingId}/timeline`)

    expect(response.status).toBe(404)
  })

  it('does not mutate records when queried repeatedly', async () => {
    const first = await request(app).get('/api/v2/reels')
    const second = await request(app).get('/api/v2/reels')

    expect(second.body).toEqual(first.body)
  })
})
