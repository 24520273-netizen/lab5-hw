import process from 'node:process'
import app from './app.js'

const port = Number(process.env.PORT || 3001)

app.listen(port, '127.0.0.1', () => {
  console.log(`Homework 2 API running at http://127.0.0.1:${port}`)
})
