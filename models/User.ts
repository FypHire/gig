import mongoose, { Schema, Document } from 'mongoose'

export interface IUser extends Document {
  _id: string
  authId: string
  name: string
  email: string
  username?: string // Unique user-editable handle (e.g. @johndoe)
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
    organizationId?: string // Reference to Organization model
    organizationName?: string
    organizationStatus?: string
  }
  createdAt: string
  profilePicture?: string
  bannerImage?: string
  location?: string
  website?: string
  syncedUsers?: string[] // Mutual connections (both users must accept)
  savedPosts?: string[]
  savedJobs?: string[]
  skills?: string[]
  projects?: any[]
  experience?: any[]
  education?: any[]
  openSourceContributions?: any[]
  resumes?: Array<{
    url: string
    uploadedAt: Date
    fileName?: string
    isPublic?: boolean
  }>
  // AI-generated fields from resume analysis
  aiSummary?: string
  aiTags?: string[]
  aiSkills?: string[]
  aiExperience?: string
  aiEducation?: string[]
  lastResumeAnalysis?: Date
  // Vector embedding for semantic search
  profileEmbedding?: number[]
  // Firebase Cloud Messaging token for push notifications
  fcmToken?: string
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
  username: {
    type: String,
    unique: true,
    sparse: true, // allows multiple docs with no username
    lowercase: true,
    trim: true,
    match: [/^[a-z0-9_]{3,30}$/, 'Username must be 3-30 characters and contain only letters, numbers, and underscores']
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
    reviewedBy: String,
    organizationId: String, // Reference to Organization.organizationId (PropelAuth org ID)
    organizationName: String,
    organizationStatus: String
  },
  profilePicture: String,
  bannerImage: String,
  location: String,
  website: String,
  syncedUsers: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }],
  savedPosts: [{
    type: Schema.Types.ObjectId,
    ref: 'SocialPost'
  }],
  savedJobs: [{
    type: Schema.Types.ObjectId,
    ref: 'JobPost'
  }],
  skills: [{
    type: String
  }],
  projects: [{
    type: Schema.Types.Mixed
  }],
  experience: [{
    type: Schema.Types.Mixed
  }],
  education: [{
    type: Schema.Types.Mixed
  }],
  openSourceContributions: [{
    type: Schema.Types.Mixed
  }],
  resumes: [{
    url: {
      type: String,
      required: true
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    },
    fileName: {
      type: String,
      default: ''
    },
    isPublic: {
      type: Boolean,
      default: true
    }
  }],
  // AI-generated fields from resume analysis
  aiSummary: {
    type: String,
    default: ''
  },
  aiTags: [{
    type: String
  }],
  aiSkills: [{
    type: String
  }],
  aiExperience: {
    type: String,
    default: ''
  },
  aiEducation: [{
    type: String
  }],
  lastResumeAnalysis: {
    type: Date
  },
  // Vector embedding for semantic search
  profileEmbedding: {
    type: [Number],
    select: false // Don't return by default (large array)
  },
  // Firebase Cloud Messaging token for push notifications
  fcmToken: {
    type: String,
    select: false // Don't return by default (security)
  }
}, {
  timestamps: true
})

// Create indexes for better performance
// Note: authId already has an index from unique: true, so we don't need to add it again
UserSchema.index({ email: 1 }, { unique: true })
UserSchema.index({ isProfessional: 1 })
UserSchema.index({ 'professionalDetails.status': 1 })
UserSchema.index({ 'professionalDetails.organizationId': 1 })
UserSchema.index({ createdAt: -1 })
UserSchema.index({ name: 'text', bio: 'text', skills: 'text' })

// Middleware to auto-generate embeddings when profile changes
UserSchema.pre('save', async function (next) {
  // Only generate if profile fields changed
  if (this.isModified('name') || this.isModified('bio') ||
    this.isModified('skills') || this.isModified('aiSkills') ||
    this.isModified('experience') || this.isModified('education') ||
    this.isModified('aiSummary')) {

    try {
      // Dynamic import to avoid circular dependencies
      const { generateEmbedding, prepareTextForEmbedding } = await import('../lib/vectorEmbeddings')

      const profileText = prepareTextForEmbedding({
        name: this.name,
        bio: this.bio,
        skills: [...(this.skills || []), ...(this.aiSkills || [])],
        aiSummary: this.aiSummary,
        experience: this.experience,
        education: this.education,
        aiEducation: this.aiEducation
      })

      if (profileText && profileText.length > 10) {
        console.log(`🔄 Generating embedding for user: ${this.name}`)
        this.profileEmbedding = await generateEmbedding(profileText)
        console.log(`✅ Embedding generated for user: ${this.name}`)
      }
    } catch (error) {
      console.error('❌ Error generating user embedding:', error)
      // Don't fail the save if embedding generation fails
    }
  }
  next()
})

// DELETE the old model from cache if it exists
if (mongoose.models.User) {
  delete mongoose.models.User;
}

// Then define and export the model
export default mongoose.model<IUser>('User', UserSchema)