import mongoose, { Schema, Document } from 'mongoose'

export interface IJobPost extends Document {
  _id: string
  postedBy: string
  title: string
  shortDescription: string
  detailedDescription: string
  jobType: 'Full-time' | 'Internship' | 'Freelance' | 'Contract'
  tags: string[]
  salary?: string
  location?: string
  skillsRequired?: string[]
  createdAt: string
  applicants?: Array<{
    userId: string
    name: string
    email: string
    appliedAt: string
    status: 'pending' | 'reviewed' | 'accepted' | 'rejected'
    resume?: string
    coverLetter?: string
    phone?: string
    experience?: string
    currentRound?: number
    roundStatuses?: Array<{
      roundNumber: number
      roundName: string
      status: 'pending' | 'shortlisted' | 'rejected' | 'completed'
      scheduledDate?: string
      completedDate?: string
      notes?: string
    }>
    nextRoundDate?: string
    customQuestionAnswers?: { [questionId: string]: string }
  }>
  isActive: boolean
  company?: string
  hashtags?: string[]
  matchPercentage?: number
  commentsEnabled?: boolean
  applicationCount?: number
  likeCount?: number // Counter for likes (stored separately in Like collection)
  commentCount?: number // Counter for comments (stored separately in Comment collection)
  interviewRounds?: number
  roundDetails?: Array<{
    roundNumber: number
    roundName: string
    description?: string
  }>
  customQuestions?: Array<{
    questionId: string
    question: string
    required: boolean
    type?: 'text' | 'textarea' | 'number'
  }>
  // Vector embedding for semantic search
  contentEmbedding?: number[]
}

const JobPostSchema = new Schema<IJobPost>({
  postedBy: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  shortDescription: {
    type: String,
    required: true,
    maxlength: 200
  },
  detailedDescription: {
    type: String,
    required: true,
    maxlength: 2000
  },
  jobType: {
    type: String,
    enum: ['Full-time', 'Internship', 'Freelance', 'Contract'],
    required: true
  },
  tags: [{
    type: String,
    trim: true
  }],
  salary: String,
  location: String,
  skillsRequired: [{
    type: String,
    trim: true
  }],
  applicants: [{
    userId: {
      type: String,
      required: true
    },
    name: {
      type: String,
      required: true
    },
    email: {
      type: String,
      required: true
    },
    appliedAt: {
      type: String,
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'accepted', 'rejected'],
      default: 'pending'
    },
    resume: String,
    coverLetter: String,
    phone: String,
    experience: String,
    currentRound: {
      type: Number,
      default: 0
    },
    roundStatuses: [{
      roundNumber: Number,
      roundName: String,
      status: {
        type: String,
        enum: ['pending', 'shortlisted', 'rejected', 'completed'],
        default: 'pending'
      },
      scheduledDate: String,
      completedDate: String,
      notes: String
    }],
    nextRoundDate: String,
    customQuestionAnswers: {
      type: Schema.Types.Mixed,
      default: {}
    }
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  company: String,
  hashtags: [{
    type: String,
    trim: true
  }],
  matchPercentage: Number,
  commentsEnabled: {
    type: Boolean,
    default: true
  },
  applicationCount: {
    type: Number,
    default: 0
  },
  likeCount: {
    type: Number,
    default: 0,
    min: 0
  },
  commentCount: {
    type: Number,
    default: 0,
    min: 0
  },
  interviewRounds: {
    type: Number,
    default: 0,
    min: 0,
    max: 10
  },
  roundDetails: {
    type: [{
      roundNumber: {
        type: Number,
        required: true
      },
      roundName: {
        type: String,
        required: true
      },
      description: {
        type: String,
        default: ''
      }
    }],
    default: []
  },
  customQuestions: {
    type: [{
      questionId: {
        type: String,
        required: true
      },
      question: {
        type: String,
        required: true
      },
      required: {
        type: Boolean,
        default: false
      },
      type: {
        type: String,
        enum: ['text', 'textarea', 'number'],
        default: 'text'
      }
    }],
    default: []
  },
  // Vector embedding for semantic search
  contentEmbedding: {
    type: [Number],
    select: false // Don't return by default (large array)
  }
}, {
  timestamps: true,
  strict: true // Ensure strict mode is enabled (default, but explicit)
})

// Create indexes for better performance
JobPostSchema.index({ postedBy: 1, createdAt: -1 }) // Compound index for user jobs
JobPostSchema.index({ isActive: 1, createdAt: -1 })
JobPostSchema.index({ jobType: 1, createdAt: -1 })
JobPostSchema.index({ location: 1, createdAt: -1 })
JobPostSchema.index({ skillsRequired: 1 })
JobPostSchema.index({ createdAt: -1 })
JobPostSchema.index({ 'applicants.userId': 1 }) // For finding user applications
JobPostSchema.index({ title: 'text', shortDescription: 'text', detailedDescription: 'text', tags: 'text' })

// Middleware to auto-generate embeddings when job post content changes
JobPostSchema.pre('save', async function(next) {
  if (this.isModified('title') || this.isModified('shortDescription') || 
      this.isModified('detailedDescription') || this.isModified('skillsRequired') ||
      this.isModified('tags') || this.isModified('location')) {
    
    try {
      const { generateEmbedding, prepareTextForEmbedding } = await import('../lib/vectorEmbeddings')
      
      const jobText = prepareTextForEmbedding({
        title: this.title,
        company: this.company,
        shortDescription: this.shortDescription,
        detailedDescription: this.detailedDescription,
        location: this.location,
        jobType: this.jobType,
        skillsRequired: this.skillsRequired,
        tags: this.tags,
        hashtags: this.hashtags
      })
      
      if (jobText && jobText.length > 10) {
        console.log(`🔄 Generating embedding for job post: ${this.title}`)
        this.contentEmbedding = await generateEmbedding(jobText)
        console.log(`✅ Embedding generated for job post: ${this.title}`)
      }
    } catch (error) {
      console.error('❌ Error generating job post embedding:', error)
    }
  }
  next()
})

// In development, delete cached model to pick up schema changes
// In production, use cached model for better performance
if (process.env.NODE_ENV === 'development' && mongoose.models.JobPost) {
  delete mongoose.models.JobPost
}

export default mongoose.models.JobPost || mongoose.model<IJobPost>('JobPost', JobPostSchema)