import mongoose, { Schema, Document } from 'mongoose'
import { NotificationType, ALL_NOTIFICATION_TYPES } from '../types/notifications'

export interface INotificationMetadata {
  // Post-related
  postId?: string
  commentId?: string
  replyId?: string
  
  // Job-related
  jobId?: string
  applicationId?: string
  interviewId?: string
  roundNumber?: number
  
  // User-related
  fromUserId?: string
  fromUserName?: string
  fromUserAvatar?: string
  toUserId?: string
  
  // Organization-related
  organizationId?: string
  organizationName?: string
  teamMemberId?: string
  
  // Gig-related
  gigId?: string
  gigTitle?: string
  milestoneId?: string
  
  // Course/Learning-related
  courseId?: string
  courseName?: string
  roadmapNodeId?: string
  quizId?: string
  achievementId?: string
  
  // Profile/Network-related
  profileId?: string
  followerCount?: number
  milestoneValue?: number
  
  // System-related
  deviceInfo?: string
  location?: string
  ipAddress?: string
  
  // Additional fields for flexibility
  status?: string
  value?: string | number
  [key: string]: any // Allow additional metadata fields
}

export interface INotification extends Document {
  userId: string
  type: NotificationType
  title: string
  message: string
  read: boolean
  actionUrl?: string
  metadata?: INotificationMetadata
  createdAt: Date
  updatedAt: Date
}

const NotificationSchema = new Schema<INotification>({
  userId: {
    type: String,
    required: true,
    index: true
  },
  type: {
    type: String,
    enum: ALL_NOTIFICATION_TYPES,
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
    type: Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true
})

// Create indexes
NotificationSchema.index({ userId: 1, read: 1, createdAt: -1 }) // Compound index for user notifications
NotificationSchema.index({ userId: 1, createdAt: -1 })
NotificationSchema.index({ createdAt: -1 })
NotificationSchema.index({ type: 1 })
NotificationSchema.index({ 'metadata.postId': 1 }) // For post-related notifications

// Delete the old model from cache if it exists
if (mongoose.models.Notification) {
  delete mongoose.models.Notification
}

export default mongoose.model<INotification>('Notification', NotificationSchema)
