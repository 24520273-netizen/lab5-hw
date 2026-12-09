import { createHash } from 'node:crypto'
import mongoose from 'mongoose'
import EvidenceReel from '../models/EvidenceReel.js'
import AppealSignature from '../models/AppealSignature.js'

export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

export async function endorseReel(reelId, ip, uid) {
  if (!mongoose.isObjectIdOrHexString(reelId)) {
    throw new ApiError(400, 'Invalid reel ID')
  }

  if (!uid) {
    throw new ApiError(401, 'Voter identity is required')
  }

  const voterHash = createHash('sha256')
    .update(ip + uid)
    .digest('hex')

  try {
    const updatedReel = await mongoose.connection.transaction(
      async (session) => {
        const exists = await EvidenceReel.exists({
          _id: reelId,
        }).session(session)

        if (!exists) {
          throw new ApiError(404, 'Reel not found')
        }

        await AppealSignature.create(
          [{ reelId, voterHash }],
          { session }
        )

        const reel = await EvidenceReel.findByIdAndUpdate(
          reelId,
          { $inc: { endorsements: 1 } },
          {
            new: true,
            runValidators: true,
            session,
            projection: { __v: 0 },
          }
        )

        if (!reel) {
          throw new ApiError(404, 'Reel not found')
        }

        return reel.toObject()
      }
    )

    return updatedReel
  } catch (error) {
    if (error.code === 11000) {
      throw new ApiError(409, 'Already endorsed this reel')
    }

    throw error
  }
}
