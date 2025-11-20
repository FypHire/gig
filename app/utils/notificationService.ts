/**
 * Utility service for creating notifications
 * Use this to send notifications from anywhere in your app
 */

interface CreateNotificationParams {
  userId: string
  type: 'job_application' | 'application_update' | 'new_post' | 'like' | 'comment' | 'sync_request' | 'mention' | 'message'
  title: string
  message: string
  actionUrl?: string
  metadata?: {
    postId?: string
    jobId?: string
    applicationId?: string
    fromUserId?: string
    fromUserName?: string
    fromUserAvatar?: string
  }
}

/**
 * Create a new notification
 */
export async function createNotification(params: CreateNotificationParams) {
  try {
    const response = await fetch('/api/notifications', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    })

    if (!response.ok) {
      throw new Error('Failed to create notification')
    }

    const data = await response.json()
    return data.notification
  } catch (error) {
    console.error('Error creating notification:', error)
    throw error
  }
}

/**
 * Helper functions for common notification types
 */
export const notificationHelpers = {
  // Job application notification
  jobApplication: (userId: string, jobTitle: string, applicantName: string, jobId: string) => {
    return createNotification({
      userId,
      type: 'job_application',
      title: 'New Job Application',
      message: `${applicantName} applied for ${jobTitle}`,
      actionUrl: `/dashboard?tab=jobs&jobId=${jobId}`,
      metadata: { jobId }
    })
  },

  // Application status update
  applicationUpdate: (userId: string, jobTitle: string, status: string, jobId: string, applicationId: string) => {
    return createNotification({
      userId,
      type: 'application_update',
      title: 'Application Update',
      message: `Your application for ${jobTitle} has been ${status}`,
      actionUrl: `/dashboard?tab=jobs&jobId=${jobId}&applicationId=${applicationId}`,
      metadata: { jobId, applicationId }
    })
  },

  // New post notification
  newPost: (userId: string, authorName: string, postId: string) => {
    return createNotification({
      userId,
      type: 'new_post',
      title: 'New Post',
      message: `${authorName} created a new post`,
      actionUrl: `/dashboard/post/${postId}`,
      metadata: { postId }
    })
  },

  // Like notification
  like: (userId: string, likerName: string, postId: string) => {
    return createNotification({
      userId,
      type: 'like',
      title: 'New Like',
      message: `${likerName} liked your post`,
      actionUrl: `/dashboard/post/${postId}`,
      metadata: { postId }
    })
  },

  // Comment notification
  comment: (userId: string, commenterName: string, postId: string) => {
    return createNotification({
      userId,
      type: 'comment',
      title: 'New Comment',
      message: `${commenterName} commented on your post`,
      actionUrl: `/dashboard/post/${postId}`,
      metadata: { postId }
    })
  },

  // Sync request notification
  syncRequest: (userId: string, requesterName: string, requesterId: string) => {
    return createNotification({
      userId,
      type: 'sync_request',
      title: 'Sync Request',
      message: `${requesterName} wants to sync with you`,
      actionUrl: `/dashboard?tab=profile&userId=${requesterId}`,
      metadata: { fromUserId: requesterId, fromUserName: requesterName }
    })
  },

  // Mention notification
  mention: (userId: string, mentionerName: string, postId: string) => {
    return createNotification({
      userId,
      type: 'mention',
      title: 'You were mentioned',
      message: `${mentionerName} mentioned you in a post`,
      actionUrl: `/dashboard/post/${postId}`,
      metadata: { postId }
    })
  },

  // Message notification
  message: (userId: string, senderName: string, chatId: string) => {
    return createNotification({
      userId,
      type: 'message',
      title: 'New Message',
      message: `${senderName} sent you a message`,
      actionUrl: `/dashboard?tab=chats&chatId=${chatId}`,
      metadata: { fromUserName: senderName }
    })
  },
}

