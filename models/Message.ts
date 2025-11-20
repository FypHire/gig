import mongoose, { Schema, Document } from 'mongoose'

export interface IMessage extends Document {
  _id: string
  roomId: string // e.g. "user1_user2" (sorted user IDs)
  senderId: string // User ID
  text: string // Store ciphertext here if doing E2E encryption
  createdAt: Date
  updatedAt: Date
  read?: boolean
  readAt?: Date
}

const MessageSchema = new Schema<IMessage>(
  {
    roomId: {
      type: String,
      required: true,
      index: true
    },
    senderId: {
      type: String,
      required: true,
      index: true
    },
    text: {
      type: String,
      required: true
    },
    read: {
      type: Boolean,
      default: false
    },
    readAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
)

// Compound index for efficient room queries
MessageSchema.index({ roomId: 1, createdAt: 1 })

// DELETE the old model from cache if it exists
if (mongoose.models.Message) {
  delete mongoose.models.Message
}

export default mongoose.model<IMessage>('Message', MessageSchema)

