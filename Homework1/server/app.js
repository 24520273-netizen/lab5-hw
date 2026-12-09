import express from 'express'
import reelsRouter from './routes/reels.js'

const app = express()

app.use(express.json())

app.use('/api/v2/reels', reelsRouter)

app.use((req, res) => {
  res.status(404).json({
    message: 'Route not found',
  })
})

app.use((error, req, res, next) => {
  void req
  void next
  console.error('Unhandled API error:', error)

  res.status(500).json({
    message: 'Internal server error',
  })
})

export default app
