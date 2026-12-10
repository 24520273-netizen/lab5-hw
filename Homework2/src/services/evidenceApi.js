async function requestJson(url, signal) {
  const response = await fetch(url, { signal })

  if (!response.ok) {
    const error = new Error(`API request failed: HTTP ${response.status}`)
    error.status = response.status
    throw error
  }

  return response.json()
}

export async function fetchEvidenceReels(signal) {
  const data = await requestJson(
    '/api/v2/reels?page=1&pageSize=20',
    signal
  )

  if (!Array.isArray(data.reels)) {
    throw new Error('Invalid evidence response')
  }

  return data.reels
}

export async function fetchTelemetry(reelId, signal) {
  const data = await requestJson(
    `/api/v2/reels/${encodeURIComponent(reelId)}/telemetry`,
    signal
  )

  return data.telemetry
}

export async function queryBanLog(reelId, signal) {
  const data = await requestJson(
    `/api/v2/reels/${encodeURIComponent(reelId)}/timeline`,
    signal
  )

  return data.timeline
}
