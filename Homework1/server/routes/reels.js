import { Router } from 'express'
import EvidenceReel from '../models/EvidenceReel.js'

const router = Router()

router.get('/', async (req, res) => {
  const reels = await EvidenceReel.find({}, { __v: 0 })
    .sort({ createdAt: -1, endorsements: -1 })
    .lean()

  res.status(200).json({ reels })
})

export default router
