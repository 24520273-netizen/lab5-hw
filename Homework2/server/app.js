import express from 'express'
import reelsRouter from './routes/reels.js'

const app = express()

app.disable('x-powered-by')
app.use('/api/v2/reels', reelsRouter)

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error)

  console.error('API error:', req.path, error.message)
  res.status(500).json({ message: 'Internal server error' })
})

export default app
