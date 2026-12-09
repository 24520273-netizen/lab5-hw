import 'dotenv/config'
import mongoose from 'mongoose'
import request from 'supertest'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import app from '../app.js'
import EvidenceReel from '../models/EvidenceReel.js'

beforeAll(async () => {
  const uri = process.env.MONGODB_TEST_URI ||
    'mongodb://127.0.0.1:27017/lab5_hw1_test'

  if (!/\/lab5_hw1_test(?:\?|$)/.test(uri)) {
    throw new Error('Refusing to test against a non-test database')
  }

  await mongoose.connect(uri)
  await EvidenceReel.init()
})

afterEach(() => {
  vi.restoreAllMocks()
})

afterAll(async () => {
  await mongoose.disconnect()
})

describe('GET /api/v2/reels', () => {
  it('returns reels from MongoDB in descending date order', async () => {
    const created = await EvidenceReel.create([
      {
        title: 'API fixture older',
        videoUrl: '/fixtures/older.mp4',
        verticalRecoilDeg: 14.2,
        player: 'Himass',
        tournamentStage: 'Final',
        sourceType: 'synthetic',
        createdAt: new Date('2026-01-01'),
      },
      {
        title: 'API fixture newer',
        videoUrl: '/fixtures/newer.mp4',
        verticalRecoilDeg: 13.8,
        player: 'TanVuu',
        tournamentStage: 'Group',
        sourceType: 'synthetic',
        createdAt: new Date('2026-01-02'),
      },
    ])

    try {
      const response = await request(app).get('/api/v2/reels')

      expect(response.status).toBe(200)
      expect(Array.isArray(response.body.reels)).toBe(true)

      const reels = response.body.reels
      const olderIndex = reels.findIndex(
        reel => reel._id === created[0].id
      )
      const newerIndex = reels.findIndex(
        reel => reel._id === created[1].id
      )

      expect(olderIndex).toBeGreaterThanOrEqual(0)
      expect(newerIndex).toBeGreaterThanOrEqual(0)
      expect(newerIndex).toBeLessThan(olderIndex)

      expect(reels[newerIndex]).toMatchObject({
        title: 'API fixture newer',
        player: 'TanVuu',
        tournamentStage: 'Group',
        sourceType: 'synthetic',
      })

      expect(reels[newerIndex]).not.toHaveProperty('__v')
    } finally {
      await EvidenceReel.deleteMany({
        _id: { $in: created.map(reel => reel._id) },
      })
    }
  })

  it('returns an empty array when no reels are found', async () => {
    vi.spyOn(EvidenceReel, 'find').mockReturnValueOnce({
      sort: () => ({
        lean: async () => [],
      }),
    })

    const response = await request(app).get('/api/v2/reels')

    expect(response.status).toBe(200)
    expect(response.body).toEqual({ reels: [] })
  })

  it('returns HTTP 500 without exposing database errors', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})

    vi.spyOn(EvidenceReel, 'find').mockImplementationOnce(() => {
      throw new Error('Private database failure details')
    })

    const response = await request(app).get('/api/v2/reels')

    expect(response.status).toBe(500)
    expect(response.body).toEqual({
      message: 'Internal server error',
    })
    expect(JSON.stringify(response.body)).not.toContain('Private database')
  })
})
