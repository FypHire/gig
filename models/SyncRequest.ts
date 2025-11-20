import mongoose, { Schema, Document } from 'mongoose'

export interface ISyncRequest extends Document {
  requesterId: string // User who sent the sync request
  recipientId: string // User who received the sync request
  status: 'pending' | 'accepted' | 'rejected' | 'cancelled'
  createdAt: Date
  updatedAt: Date
}

const SyncRequestSchema = new Schema<ISyncRequest>({
  requesterId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  recipientId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected', 'cancelled'],
    default: 'pending',
    index: true
  }
}, {
  timestamps: true
})

// Compound index to ensure one pending request per pair (in either direction)
SyncRequestSchema.index({ requesterId: 1, recipientId: 1 }, { unique: true, partialFilterExpression: { status: 'pending' } })

// Delete the old model from cache if it exists
if (mongoose.models.SyncRequest) {
  delete mongoose.models.SyncRequest
}

export default mongoose.model<ISyncRequest>('SyncRequest', SyncRequestSchema)

