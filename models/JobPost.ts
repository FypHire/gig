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
  }
}, {
  timestamps: true,
  strict: true // Ensure strict mode is enabled (default, but explicit)
})

// Create indexes for better performance
JobPostSchema.index({ postedBy: 1 })
JobPostSchema.index({ isActive: 1 })
JobPostSchema.index({ jobType: 1 })
JobPostSchema.index({ location: 1 })
JobPostSchema.index({ skillsRequired: 1 })
JobPostSchema.index({ createdAt: -1 })
JobPostSchema.index({ title: 'text', shortDescription: 'text', detailedDescription: 'text' })

// In development, delete cached model to pick up schema changes
// In production, use cached model for better performance
if (process.env.NODE_ENV === 'development' && mongoose.models.JobPost) {
  delete mongoose.models.JobPost
}

export default mongoose.models.JobPost || mongoose.model<IJobPost>('JobPost', JobPostSchema)