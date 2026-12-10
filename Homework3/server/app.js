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

export default app
