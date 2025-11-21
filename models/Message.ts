import mongoose, { Schema, Document } from 'mongoose'

export interface IMessage extends Document {
  _id: string
  roomId: string // e.g. "user1_user2" (sorted user IDs)
  senderId: string // User ID
  content: string // Text content or Cloudinary URL for files
  type: 'text' | 'image' | 'video' | 'file' | 'document' // Message type
  text?: string // Legacy field for backward compatibility
  fileName?: string // Original filename for file/document messages
  fileSize?: number // File size in bytes
  fileType?: string // MIME type of the file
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
    content: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: ['text', 'image', 'video', 'file', 'document'],
      default: 'text',
      index: true
    },
    text: {
      type: String,
      // Legacy field - will be populated from content for backward compatibility
    },
    fileName: {
      type: String,
      // Original filename for file/document messages
    },
    fileSize: {
      type: Number,
      // File size in bytes
    },
    fileType: {
      type: String,
      // MIME type of the file
    },
    read: {
      type: Boolean,
      default: false,
      index: true
    },
    readAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
)

// Optimized compound indexes for efficient queries
MessageSchema.index({ roomId: 1, createdAt: -1 }) // Primary index for room queries (cursor pagination)
MessageSchema.index({ senderId: 1, createdAt: -1 })
MessageSchema.index({ read: 1, createdAt: -1 })
MessageSchema.index({ roomId: 1, read: 1 }) // For unread count queries

// Middleware to populate text field from content for backward compatibility
MessageSchema.pre('save', function(next) {
  if (this.isNew && !this.text && this.content) {
    this.text = this.content
  }
  next()
})

// DELETE the old model from cache if it exists
if (mongoose.models.Message) {
  delete mongoose.models.Message
}

export default mongoose.model<IMessage>('Message', MessageSchema)

