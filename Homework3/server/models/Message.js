import mongoose from 'mongoose'

export const ROOM_IDS = [
  'appeal-hub',
  'hen-ho-nhung-khong-yeu',
]

const messageSchema = new mongoose.Schema(
  {
    roomId: {
      type: String,
      required: true,
      enum: ROOM_IDS,
    },

    senderUid: {
      type: String,
      required: true,
      trim: true,
      maxlength: 128,
    },

    senderName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    role: {
      type: String,
      enum: ['member', 'moderator'],
      default: 'member',
      required: true,
    },

    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
)

messageSchema.index({
  roomId: 1,
  createdAt: -1,
  _id: -1,
})

const Message =
  mongoose.models.Message ??
  mongoose.model('Message', messageSchema)

export default Message
