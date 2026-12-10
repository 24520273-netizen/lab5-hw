import { readOnlyLimiter } from '../middleware/readOnlyLimiter.js'
import { Router } from 'express'
import {
  listEvidence,
  fetchTelemetry,
  queryBanLog,
} from '../services/evidenceService.js'

const router = Router()
const isObjectId = id => /^[a-fA-F0-9]{24}$/.test(id)

function parsePositiveInteger(value, fallback, max) {
  if (value === undefined) return fallback
  if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) {
    return null
  }

  const number = Number(value)
  return Number.isSafeInteger(number) && number <= max
    ? number
    : null
}

router.get('/', (req, res) => {
  const page = parsePositiveInteger(req.query.page, 1, 100000)
  const pageSize = parsePositiveInteger(req.query.pageSize, 20, 20)

  if (page === null || pageSize === null) {
    return res.status(400).json({ message: 'Invalid pagination' })
  }

  res.status(200).json(listEvidence(page, pageSize))
})

function sendRecord(req, res, query, key) {
  if (!isObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid reel ID' })
  }

  const result = query(req.params.id)

  if (!result) {
    return res.status(404).json({ message: 'Evidence not found' })
  }

  return res.status(200).json({ [key]: result })
}

router.get('/:id/telemetry', readOnlyLimiter, (req, res) =>
  sendRecord(req, res, fetchTelemetry, 'telemetry')
)

router.get('/:id/timeline', readOnlyLimiter, (req, res) =>
  sendRecord(req, res, queryBanLog, 'timeline')
)

export default router
