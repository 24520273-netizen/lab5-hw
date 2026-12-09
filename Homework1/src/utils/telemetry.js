export const DEMO_ZONE_BASELINES = Object.freeze({
  GLOBAL: 14.2,
  SEA: 14.0,
  EU: 14.4,
  NA: 14.1,
})

export function getFpsStatus(fps) {
  if (!Number.isFinite(fps) || fps < 0) {
    return 'UNAVAILABLE'
  }

  if (fps >= 59.4) return 'NOMINAL'
  if (fps >= 55) return 'MARGINAL'
  return 'DESYNC'
}

export function calcZoneDelta(verticalRecoilDeg, zone) {
  if (!Number.isFinite(verticalRecoilDeg)) {
    return null
  }

  if (!Object.hasOwn(DEMO_ZONE_BASELINES, zone)) {
    return null
  }

  return verticalRecoilDeg - DEMO_ZONE_BASELINES[zone]
}
