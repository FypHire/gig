import mongoose, { Schema, Document } from 'mongoose'

export interface IJobOpening extends Document {
  _id: string
  title: string
  company: string
  companyLogo?: string
  content: string // Rich text content (HTML/Markdown)
  excerpt: string // Short description for preview
  featuredImage?: string
  location: string
  jobType: 'Full-time' | 'Part-time' | 'Contract' | 'Internship' | 'Remote'
  salary?: string
  tags: string[]
  status: 'active' | 'closing-soon' | 'expired' | 'draft'
  deadline?: Date
  daysUntilDeadline?: number
  applyUrl?: string
  contactEmail?: string
  requirements: string[]
  benefits: string[]
  createdBy: string // Admin user ID
  createdAt: Date
  updatedAt: Date
  publishedAt?: Date
  views: number
  applications: number
}

const JobOpeningSchema = new Schema<IJobOpening>({
  title: {
    type: String,
    required: true,
    trim: true
  },
  company: {
    type: String,
    required: true,
    trim: true
  },
  companyLogo: {
    type: String,
    trim: true
  },
  content: {
    type: String,
    required: true
  },
  excerpt: {
    type: String,
    required: true,
    maxlength: 300
  },
  featuredImage: {
    type: String,
    trim: true
  },
  location: {
    type: String,
    required: true,
    trim: true
  },
  jobType: {
    type: String,
    enum: ['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote'],
    required: true
  },
  salary: {
    type: String,
    trim: true
  },
  tags: [{
    type: String,
    trim: true
  }],
  status: {
    type: String,
    enum: ['active', 'closing-soon', 'expired', 'draft'],
    default: 'draft'
  },
  deadline: {
    type: Date
  },
  daysUntilDeadline: {
    type: Number
  },
  applyUrl: {
    type: String,
    trim: true
  },
  contactEmail: {
    type: String,
    trim: true,
    lowercase: true
  },
  requirements: [{
    type: String
  }],
  benefits: [{
    type: String
  }],
  createdBy: {
    type: String,
    required: true
  },
  publishedAt: {
    type: Date
  },
  views: {
    type: Number,
    default: 0
  },
  applications: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
})

// Create indexes
JobOpeningSchema.index({ status: 1, publishedAt: -1 })
JobOpeningSchema.index({ company: 1 })
JobOpeningSchema.index({ tags: 1 })
JobOpeningSchema.index({ deadline: 1 })
JobOpeningSchema.index({ title: 'text', content: 'text', company: 'text' })

// Middleware to calculate days until deadline
JobOpeningSchema.pre('save', function(next) {
  if (this.deadline) {
    const now = new Date()
    const deadline = new Date(this.deadline)
    const diffTime = deadline.getTime() - now.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    this.daysUntilDeadline = diffDays
    
    // Auto-update status based on deadline
    if (diffDays < 0) {
      this.status = 'expired'
    } else if (diffDays <= 7 && this.status === 'active') {
      this.status = 'closing-soon'
    }
  }
  next()
})

// Delete the old model from cache if it exists
if (mongoose.models.JobOpening) {
  delete mongoose.models.JobOpening
}

export default mongoose.model<IJobOpening>('JobOpening', JobOpeningSchema)
