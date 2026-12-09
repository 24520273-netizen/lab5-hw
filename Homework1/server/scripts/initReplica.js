import mongoose from 'mongoose'

const uri = 'mongodb://localhost:27018/admin?directConnection=true'

async function initialize() {
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  })

  try {
    const admin = mongoose.connection.db.admin()
    const hello = await admin.command({ hello: 1 })

    if (!hello.setName) {
      await admin.command({
        replSetInitiate: {
          _id: 'lab5rs',
          members: [{ _id: 0, host: 'localhost:27018' }],
        },
      })

      console.log('Replica set initialization requested.')
    } else {
      if (hello.setName !== 'lab5rs') {
        throw new Error('Unexpected replica set name')
      }

      console.log('Replica set already initialized.')
    }
  } finally {
    await mongoose.disconnect()
  }
}

initialize().catch(error => {
  console.error(error.message)
  process.exitCode = 1
})
