import 'dotenv/config'
import process from 'node:process'
import app from './app.js'
import { connectDatabase } from './config/db.js'

const PORT = process.env.PORT || 3000

async function startServer() {
  try {
    await connectDatabase()

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`)
    })
  } catch (error) {
    console.error('Database startup failed:', error.message)
    process.exitCode = 1
  }
}

startServer()
