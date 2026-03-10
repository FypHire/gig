import mongoose, { Schema, Document } from 'mongoose'

export interface IOrganization extends Document {
  _id: string
  organizationId: string // PropelAuth organization ID
  name: string
  slug: string // URL-friendly identifier for shareable links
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
  slug: {
    type: String,
    unique: true,
    sparse: true,
    trim: true,
    lowercase: true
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
OrganizationSchema.index({ slug: 1 })

// Auto-generate slug from name before saving
OrganizationSchema.pre('save', async function (next) {
  if (this.isNew || this.isModified('name')) {
    if (!this.slug || this.isModified('name')) {
      let baseSlug = this.name
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')

      // Ensure uniqueness
      let slug = baseSlug
      let counter = 1
      const Model = mongoose.model<IOrganization>('Organization')
      while (await Model.findOne({ slug, _id: { $ne: this._id } })) {
        slug = `${baseSlug}-${counter}`
        counter++
      }
      this.slug = slug
    }
  }
  next()
})

// DELETE the old model from cache if it exists
if (mongoose.models.Organization) {
  delete mongoose.models.Organization;
}

// Then define and export the model
export default mongoose.model<IOrganization>('Organization', OrganizationSchema)

