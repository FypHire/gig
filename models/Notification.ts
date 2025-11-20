import mongoose, { Schema, Document } from 'mongoose'

export interface INotification extends Document {
  userId: string
  type: 'job_application' | 'application_update' | 'new_post' | 'like' | 'comment' | 'sync_request' | 'mention' | 'message'
  title: string
  message: string
  read: boolean
  actionUrl?: string
  metadata?: {
    postId?: string
    jobId?: string
    applicationId?: string
    fromUserId?: string
    fromUserName?: string
    fromUserAvatar?: string
  }
  createdAt: Date
}

const NotificationSchema = new Schema<INotification>({
  userId: {
    type: String,
    required: true,
    index: true
  },
  type: {
    type: String,
    enum: ['job_application', 'application_update', 'new_post', 'like', 'comment', 'sync_request', 'mention', 'message'],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  read: {
    type: Boolean,
    default: false,
    index: true
  },
  actionUrl: {
    type: String
  },
  metadata: {
    postId: String,
    jobId: String,
    applicationId: String,
    fromUserId: String,
    fromUserName: String,
    fromUserAvatar: String
  }
}, {
  timestamps: true
})

// Create indexes
NotificationSchema.index({ userId: 1, read: 1, createdAt: -1 })
NotificationSchema.index({ createdAt: -1 })

// Delete the old model from cache if it exists
if (mongoose.models.Notification) {
  delete mongoose.models.Notification
}

export default mongoose.model<INotification>('Notification', NotificationSchema)
