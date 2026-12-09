import 'dotenv/config'
import process from 'node:process'
import { randomUUID, createHash } from 'node:crypto'
import mongoose from 'mongoose'
import { beforeAll, afterAll, describe, expect, it } from 'vitest'
import EvidenceReel from '../models/EvidenceReel.js'
import AppealSignature from '../models/AppealSignature.js'

beforeAll(async () => {
  const uri = process.env.MONGODB_TEST_URI ||
    'mongodb://127.0.0.1:27017/lab5_hw1_test'

  if (new URL(uri).pathname !== '/lab5_hw1_test') {
    throw new Error('Tests require the lab5_hw1_test database')
  }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  })

  await EvidenceReel.init()
  await AppealSignature.init()
})

afterAll(async () => {
  await mongoose.disconnect()
})

describe('EvidenceReel model', () => {
  it('requires title, videoUrl and recoil', () => {
    const reel = new EvidenceReel()
    const error = reel.validateSync()

    expect(error.errors.title).toBeDefined()
    expect(error.errors.videoUrl).toBeDefined()
    expect(error.errors.verticalRecoilDeg).toBeDefined()
  })

  it('uses correct defaults', () => {
    const reel = new EvidenceReel({
      title: 'Test',
      videoUrl: '/test.mp4',
      verticalRecoilDeg: 14.2,
    })

    expect(reel.fps).toBe(60)
    expect(reel.endorsements).toBe(0)
  })

  it('rejects negative endorsements', () => {
    const reel = new EvidenceReel({
      title: 'Test',
      videoUrl: '/test.mp4',
      verticalRecoilDeg: 14.2,
      endorsements: -1,
    })

    expect(reel.validateSync().errors.endorsements).toBeDefined()
  })
})

describe('AppealSignature model', () => {
  it('requires reelId and voterHash', () => {
    const signature = new AppealSignature()
    const error = signature.validateSync()

    expect(error.errors.reelId).toBeDefined()
    expect(error.errors.voterHash).toBeDefined()
  })

  it('creates a real compound unique index', async () => {
    const indexes = await AppealSignature.collection.indexes()

    expect(indexes.some(index =>
      index.key.reelId === 1 &&
      index.key.voterHash === 1 &&
      index.unique === true
    )).toBe(true)
  })

  it('prevents duplicate signatures', async () => {
    const reel = await EvidenceReel.create({
      title: 'Unique index test',
      videoUrl: '/test.mp4',
      verticalRecoilDeg: 14.2,
    })

    const voterHash = createHash('sha256')
      .update(randomUUID())
      .digest('hex')

    try {
      await AppealSignature.create({
        reelId: reel._id,
        voterHash,
      })

      await expect(AppealSignature.create({
        reelId: reel._id,
        voterHash,
      })).rejects.toMatchObject({ code: 11000 })

      expect(await AppealSignature.countDocuments({
        reelId: reel._id,
        voterHash,
      })).toBe(1)
    } finally {
      await AppealSignature.deleteMany({ reelId: reel._id })
      await EvidenceReel.deleteOne({ _id: reel._id })
    }
  })
})
