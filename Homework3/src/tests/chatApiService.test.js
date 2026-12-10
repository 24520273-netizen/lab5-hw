import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import { getCurrentIdToken } from '../services/authService.js'
import {
  getRoomMessages,
  sendRoomMessage,
} from '../services/chatApiService.js'

vi.mock('../services/authService.js', () => ({
  getCurrentIdToken: vi.fn(),
}))

const API = 'http://localhost:3001/api/v2'

beforeEach(() => {
  vi.clearAllMocks()
  getCurrentIdToken.mockResolvedValue('test-firebase-token')
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Step 7 - Frontend Chat API Service', () => {
  it('loads message history for the selected room', async () => {
    const messages = [
      {
        _id: 'message-001',
        roomId: 'appeal-hub',
        text: 'Hello',
      },
    ]

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ messages }),
    })

    vi.stubGlobal('fetch', fetchMock)

    const controller = new AbortController()

    const result = await getRoomMessages('appeal-hub', {
      signal: controller.signal,
    })

    expect(result).toEqual(messages)

    expect(fetchMock).toHaveBeenCalledWith(
      `${API}/rooms/appeal-hub/messages`,
      { signal: controller.signal }
    )
  })

  it('loads the second room independently', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ messages: [] }),
    })

    vi.stubGlobal('fetch', fetchMock)

    await getRoomMessages('hen-ho-nhung-khong-yeu')

    expect(fetchMock.mock.calls[0][0]).toBe(
      `${API}/rooms/hen-ho-nhung-khong-yeu/messages`
    )
  })

  it('rejects unsupported room IDs', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    await expect(
      getRoomMessages('unknown-room')
    ).rejects.toThrow()

    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('reports server errors when loading history', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
      })
    )

    await expect(
      getRoomMessages('appeal-hub')
    ).rejects.toThrow()
  })

  it('sends messages with a Firebase ID token', async () => {
    const message = {
      _id: 'message-002',
      roomId: 'appeal-hub',
      text: 'Hello realtime',
    }

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ message }),
    })

    vi.stubGlobal('fetch', fetchMock)

    const result = await sendRoomMessage(
      'appeal-hub',
      'Hello realtime'
    )

    expect(result).toEqual(message)

    expect(fetchMock).toHaveBeenCalledWith(
      `${API}/rooms/appeal-hub/messages`,
      {
        method: 'POST',
        headers: {
          Authorization: 'Bearer test-firebase-token',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: 'Hello realtime',
        }),
      }
    )
  })

  it('rejects sending messages without authentication', async () => {
    getCurrentIdToken.mockResolvedValue(null)

    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    await expect(
      sendRoomMessage('appeal-hub', 'Hello')
    ).rejects.toThrow()

    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('rejects empty and oversized messages', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    await expect(
      sendRoomMessage('appeal-hub', '   ')
    ).rejects.toThrow()

    await expect(
      sendRoomMessage('appeal-hub', 'a'.repeat(2001))
    ).rejects.toThrow()

    expect(fetchMock).not.toHaveBeenCalled()
  })
})
