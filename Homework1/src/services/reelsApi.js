async function readResponse(response) {
  if (!response.ok) {
    const error = new Error(`Request failed (HTTP ${response.status})`)
    error.status = response.status
    throw error
  }

  return response.json()
}

export async function fetchReels(signal) {
  const response = await fetch('/api/v2/reels', {
    method: 'GET',
    credentials: 'same-origin',
    signal,
  })

  const data = await readResponse(response)

  if (!Array.isArray(data.reels)) {
    throw new Error('Invalid evidence API response')
  }

  return data.reels
}

export async function endorseReel(reelId) {
  const response = await fetch(
    `/api/v2/reels/${encodeURIComponent(reelId)}/endorse`,
    {
      method: 'PATCH',
      credentials: 'same-origin',
    }
  )

  const data = await readResponse(response)

  if (!data.reel || typeof data.reel._id !== 'string') {
    throw new Error('Invalid endorsement API response')
  }

  return data.reel
}
