import { Router } from 'express'
import EvidenceReel from '../models/EvidenceReel.js'
import { demoIdentity } from '../middleware/demoIdentity.js'
import { endorseReel, ApiError } from '../services/endorsementService.js'

const router = Router()

router.use(demoIdentity)

router.get('/', async (req, res) => {
  const reels = await EvidenceReel.find({}, { __v: 0 })
    .sort({ createdAt: -1, endorsements: -1 })
    .lean()

  res.status(200).json({ reels })
})

async function handleEndorsement(req, res) {
  try {
    const reel = await endorseReel(
      req.params.id,
      req.ip,
      req.user.uid
    )

    res.status(200).json({ reel })
  } catch (error) {
    if (error instanceof ApiError) {
      return res.status(error.status).json({
        message: error.message,
      })
    }

    throw error
  }
}

router.patch('/:id/endorse', handleEndorsement)
router.post('/:id/signatures', handleEndorsement)

export default router
