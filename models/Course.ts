import mongoose, { Schema, Document } from 'mongoose'

export interface ICourse extends Document {
  _id: string
  videoId: string
  title: string
  description: string
  thumbnail: string
  platform: string
  url: string
  instructor: string
  channel?: string
  price: string
  level: string
  duration: string
  rating: number | null
  keywords: string[]
  category: string
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

const CourseSchema = new Schema<ICourse>({
  videoId: {
    type: String,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  thumbnail: {
    type: String,
    required: true
  },
  platform: {
    type: String,
    required: true,
    enum: ['YouTube', 'FreeCodeCamp', 'GitHub', 'MIT OCW', 'Other']
  },
  url: {
    type: String,
    required: true
  },
  instructor: {
    type: String,
    required: true
  },
  channel: {
    type: String
  },
  price: {
    type: String,
    default: 'Free'
  },
  level: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced', 'All Levels', 'University Level'],
    default: 'All Levels'
  },
  duration: {
    type: String,
    default: 'Full Course'
  },
  rating: {
    type: Number,
    default: null
  },
  keywords: [{
    type: String,
    lowercase: true,
    trim: true
  }],
  category: {
    type: String,
    required: true,
    enum: [
      'Programming',
      'Web Development',
      'Mobile Development',
      'Data Science',
      'Machine Learning',
      'DevOps',
      'Database',
      'Design',
      'Other'
    ]
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
})

// Create indexes for better search performance
CourseSchema.index({ title: 'text', description: 'text', keywords: 'text' })
CourseSchema.index({ platform: 1 })
CourseSchema.index({ category: 1 })
CourseSchema.index({ level: 1 })
CourseSchema.index({ isActive: 1 })

// Delete the old model from cache if it exists
if (mongoose.models.Course) {
  delete mongoose.models.Course
}

export default mongoose.model<ICourse>('Course', CourseSchema)
