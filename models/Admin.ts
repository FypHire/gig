import mongoose, { Schema, Document } from 'mongoose'

export interface IAdmin extends Document {
  _id: string
  email: string
  permissions: string[]
  createdAt: string
}

const AdminSchema = new Schema<IAdmin>({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  permissions: [{
    type: String,
    enum: ['verify_professionals', 'manage_users', 'manage_posts', 'view_analytics']
  }]
}, {
  timestamps: true
})

// Email index is already created by unique: true, no need for duplicate

export default mongoose.models.Admin || mongoose.model<IAdmin>('Admin', AdminSchema)