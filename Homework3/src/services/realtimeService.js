import Pusher from 'pusher-js'

const VALID_ROOM_IDS = new Set([
  'appeal-hub',
  'hen-ho-nhung-khong-yeu',
])

let pusherClient = null

export function getPusherClient() {
  if (pusherClient) {
    return pusherClient
  }

  const key = import.meta.env.VITE_PUSHER_KEY
  const cluster = import.meta.env.VITE_PUSHER_CLUSTER

  if (!key || !cluster) {
    throw new Error('Pusher frontend configuration is missing')
  }

  pusherClient = new Pusher(key, {
    cluster,
    forceTLS: true,
  })

  return pusherClient
}

export function subscribeToRoom({
  client = getPusherClient(),
  roomId,
  onMessage,
}) {
  if (!VALID_ROOM_IDS.has(roomId)) {
    throw new Error('Unsupported room ID')
  }

  if (typeof onMessage !== 'function') {
    throw new TypeError('onMessage must be a function')
  }

  const channelName = `room-${roomId}`
  const channel = client.subscribe(channelName)

  const handleMessage = (message) => {
    if (
      !message ||
      message.roomId !== roomId ||
      typeof message._id !== 'string' ||
      message._id.trim().length === 0
    ) {
      return
    }

    onMessage(message)
  }

  channel.bind('new-message', handleMessage)

  return () => {
    channel.unbind('new-message', handleMessage)
    client.unsubscribe(channelName)
  }
}
