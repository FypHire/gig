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
  }>
  isActive: boolean
  company?: string
  hashtags?: string[]
  matchPercentage?: number
  commentsEnabled?: boolean
  applicationCount?: number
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
    experience: String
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
  }
}, {
  timestamps: true
})

// Create indexes for better performance
JobPostSchema.index({ postedBy: 1 })
JobPostSchema.index({ isActive: 1 })
JobPostSchema.index({ jobType: 1 })
JobPostSchema.index({ location: 1 })
JobPostSchema.index({ skillsRequired: 1 })
JobPostSchema.index({ createdAt: -1 })
JobPostSchema.index({ title: 'text', shortDescription: 'text', detailedDescription: 'text' })

export default mongoose.models.JobPost || mongoose.model<IJobPost>('JobPost', JobPostSchema)