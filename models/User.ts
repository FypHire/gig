import mongoose, { Schema, Document } from 'mongoose'

export interface IUser extends Document {
  _id: string
  authId: string
  name: string
  email: string
  bio?: string
  isProfessional: boolean
  professionalDetails?: {
    companyName: string
    companyWebsite?: string
    designation: string
    companyEmail?: string
    proofLink?: string
    description?: string
    status: 'pending' | 'approved' | 'rejected'
    submittedAt?: string
    reviewedAt?: string
    reviewedBy?: string
  }
  createdAt: string
  profilePicture?: string
  followers?: string[]
  following?: string[]
}

const UserSchema = new Schema<IUser>({
  authId: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  bio: {
    type: String,
    maxlength: 500
  },
  isProfessional: {
    type: Boolean,
    default: false
  },
  professionalDetails: {
    companyName: String,
    companyWebsite: String,
    designation: String,
    companyEmail: String,
    proofLink: String,
    description: String,
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending'
    },
    submittedAt: String,
    reviewedAt: String,
    reviewedBy: String
  },
  profilePicture: String,
  followers: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }],
  following: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }]
}, {
  timestamps: true
})

// Create indexes for better performance
UserSchema.index({ email: 1 })
UserSchema.index({ isProfessional: 1 })
UserSchema.index({ 'professionalDetails.status': 1 })

export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema)