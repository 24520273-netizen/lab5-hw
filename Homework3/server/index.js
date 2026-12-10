import Message from './models/Message.js'
import { createPusherClient } from './realtime/pusherClient.js'
import { startMessageChangeStream } from './realtime/messageBroadcaster.js'
import 'dotenv/config'
import process from 'node:process'
import app from './app.js'
import { initializeFirebaseAdmin } from './lib/firebaseAdmin.js'
import { connectDatabase } from './db.js'

const port = Number(process.env.PORT || 3001)

async function startServer() {
  console.log('[startup] Firebase Admin')
  initializeFirebaseAdmin()

  console.log('[startup] MongoDB Atlas')
  const connection = await connectDatabase()

  console.log('[startup] Pusher Client')
  const pusher = createPusherClient()

  startMessageChangeStream({
    MessageModel: Message,
    pusher,
    onError: (error) => {
      console.error('Change Stream error:', error.message)
    },
  })

  console.log('MongoDB Change Stream watcher registered')

  console.log('MongoDB connected:', connection.name)

  app.listen(port, () => {
    console.log(
      `Homework 3 API listening on port ${port}`
    )
  })
}

startServer().catch((error) => {
  console.error('Server startup failed:', error.name)
  process.exitCode = 1
})
