import mongoose, { Schema, Document } from 'mongoose'

export interface IComment extends Document {
  _id: string
  postId: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  parentCommentId?: mongoose.Types.ObjectId // For replies - if set, this is a reply to another comment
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
  parentCommentId: {
    type: Schema.Types.ObjectId,
    ref: 'Comment',
    default: null,
    required: false // Explicitly mark as optional but allow null/ObjectId values
    // Note: Indexes are defined below, not here to avoid duplicate index warning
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

// 1. Index for fetching main comments: "Find comments for this Job, sorted by date"
CommentSchema.index({ postId: 1, createdAt: -1 })

// Index for user's comments
CommentSchema.index({ userId: 1, createdAt: -1 })

// Index for pagination
CommentSchema.index({ postId: 1, createdAt: -1, _id: 1 })

// 2. Index for fetching replies: "Find comments where parent is X"
// Using sparse index to only index non-null values (more efficient)
CommentSchema.index({ parentCommentId: 1 }, { sparse: true })

// Index for replies with sorting (compound index - more efficient for sorted queries)
CommentSchema.index({ parentCommentId: 1, createdAt: -1 }, { sparse: true })

// 3. Compound index for optimized top-level comments query
// Optimizes: Finding top-level comments (where parentCommentId: null) and replies (where parentCommentId: <specific_id>)
CommentSchema.index({ postId: 1, parentCommentId: 1, createdAt: -1 })

export default mongoose.models.Comment || mongoose.model<IComment>('Comment', CommentSchema)

