import 'dotenv/config'
import process from 'node:process'
import app from './app.js'
import { initializeFirebaseAdmin } from './lib/firebaseAdmin.js'
import { connectDatabase } from './db.js'

const port = Number(process.env.PORT || 3001)

async function startServer() {
  initializeFirebaseAdmin()

  const connection = await connectDatabase()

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
