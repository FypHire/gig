import mongoose, { Schema, Document } from 'mongoose'

export interface IComment extends Document {
  _id: string
  postId: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  content: string
  createdAt: Date
  updatedAt: Date
  likeCount?: number // Counter for comment likes
}

const CommentSchema = new Schema<IComment>({
  postId: {
    type: Schema.Types.ObjectId,
    ref: 'SocialPost',
    required: true,
    index: true
  },
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: true,
    maxlength: 500,
    trim: true
  },
  likeCount: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true
})

// Compound index for efficient comment queries: get comments for a post, sorted by date
CommentSchema.index({ postId: 1, createdAt: -1 })

// Index for user's comments
CommentSchema.index({ userId: 1, createdAt: -1 })

// Index for pagination
CommentSchema.index({ postId: 1, createdAt: -1, _id: 1 })

export default mongoose.models.Comment || mongoose.model<IComment>('Comment', CommentSchema)

