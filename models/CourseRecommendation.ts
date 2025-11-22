import mongoose, { Schema, Document } from 'mongoose'

export interface ICourseRecommendation extends Document {
  userId: mongoose.Types.ObjectId
  recommendations: {
    topic: string
    reason: string
    level: string
    duration: string
    skills: string[]
    priority: string
  }[]
  userSkills: string[]
  analysisDate: Date
  createdAt: Date
  updatedAt: Date
}

const CourseRecommendationSchema = new Schema<ICourseRecommendation>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    recommendations: [
      {
        topic: { type: String, required: true },
        reason: { type: String, required: true },
        level: { type: String, required: true },
        duration: { type: String, required: true },
        skills: [{ type: String }],
        priority: { type: String, required: true }
      }
    ],
    userSkills: [{ type: String }],
    analysisDate: { type: Date, default: Date.now }
  },
  {
    timestamps: true
  }
)

// Index for faster lookups
CourseRecommendationSchema.index({ userId: 1 })

export default mongoose.models.CourseRecommendation || 
  mongoose.model<ICourseRecommendation>('CourseRecommendation', CourseRecommendationSchema)
