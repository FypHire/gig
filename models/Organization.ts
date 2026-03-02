import mongoose, { Schema, Document } from 'mongoose'

export interface IOrganization extends Document {
  _id: string
  organizationId: string // PropelAuth organization ID
  name: string
  website?: string
  email?: string
  status: 'active' | 'inactive' | 'suspended'
  ownerId: mongoose.Types.ObjectId | string // Reference to User who owns/created this organization
  admins?: (mongoose.Types.ObjectId | string)[] // Additional admins who can manage the org
  // Profile fields
  profilePicture?: string
  bannerImage?: string
  about?: string
  location?: string
  industry?: string
  companySize?: string
  foundedYear?: number
  // Social fields
  followers?: mongoose.Types.ObjectId[]
  following?: mongoose.Types.ObjectId[]
  createdAt: Date
  updatedAt: Date
}

const OrganizationSchema = new Schema<IOrganization>({
  organizationId: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  website: {
    type: String,
    trim: true
  },
  email: {
    type: String,
    lowercase: true,
    trim: true
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended'],
    default: 'active'
  },
  ownerId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  admins: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }],
  // Profile fields
  profilePicture: {
    type: String,
    trim: true
  },
  bannerImage: {
    type: String,
    trim: true
  },
  about: {
    type: String,
    maxlength: 2000
  },
  location: {
    type: String,
    trim: true
  },
  industry: {
    type: String,
    trim: true
  },
  companySize: {
    type: String,
    trim: true
  },
  foundedYear: {
    type: Number
  },
  // Social fields
  followers: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }],
  following: [{
    type: Schema.Types.ObjectId,
    ref: 'Organization'
  }]
}, {
  timestamps: true
})

// Create indexes for better performance
// Note: organizationId already has an index from unique: true, so we don't need to create it again
OrganizationSchema.index({ ownerId: 1 })
OrganizationSchema.index({ status: 1 })

// DELETE the old model from cache if it exists
if (mongoose.models.Organization) {
  delete mongoose.models.Organization;
}

// Then define and export the model
export default mongoose.model<IOrganization>('Organization', OrganizationSchema)

