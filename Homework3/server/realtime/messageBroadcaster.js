import { ROOM_IDS } from '../models/Message.js'

const validRooms = new Set(ROOM_IDS)

export async function publishNewMessage(pusher, message) {
  if (!message || !validRooms.has(message.roomId)) {
    return
  }

  const requiredFields = [
    '_id',
    'senderUid',
    'senderName',
    'role',
    'text',
    'createdAt',
  ]

  if (requiredFields.some((field) => !message[field])) {
    return
  }

  const createdAt = new Date(message.createdAt)

  if (Number.isNaN(createdAt.getTime())) {
    return
  }

  const payload = {
    _id: String(message._id),
    roomId: message.roomId,
    senderUid: message.senderUid,
    senderName: message.senderName,
    role: message.role,
    text: message.text,
    createdAt: createdAt.toISOString(),
  }

  await pusher.trigger(
    `room-${message.roomId}`,
    'new-message',
    payload
  )
}

export function startMessageChangeStream({
  MessageModel,
  pusher,
  onError = console.error,
}) {
  const stream = MessageModel.watch([
    {
      $match: {
        operationType: 'insert',
      },
    },
  ])

  stream.on('change', (change) => {
    if (change.operationType !== 'insert') {
      return
    }

    void publishNewMessage(
      pusher,
      change.fullDocument
    ).catch(onError)
  })

  stream.on('error', onError)

  return stream
}
