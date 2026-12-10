import process from 'node:process'
import cors from 'cors'
import chatRoutes from './routes/chatRoutes.js'
import verifyFirebaseToken from './middleware/verifyFirebaseToken.js'
import express from 'express'

const app = express()

app.disable('x-powered-by')
app.use(express.json({ limit: '16kb' }))

const frontendOrigin =
  process.env.FRONTEND_ORIGIN?.trim().replace(/\/$/, '') ||
  'http://localhost:5173'

app.use('/api/v2', cors({
  origin(origin, callback) {
    callback(null, origin === frontendOrigin)
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Authorization', 'Content-Type'],
}))
app.get('/api/health', (req, res) => {
  void req

  res.status(200).json({
    status: 'ok',
    app: 'homework3',
  })
})

app.get('/api/v2/auth/me', verifyFirebaseToken, (req, res) => {
  res.set('Cache-Control', 'no-store')

  return res.status(200).json({
    uid: req.user.uid,
    name: req.user.name ?? null,
  })
})

app.use('/api/v2', chatRoutes)

app.use((error, req, res, next) => {
  void req

  if (res.headersSent) {
    return next(error)
  }

  if (error.name === 'ValidationError') {
    return res.status(400).json({
      error: 'Invalid message data',
    })
  }

  return res.status(500).json({
    error: 'Internal server error',
  })
})
export default app
