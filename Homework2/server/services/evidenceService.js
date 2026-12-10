import { evidenceFixtures } from '../data/evidenceFixtures.js'

export function classifyFps(fps) {
  if (fps >= 59.4) return 'NOMINAL'
  if (fps >= 55) return 'MARGINAL'
  return 'DESYNC'
}

export function listEvidence(page = 1, pageSize = 20) {
  const total = evidenceFixtures.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const start = (page - 1) * pageSize

  return {
    reels: evidenceFixtures.slice(start, start + pageSize)
      .map(record => ({
        _id: record._id,
        title: record.title,
        player: record.player,
        tournamentStage: record.tournamentStage,
        fps: record.fps,
        verticalRecoilDeg: record.verticalRecoilDeg,
        syncOffsetMs: record.syncOffsetMs,
        source: record.source,
      })),
    pagination: { page, pageSize, total, totalPages },
  }
}

export function findEvidence(id) {
  return evidenceFixtures.find(record => record._id === id) ?? null
}

export function fetchTelemetry(id) {
  const record = findEvidence(id)
  if (!record) return null

  return {
    reelId: record._id,
    fps: record.fps,
    fpsStability: classifyFps(record.fps),
    verticalRecoilDeg: record.verticalRecoilDeg,
    syncOffsetMs: record.syncOffsetMs,
    frameDeltaMs: record.frameDeltaMs,
    sourceType: record.source.kind,
    source: record.source,
  }
}

export function queryBanLog(id) {
  const record = findEvidence(id)
  if (!record) return null

  const difference = Date.parse(record.banLogTimestamp)
    - Date.parse(record.handcamTimestamp)

  return {
    reelId: record._id,
    banEvents: [{
      timestamp: record.banLogTimestamp,
      type: 'simulated_ban_record',
      sourceType: 'synthetic',
    }],
    handcamEvents: [{
      timestamp: record.handcamTimestamp,
      type: 'simulated_handcam_record',
      sourceType: 'synthetic',
    }],
    timeDifferenceMs: difference,
    sourceType: 'synthetic',
    source: record.source,
    disclaimer: 'Simulated timestamps only; no official ban log was consulted.',
  }
}
