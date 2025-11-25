import mongoose, { Schema, Document } from 'mongoose'

export interface ILike extends Document {
  _id: string
  userId: mongoose.Types.ObjectId
  targetId: mongoose.Types.ObjectId // postId or commentId
  targetType: 'post' | 'comment' | 'job' // Type of target being liked
  createdAt: Date
}

const LikeSchema = new Schema<ILike>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  targetId: {
    type: Schema.Types.ObjectId,
    required: true,
    index: true
  },
  targetType: {
    type: String,
    enum: ['post', 'comment', 'job'],
    required: true,
    index: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
})

// Compound index for efficient queries: find if user liked a specific target
LikeSchema.index({ userId: 1, targetId: 1, targetType: 1 }, { unique: true })

// Index for counting likes on a target
LikeSchema.index({ targetId: 1, targetType: 1 })

// Index for user's likes
LikeSchema.index({ userId: 1, createdAt: -1 })

export default mongoose.models.Like || mongoose.model<ILike>('Like', LikeSchema)

