import process from 'node:process'
import Pusher from 'pusher'

export function createPusherClient() {
  const required = [
    'PUSHER_APP_ID',
    'PUSHER_KEY',
    'PUSHER_SECRET',
    'PUSHER_CLUSTER',
  ]

  for (const name of required) {
    if (!process.env[name]) {
      throw new Error(`${name} is missing`)
    }
  }

  return new Pusher({
    appId: process.env.PUSHER_APP_ID,
    key: process.env.PUSHER_KEY,
    secret: process.env.PUSHER_SECRET,
    cluster: process.env.PUSHER_CLUSTER,
    useTLS: true,
  })
}
