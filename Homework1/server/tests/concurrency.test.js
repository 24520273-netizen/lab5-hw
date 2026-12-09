import 'dotenv/config'
import mongoose from 'mongoose'
import request from 'supertest'
import { beforeAll, afterAll, afterEach, describe, expect, it } from 'vitest'
import app from '../app.js'
import EvidenceReel from '../models/EvidenceReel.js'
import AppealSignature from '../models/AppealSignature.js'

const testReels = []

beforeAll(async () => {
  const uri = process.env.MONGODB_TEST_URI

  if (!uri || new URL(uri).pathname !== '/lab5_hw1_test') {
    throw new Error('Dedicated test database required')
  }

  if (!process.env.DEMO_SESSION_SECRET) {
    throw new Error('DEMO_SESSION_SECRET is required')
  }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  })

  const hello = await mongoose.connection.db.admin().command({
    hello: 1,
  })

  if (!hello.setName || !hello.isWritablePrimary) {
    throw new Error('MongoDB replica set primary required')
  }

  await EvidenceReel.init()
  await AppealSignature.init()
}, 20000)

afterEach(async () => {
  if (!testReels.length) return

  await AppealSignature.deleteMany({
    reelId: { $in: testReels },
  })

  await EvidenceReel.deleteMany({
    _id: { $in: testReels },
  })

  testReels.length = 0
})

afterAll(async () => {
  await mongoose.disconnect()
})

async function createReel() {
  const reel = await EvidenceReel.create({
    title: 'Concurrency test fixture',
    videoUrl: '/fixtures/test.mp4',
    verticalRecoilDeg: 14.2,
    endorsements: 0,
  })

  testReels.push(reel._id)
  return reel
}

async function getVoterCookie() {
  const response = await request(app).get('/api/v2/reels')

  expect(response.status).toBe(200)

  const cookie = response.headers['set-cookie']?.[0]

  expect(cookie).toBeDefined()

  return cookie.split(';')[0]
}

function sendVote(reelId, cookie, method = 'patch') {
  const url = method === 'patch'
    ? `/api/v2/reels/${reelId}/endorse`
    : `/api/v2/reels/${reelId}/signatures`

  return request(app)[method](url).set('Cookie', cookie)
}

async function verifyConsistency(reelId, expected) {
  const reel = await EvidenceReel.findById(reelId)
  const signatures = await AppealSignature.countDocuments({
    reelId,
  })

  expect(reel).not.toBeNull()
  expect(reel.endorsements).toBe(expected)
  expect(signatures).toBe(expected)
  expect(reel.endorsements).toBe(signatures)
}

describe('MongoDB concurrency stress tests', () => {
  it('allows exactly one of 20 requests from the same voter', async () => {
    const reel = await createReel()
    const cookie = await getVoterCookie()

    const responses = await Promise.all(
      Array.from({ length: 20 }, (_, i) =>
        sendVote(
          reel.id,
          cookie,
          i % 2 === 0 ? 'patch' : 'post'
        )
      )
    )

    const statuses = responses.map(r => r.status)
    const successes = statuses.filter(s => s === 200).length
    const conflicts = statuses.filter(s => s === 409).length

    console.log(
      `Same voter: ${successes} successes, ${conflicts} conflicts`
    )

    expect(successes).toBe(1)
    expect(conflicts).toBe(19)
    expect(statuses).toHaveLength(20)

    await verifyConsistency(reel._id, 1)
  }, 120000)

  it('allows 20 distinct voters without lost increments', async () => {
    const reel = await createReel()

    const baselineCookie = await getVoterCookie()
    const baselineResponse = await sendVote(
      reel.id,
      baselineCookie
    )

    expect(baselineResponse.status).toBe(200)

    const baseline = 1

    const cookies = await Promise.all(
      Array.from({ length: 20 }, () => getVoterCookie())
    )

    expect(new Set(cookies).size).toBe(20)

    const responses = await Promise.all(
      cookies.map((cookie, i) =>
        sendVote(
          reel.id,
          cookie,
          i % 2 === 0 ? 'patch' : 'post'
        )
      )
    )

    const statuses = responses.map(r => r.status)
    const successes = statuses.filter(s => s === 200).length

    console.log(
      `Distinct voters: ${successes}/20 successful requests`
    )

    expect(statuses).toEqual(Array(20).fill(200))

    await verifyConsistency(reel._id, baseline + 20)
  }, 120000)

  it('allows the same voter to endorse different reels', async () => {
    const firstReel = await createReel()
    const secondReel = await createReel()
    const cookie = await getVoterCookie()

    const responses = await Promise.all([
      sendVote(firstReel.id, cookie, 'patch'),
      sendVote(secondReel.id, cookie, 'post'),
    ])

    expect(responses.map(r => r.status)).toEqual([200, 200])

    await verifyConsistency(firstReel._id, 1)
    await verifyConsistency(secondReel._id, 1)
  }, 120000)
})
