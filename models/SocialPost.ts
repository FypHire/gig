import mongoose, { Schema, Document } from 'mongoose'

export interface IComment extends Document {
  _id: string
  postedBy: mongoose.Types.ObjectId
  content: string
  createdAt: string
  likes: mongoose.Types.ObjectId[]
}

export interface ISocialPost extends Document {
  _id: string
  postedBy: mongoose.Types.ObjectId // User who created the post
  postedByOrganization?: mongoose.Types.ObjectId // Organization that posted (if posted by org)
  content: string
  images?: string[]
  hashtags?: string[]
  likes: mongoose.Types.ObjectId[]
  comments: IComment[]
  reposts: mongoose.Types.ObjectId[]
  createdAt: string
  type: 'social' | 'job'
  postType?: 'post' | 'job' | 'gig'
  commentsEnabled?: boolean
  location?: string
  scheduledDate?: string
  // Vector embedding for semantic search
  contentEmbedding?: number[]
}

const CommentSchema = new Schema<IComment>({
  postedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: true,
    maxlength: 500
  },
  likes: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }]
}, {
  timestamps: true
})

const SocialPostSchema = new Schema<ISocialPost>({
  postedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  postedByOrganization: {
    type: Schema.Types.ObjectId,
    ref: 'Organization'
  },
  content: {
    type: String,
    required: true,
    maxlength: 2000
  },
  images: [String],
  hashtags: [{
    type: String,
    trim: true
  }],
  likes: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }],
  comments: [CommentSchema],
  reposts: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }],
  type: {
    type: String,
    enum: ['social', 'job'],
    default: 'social'
  },
  postType: {
    type: String,
    enum: ['post', 'job', 'gig'],
    default: 'post'
  },
  commentsEnabled: {
    type: Boolean,
    default: true
  },
  location: {
    type: String,
    trim: true
  },
  scheduledDate: {
    type: Date
  },
  // Vector embedding for semantic search
  contentEmbedding: {
    type: [Number],
    select: false // Don't return by default (large array)
  }
}, {
  timestamps: true
})

// Create indexes for better performance
SocialPostSchema.index({ postedBy: 1, createdAt: -1 }) // Compound index for user posts
SocialPostSchema.index({ postedByOrganization: 1, createdAt: -1 })
SocialPostSchema.index({ type: 1, createdAt: -1 })
SocialPostSchema.index({ postType: 1, createdAt: -1 })
SocialPostSchema.index({ createdAt: -1 })
SocialPostSchema.index({ hashtags: 1 })
SocialPostSchema.index({ content: 'text', hashtags: 'text' })

// Middleware to auto-generate embeddings when post content changes
SocialPostSchema.pre('save', async function(next) {
  if (this.isModified('content') || this.isModified('hashtags') || 
      this.isModified('location') || this.isModified('postType')) {
    
    try {
      const { generateEmbedding, prepareTextForEmbedding } = await import('../lib/vectorEmbeddings')
      
      const postText = prepareTextForEmbedding({
        content: this.content,
        hashtags: this.hashtags,
        location: this.location,
        postType: this.postType,
        type: this.type
      })
      
      if (postText && postText.length > 10) {
        console.log(`🔄 Generating embedding for ${this.postType || 'social'} post`)
        this.contentEmbedding = await generateEmbedding(postText)
        console.log(`✅ Embedding generated for ${this.postType || 'social'} post`)
      }
    } catch (error) {
      console.error('❌ Error generating social post embedding:', error)
    }
  }
  next()
})

export default mongoose.models.SocialPost || mongoose.model<ISocialPost>('SocialPost', SocialPostSchema)