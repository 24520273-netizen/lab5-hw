import 'dotenv/config'
import process from 'node:process'
import mongoose from 'mongoose'
import EvidenceReel from '../models/EvidenceReel.js'

const videoUrl =
  'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4'

const sourceUrl =
  'https://interactive-examples.mdn.mozilla.net/pages/tabbed/video.html'

const fixtures = [
  {
    _id: '650000000000000000000001',
    title: 'Synthetic Archive - Himass - Final',
    player: 'Himass',
    tournamentStage: 'Final',
    fps: 60,
    verticalRecoilDeg: 14.2,
    syncOffsetMs: 0,
    zone: 'SEA',
  },
  {
    _id: '650000000000000000000002',
    title: 'Synthetic Archive - TanVuu - Final',
    player: 'TanVuu',
    tournamentStage: 'Final',
    fps: 59.0,
    verticalRecoilDeg: 14.6,
    syncOffsetMs: 2,
    zone: 'EU',
  },
  {
    _id: '650000000000000000000003',
    title: 'Synthetic Archive - Himass - Semi-final',
    player: 'Himass',
    tournamentStage: 'Semi-final',
    fps: 56,
    verticalRecoilDeg: 13.9,
    syncOffsetMs: 5,
    zone: 'GLOBAL',
  },
  {
    _id: '650000000000000000000004',
    title: 'Synthetic Archive - TanVuu - Group',
    player: 'TanVuu',
    tournamentStage: 'Group',
    fps: 52,
    verticalRecoilDeg: 15.1,
    syncOffsetMs: 12,
    zone: 'NA',
  },
]

async function seed() {
  const uri = process.env.MONGODB_URI

  if (!uri || !uri.split('?')[0].endsWith('/lab5_hw1')) {
    throw new Error('Seed requires the lab5_hw1 development database')
  }

  try {
    await mongoose.connect(uri)

    let inserted = 0

    for (const fixture of fixtures) {
      const result = await EvidenceReel.updateOne(
        { _id: new mongoose.Types.ObjectId(fixture._id) },
        {
          $setOnInsert: {
            ...fixture,
            videoUrl,
            sourceUrl,
            sourceType: 'synthetic',
            sourceNote:
              'MDN CC0 flower video for UI testing only. Not esports footage. Telemetry values are synthetic.',
            endorsements: 0,
          },
        },
        { upsert: true, runValidators: true }
      )

      inserted += result.upsertedCount
    }

    console.log(
      `Seed complete: ${inserted} inserted; ${fixtures.length} demo reels ensured.`
    )
  } finally {
    await mongoose.disconnect()
  }
}

seed().catch(error => {
  console.error('Seed failed:', error.message)
  process.exitCode = 1
})
