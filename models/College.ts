import mongoose, { Schema, Document } from 'mongoose'

export interface ICollege extends Document {
  _id: string
  name: string
  city: string
  state: string
  createdAt: Date
  updatedAt: Date
}

const CollegeSchema = new Schema<ICollege>({
  name: {
    type: String,
    required: true,
    trim: true,
    unique: true
  },
  city: {
    type: String,
    required: true,
    trim: true
  },
  state: {
    type: String,
    required: true,
    trim: true
  }
}, {
  timestamps: true
})

// Create indexes for better search performance
CollegeSchema.index({ name: 'text', city: 'text', state: 'text' })
CollegeSchema.index({ state: 1 })
CollegeSchema.index({ city: 1 })

// Delete the old model from cache if it exists
if (mongoose.models.College) {
  delete mongoose.models.College
}

export default mongoose.model<ICollege>('College', CollegeSchema)
