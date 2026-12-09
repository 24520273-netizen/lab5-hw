import 'dotenv/config'
import mongoose from 'mongoose'
import request from 'supertest'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import app from '../app.js'
import EvidenceReel from '../models/EvidenceReel.js'
import AppealSignature from '../models/AppealSignature.js'

const createdReels = []

beforeAll(async () => {
  const uri = process.env.MONGODB_TEST_URI

  if (!uri || new URL(uri).pathname !== '/lab5_hw1_test') {
    throw new Error('A dedicated test database is required')
  }

  await mongoose.connect(uri)
  await EvidenceReel.init()
  await AppealSignature.init()
})

afterEach(async () => {
  vi.restoreAllMocks()

  if (createdReels.length) {
    await AppealSignature.deleteMany({
      reelId: { $in: createdReels },
    })
    await EvidenceReel.deleteMany({
      _id: { $in: createdReels },
    })
    createdReels.length = 0
  }
})

afterAll(async () => {
  await mongoose.disconnect()
})

async function createReel() {
  const reel = await EvidenceReel.create({
    title: 'Endorsement test',
    videoUrl: '/fixtures/test.mp4',
    verticalRecoilDeg: 14.2,
  })

  createdReels.push(reel._id)
  return reel
}

async function getVoterCookie() {
  const response = await request(app).get('/api/v2/reels')

  expect(response.status).toBe(200)

  const cookie = response.headers['set-cookie']?.[0]
  expect(cookie).toBeDefined()

  return cookie.split(';')[0]
}

describe('Atomic endorsement', () => {
  it('endorses a reel successfully', async () => {
    const reel = await createReel()
    const cookie = await getVoterCookie()

    const response = await request(app)
      .patch(`/api/v2/reels/${reel.id}/endorse`)
      .set('Cookie', cookie)

    expect(response.status).toBe(200)
    expect(response.body.reel.endorsements).toBe(1)

    expect(await AppealSignature.countDocuments({
      reelId: reel._id,
    })).toBe(1)
  })

  it('rejects duplicates across PATCH and POST', async () => {
    const reel = await createReel()
    const cookie = await getVoterCookie()

    const first = await request(app)
      .patch(`/api/v2/reels/${reel.id}/endorse`)
      .set('Cookie', cookie)
      .send({ uid: 'untrusted-client-value' })

    const second = await request(app)
      .post(`/api/v2/reels/${reel.id}/signatures`)
      .set('Cookie', cookie)
      .send({ uid: 'another-untrusted-value' })

    expect(first.status).toBe(200)
    expect(second.status).toBe(409)

    const updated = await EvidenceReel.findById(reel.id)
    expect(updated.endorsements).toBe(1)

    expect(await AppealSignature.countDocuments({
      reelId: reel._id,
    })).toBe(1)
  })

  it('allows different voters to endorse the same reel', async () => {
    const reel = await createReel()
    const voter1 = await getVoterCookie()
    const voter2 = await getVoterCookie()

    const first = await request(app)
      .post(`/api/v2/reels/${reel.id}/signatures`)
      .set('Cookie', voter1)

    const second = await request(app)
      .post(`/api/v2/reels/${reel.id}/signatures`)
      .set('Cookie', voter2)

    expect(first.status).toBe(200)
    expect(second.status).toBe(200)

    expect((await EvidenceReel.findById(reel.id)).endorsements).toBe(2)
  })

  it('rejects an invalid reel ID', async () => {
    const response = await request(app)
      .patch('/api/v2/reels/not-valid/endorse')

    expect(response.status).toBe(400)
  })

  it('returns 404 when the reel does not exist', async () => {
    const id = new mongoose.Types.ObjectId()

    const response = await request(app)
      .patch(`/api/v2/reels/${id}/endorse`)

    expect(response.status).toBe(404)
  })

  it('rolls back the signature if counter update fails', async () => {
    const reel = await createReel()
    const cookie = await getVoterCookie()

    vi.spyOn(console, 'error').mockImplementation(() => {})

    vi.spyOn(EvidenceReel, 'findByIdAndUpdate')
      .mockRejectedValueOnce(new Error('Forced counter failure'))

    const response = await request(app)
      .patch(`/api/v2/reels/${reel.id}/endorse`)
      .set('Cookie', cookie)

    expect(response.status).toBe(500)

    expect(await AppealSignature.countDocuments({
      reelId: reel._id,
    })).toBe(0)

    expect((await EvidenceReel.findById(reel.id)).endorsements).toBe(0)
  })
})
