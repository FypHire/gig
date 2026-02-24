import mongoose, { Schema, Document } from 'mongoose'

export interface IUserRecommendation extends Document {
    userId: mongoose.Types.ObjectId
    topic: string
    reason: string
    level: string
    duration: string
    skills: string[]
    priority: string
    generatedAt: Date
}

const UserRecommendationSchema = new Schema<IUserRecommendation>({
    userId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    topic: {
        type: String,
        required: true
    },
    reason: {
        type: String,
        required: true
    },
    level: {
        type: String,
        enum: ['Beginner', 'Intermediate', 'Advanced'],
        default: 'Intermediate'
    },
    duration: {
        type: String,
        default: ''
    },
    skills: [{
        type: String
    }],
    priority: {
        type: String,
        enum: ['High', 'Medium', 'Low'],
        default: 'Medium'
    },
    generatedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
})

// Compound index for efficient queries
UserRecommendationSchema.index({ userId: 1, generatedAt: -1 })

// Delete old model from cache if it exists (hot reload support)
if (mongoose.models.UserRecommendation) {
    delete mongoose.models.UserRecommendation
}

export default mongoose.model<IUserRecommendation>('UserRecommendation', UserRecommendationSchema)
