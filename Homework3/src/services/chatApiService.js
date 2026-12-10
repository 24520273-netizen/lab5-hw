import { getCurrentIdToken } from './authService.js'

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  'http://localhost:3001/api/v2'
).replace(/\/+$/, '')

const VALID_ROOM_IDS = new Set([
  'appeal-hub',
  'hen-ho-nhung-khong-yeu',
])

function validateRoomId(roomId) {
  if (!VALID_ROOM_IDS.has(roomId)) {
    throw new Error('Unsupported room ID')
  }
}

export async function getRoomMessages(
  roomId,
  { signal } = {}
) {
  validateRoomId(roomId)

  const response = await fetch(
    `${API_BASE_URL}/rooms/${roomId}/messages`,
    signal ? { signal } : {}
  )

  if (!response.ok) {
    throw new Error(
      `Failed to load messages (HTTP ${response.status})`
    )
  }

  const data = await response.json()

  if (!Array.isArray(data.messages)) {
    throw new Error('Invalid messages response')
  }

  return data.messages
}

export async function sendRoomMessage(roomId, text) {
  validateRoomId(roomId)

  if (typeof text !== 'string') {
    throw new Error('Message text must be a string')
  }

  const trimmedText = text.trim()

  if (
    trimmedText.length === 0 ||
    trimmedText.length > 2000
  ) {
    throw new Error(
      'Message must contain 1 to 2000 characters'
    )
  }

  const token = await getCurrentIdToken()

  if (!token) {
    throw new Error('Please sign in before sending')
  }

  const response = await fetch(
    `${API_BASE_URL}/rooms/${roomId}/messages`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: trimmedText,
      }),
    }
  )

  if (!response.ok) {
    throw new Error(
      `Failed to send message (HTTP ${response.status})`
    )
  }

  const data = await response.json()

  if (!data.message?._id) {
    throw new Error('Invalid message response')
  }

  return data.message
}
