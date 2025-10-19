import mongoose, { Schema, Document } from 'mongoose'

export interface IJobPost extends Document {
  _id: string
  postedBy: mongoose.Types.ObjectId
  title: string
  shortDescription: string
  detailedDescription: string
  jobType: 'Full-time' | 'Internship' | 'Freelance' | 'Contract'
  tags: string[]
  salary?: string
  location?: string
  skillsRequired?: string[]
  createdAt: string
  applicants?: mongoose.Types.ObjectId[]
  isActive: boolean
  company?: string
  hashtags?: string[]
  matchPercentage?: number
  commentsEnabled?: boolean
}

const JobPostSchema = new Schema<IJobPost>({
  postedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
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
    type: Schema.Types.ObjectId,
    ref: 'User'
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