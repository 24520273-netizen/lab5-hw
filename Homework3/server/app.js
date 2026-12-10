import verifyFirebaseToken from './middleware/verifyFirebaseToken.js'
import express from 'express'

const app = express()

app.disable('x-powered-by')
app.use(express.json({ limit: '16kb' }))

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

export default app
