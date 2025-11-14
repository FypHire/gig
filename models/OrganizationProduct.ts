import mongoose, { Schema, Document } from 'mongoose'

export interface IOrganizationProduct extends Document {
  _id: string
  organizationId: mongoose.Types.ObjectId | string // Reference to Organization
  name: string
  description: string
  price?: number
  currency?: string
  images: string[]
  category?: string
  tags?: string[]
  website?: string
  status: 'active' | 'draft' | 'archived'
  featured: boolean
  createdAt: Date
  updatedAt: Date
}

const OrganizationProductSchema = new Schema<IOrganizationProduct>({
  organizationId: {
    type: Schema.Types.ObjectId,
    ref: 'Organization',
    required: true,
    index: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    maxlength: 2000
  },
  price: {
    type: Number
  },
  currency: {
    type: String,
    default: 'USD',
    trim: true
  },
  images: [{
    type: String,
    trim: true
  }],
  category: {
    type: String,
    trim: true
  },
  tags: [{
    type: String,
    trim: true
  }],
  website: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['active', 'draft', 'archived'],
    default: 'active'
  },
  featured: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
})

// Create indexes for better performance
OrganizationProductSchema.index({ organizationId: 1 })
OrganizationProductSchema.index({ status: 1 })
OrganizationProductSchema.index({ featured: 1 })
OrganizationProductSchema.index({ createdAt: -1 })
OrganizationProductSchema.index({ name: 'text', description: 'text' })

// DELETE the old model from cache if it exists
if (mongoose.models.OrganizationProduct) {
  delete mongoose.models.OrganizationProduct;
}

// Then define and export the model
export default mongoose.model<IOrganizationProduct>('OrganizationProduct', OrganizationProductSchema)

