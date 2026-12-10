import { Router } from 'express'
import Message from '../models/Message.js'
import verifyFirebaseToken from '../middleware/verifyFirebaseToken.js'

const router = Router()

const ROOMS = [
  {
    id: 'appeal-hub',
    name: 'Community Appeal Hub',
    topic: '#JusticeForHimassTanVuu',
  },
  {
    id: 'hen-ho-nhung-khong-yeu',
    name: 'Hen Ho Nhung Khong Yeu',
    topic: 'Khiem & Huong Giang',
  },
]

const VALID_ROOM_IDS = new Set(
  ROOMS.map((room) => room.id)
)

function isValidRoom(roomId) {
  return VALID_ROOM_IDS.has(roomId)
}

function toMessageResponse(document) {
  const message =
    typeof document.toObject === 'function'
      ? document.toObject()
      : document

  return {
    _id: String(message._id),
    roomId: message.roomId,
    senderUid: message.senderUid,
    senderName: message.senderName,
    role: message.role,
    text: message.text,
    createdAt: message.createdAt,
  }
}

router.get('/rooms', (req, res) => {
  void req

  return res.status(200).json({
    rooms: ROOMS,
  })
})

router.get('/rooms/:roomId/messages', async (req, res) => {
  const { roomId } = req.params

  if (!isValidRoom(roomId)) {
    return res.status(404).json({
      error: 'Room not found',
    })
  }

  const messages = await Message.find({ roomId })
    .sort({ createdAt: -1, _id: -1 })
    .limit(50)
    .lean()

  return res.status(200).json({
    messages: messages.map(toMessageResponse).reverse(),
  })
})

router.post(
  '/rooms/:roomId/messages',
  verifyFirebaseToken,
  async (req, res) => {
    const { roomId } = req.params

    if (!isValidRoom(roomId)) {
      return res.status(404).json({
        error: 'Room not found',
      })
    }

    const text = req.body?.text

    if (typeof text !== 'string') {
      return res.status(400).json({
        error: 'Message text must be a string',
      })
    }

    const trimmedText = text.trim()

    if (
      trimmedText.length === 0 ||
      trimmedText.length > 2000
    ) {
      return res.status(400).json({
        error: 'Message must contain 1 to 2000 characters',
      })
    }

    const senderName =
      req.user.name ||
      req.user.email ||
      'Member'

    const message = await Message.create({
      roomId,
      senderUid: req.user.uid,
      senderName: senderName.slice(0, 100),
      role: 'member',
      text: trimmedText,
    })

    return res.status(201).json({
      message: toMessageResponse(message),
    })
  }
)

export default router
