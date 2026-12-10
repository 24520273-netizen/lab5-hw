import process from 'node:process'
import mongoose from 'mongoose'

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI

  if (!uri) {
    throw new Error('MONGODB_URI is missing')
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection
  }

  await mongoose.connect(uri, {
    dbName: 'homework3_chat',
    serverSelectionTimeoutMS: 10000,
  })

  await mongoose.connection.db.command({ ping: 1 })

  return mongoose.connection
}
