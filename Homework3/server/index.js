import { initializeFirebaseAdmin } from './lib/firebaseAdmin.js'
import 'dotenv/config'
import process from 'node:process'
import app from './app.js'

const port = Number(process.env.PORT || 3001)

initializeFirebaseAdmin()

app.listen(port, () => {
  console.log(`Homework 3 API listening on port ${port}`)
})
