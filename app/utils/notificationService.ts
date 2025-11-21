/**
 * Utility service for creating notifications
 * Use this to send notifications from anywhere in your app
 */

import { NotificationType } from '../../types/notifications'
import { INotificationMetadata } from '../../models/Notification'

interface CreateNotificationParams {
  userId: string
  type: NotificationType
  title: string
  message: string
  actionUrl?: string
  metadata?: INotificationMetadata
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

  // Reply to comment notification
  replyToComment: (userId: string, replierName: string, postId: string, commentId: string) => {
    return createNotification({
      userId,
      type: 'reply_to_comment',
      title: 'Reply to Comment',
      message: `${replierName} replied to your comment`,
      actionUrl: `/dashboard/post/${postId}?comment=${commentId}`,
      metadata: { postId, commentId, fromUserName: replierName }
    })
  },

  // Repost/Share notification
  repostShare: (userId: string, sharerName: string, postId: string) => {
    return createNotification({
      userId,
      type: 'repost_share',
      title: 'Post Shared',
      message: `${sharerName} reposted your content`,
      actionUrl: `/dashboard/post/${postId}`,
      metadata: { postId, fromUserName: sharerName }
    })
  },

  // Tag in post notification
  tagInPost: (userId: string, taggerName: string, postId: string) => {
    return createNotification({
      userId,
      type: 'tag_in_post',
      title: 'Tagged in Post',
      message: `${taggerName} tagged you in a post`,
      actionUrl: `/dashboard/post/${postId}`,
      metadata: { postId, fromUserName: taggerName }
    })
  },

  // Follow notification
  follow: (userId: string, followerName: string, followerId: string) => {
    return createNotification({
      userId,
      type: 'follow',
      title: 'New Follower',
      message: `${followerName} started following you`,
      actionUrl: `/dashboard?tab=profile&userId=${followerId}`,
      metadata: { fromUserId: followerId, fromUserName: followerName }
    })
  },

  // Follow back notification
  followBack: (userId: string, followerName: string, followerId: string) => {
    return createNotification({
      userId,
      type: 'follow_back',
      title: 'Follow Back',
      message: `${followerName} followed you back`,
      actionUrl: `/dashboard?tab=profile&userId=${followerId}`,
      metadata: { fromUserId: followerId, fromUserName: followerName }
    })
  },

  // Profile view notification
  profileView: (userId: string, viewerName: string, viewerId: string) => {
    return createNotification({
      userId,
      type: 'profile_view',
      title: 'Profile View',
      message: `${viewerName} viewed your profile`,
      actionUrl: `/dashboard?tab=profile&userId=${viewerId}`,
      metadata: { fromUserId: viewerId, fromUserName: viewerName }
    })
  },

  // Follower milestone notification
  followerMilestone: (userId: string, count: number) => {
    return createNotification({
      userId,
      type: 'follower_milestone',
      title: 'Follower Milestone',
      message: `Congratulations! You've reached ${count} followers`,
      actionUrl: `/dashboard?tab=profile`,
      metadata: { followerCount: count, milestoneValue: count }
    })
  },

  // Post milestone notification
  postMilestone: (userId: string, postId: string, milestoneType: 'likes' | 'views', count: number) => {
    return createNotification({
      userId,
      type: 'post_milestone',
      title: 'Post Milestone',
      message: `Your post reached ${count} ${milestoneType}!`,
      actionUrl: `/dashboard/post/${postId}`,
      metadata: { postId, milestoneValue: count, value: milestoneType }
    })
  },

  // Account security notification
  accountSecurity: (userId: string, deviceInfo: string, location?: string) => {
    return createNotification({
      userId,
      type: 'account_security',
      title: 'New Login Detected',
      message: `Your account was accessed from ${deviceInfo}${location ? ` in ${location}` : ''}`,
      actionUrl: `/dashboard?tab=settings&section=security`,
      metadata: { deviceInfo, location }
    })
  },

  // Password changed notification
  passwordChanged: (userId: string) => {
    return createNotification({
      userId,
      type: 'password_changed',
      title: 'Password Changed',
      message: 'Your password has been successfully changed',
      actionUrl: `/dashboard?tab=settings&section=security`,
      metadata: {}
    })
  },

  // Email verified notification
  emailVerified: (userId: string) => {
    return createNotification({
      userId,
      type: 'email_verified',
      title: 'Email Verified',
      message: 'Your email address has been verified successfully',
      actionUrl: `/dashboard?tab=settings`,
      metadata: {}
    })
  },

  // System announcement notification
  systemAnnouncement: (userId: string, announcement: string, actionUrl?: string) => {
    return createNotification({
      userId,
      type: 'system_announcement',
      title: 'System Announcement',
      message: announcement,
      actionUrl: actionUrl || `/dashboard`,
      metadata: {}
    })
  },

  // ============================================================================
  // USER SIDE NOTIFICATIONS
  // ============================================================================

  // Application viewed notification
  applicationViewed: (userId: string, jobTitle: string, jobId: string, applicationId: string) => {
    return createNotification({
      userId,
      type: 'application_viewed',
      title: 'Application Viewed',
      message: `Your application for ${jobTitle} has been viewed`,
      actionUrl: `/dashboard?tab=jobs&jobId=${jobId}&applicationId=${applicationId}`,
      metadata: { jobId, applicationId }
    })
  },

  // Application accepted notification
  applicationAccepted: (userId: string, jobTitle: string, jobId: string, applicationId: string) => {
    return createNotification({
      userId,
      type: 'application_accepted',
      title: 'Application Accepted',
      message: `Congratulations! Your application for ${jobTitle} has been accepted`,
      actionUrl: `/dashboard?tab=jobs&jobId=${jobId}&applicationId=${applicationId}`,
      metadata: { jobId, applicationId, status: 'accepted' }
    })
  },

  // Application rejected notification
  applicationRejected: (userId: string, jobTitle: string, jobId: string, applicationId: string) => {
    return createNotification({
      userId,
      type: 'application_rejected',
      title: 'Application Update',
      message: `Your application for ${jobTitle} was not selected`,
      actionUrl: `/dashboard?tab=jobs&jobId=${jobId}&applicationId=${applicationId}`,
      metadata: { jobId, applicationId, status: 'rejected' }
    })
  },

  // Interview scheduled notification
  interviewScheduled: (userId: string, jobTitle: string, jobId: string, interviewDate: string, roundNumber?: number) => {
    return createNotification({
      userId,
      type: 'interview_scheduled',
      title: 'Interview Scheduled',
      message: `Interview scheduled for ${jobTitle} on ${interviewDate}${roundNumber ? ` (Round ${roundNumber})` : ''}`,
      actionUrl: `/dashboard?tab=jobs&jobId=${jobId}`,
      metadata: { jobId, interviewId: '', roundNumber, value: interviewDate }
    })
  },

  // Interview reminder notification
  interviewReminder: (userId: string, jobTitle: string, jobId: string, interviewDate: string, roundNumber?: number) => {
    return createNotification({
      userId,
      type: 'interview_reminder',
      title: 'Interview Reminder',
      message: `Your interview for ${jobTitle} is in 1 hour${roundNumber ? ` (Round ${roundNumber})` : ''}`,
      actionUrl: `/dashboard?tab=jobs&jobId=${jobId}`,
      metadata: { jobId, interviewId: '', roundNumber, value: interviewDate }
    })
  },

  // Round status update notification
  roundStatusUpdate: (userId: string, jobTitle: string, jobId: string, roundNumber: number, status: string) => {
    return createNotification({
      userId,
      type: 'round_status_update',
      title: 'Interview Round Update',
      message: `Round ${roundNumber} for ${jobTitle}: ${status}`,
      actionUrl: `/dashboard?tab=jobs&jobId=${jobId}`,
      metadata: { jobId, roundNumber, status }
    })
  },

  // New job match notification
  newJobMatch: (userId: string, jobTitle: string, jobId: string, matchScore?: number) => {
    return createNotification({
      userId,
      type: 'new_job_match',
      title: 'New Job Match',
      message: `A new job matches your skills: ${jobTitle}${matchScore ? ` (${matchScore}% match)` : ''}`,
      actionUrl: `/dashboard?tab=jobs&jobId=${jobId}`,
      metadata: { jobId, value: matchScore }
    })
  },

  // Similar job posted notification
  similarJobPosted: (userId: string, jobTitle: string, jobId: string) => {
    return createNotification({
      userId,
      type: 'similar_job_posted',
      title: 'Similar Job Posted',
      message: `A job similar to one you viewed: ${jobTitle}`,
      actionUrl: `/dashboard?tab=jobs&jobId=${jobId}`,
      metadata: { jobId }
    })
  },

  // Application deadline reminder notification
  applicationDeadlineReminder: (userId: string, jobTitle: string, jobId: string, deadline: string) => {
    return createNotification({
      userId,
      type: 'application_deadline_reminder',
      title: 'Application Deadline Soon',
      message: `Application deadline for ${jobTitle} is approaching: ${deadline}`,
      actionUrl: `/dashboard?tab=jobs&jobId=${jobId}`,
      metadata: { jobId, value: deadline }
    })
  },

  // Job saved reminder notification
  jobSaved: (userId: string, jobTitle: string, jobId: string) => {
    return createNotification({
      userId,
      type: 'job_saved',
      title: 'Saved Job Reminder',
      message: `Don't forget about the saved job: ${jobTitle}`,
      actionUrl: `/dashboard?tab=jobs&jobId=${jobId}`,
      metadata: { jobId }
    })
  },

  // Gig application notification (user as service provider)
  gigApplication: (userId: string, gigTitle: string, gigId: string, applicantName: string) => {
    return createNotification({
      userId,
      type: 'gig_application',
      title: 'Gig Application',
      message: `${applicantName} applied for your gig: ${gigTitle}`,
      actionUrl: `/dashboard?tab=gigs&gigId=${gigId}`,
      metadata: { gigId, gigTitle, fromUserName: applicantName }
    })
  },

  // Gig accepted notification
  gigAccepted: (userId: string, gigTitle: string, gigId: string) => {
    return createNotification({
      userId,
      type: 'gig_accepted',
      title: 'Gig Accepted',
      message: `Your application for ${gigTitle} has been accepted`,
      actionUrl: `/dashboard?tab=gigs&gigId=${gigId}`,
      metadata: { gigId, gigTitle, status: 'accepted' }
    })
  },

  // Gig completed notification
  gigCompleted: (userId: string, gigTitle: string, gigId: string) => {
    return createNotification({
      userId,
      type: 'gig_completed',
      title: 'Gig Completed',
      message: `The gig ${gigTitle} has been marked as completed`,
      actionUrl: `/dashboard?tab=gigs&gigId=${gigId}`,
      metadata: { gigId, gigTitle, status: 'completed' }
    })
  },

  // Gig review notification
  gigReview: (userId: string, gigTitle: string, gigId: string, reviewerName: string, rating?: number) => {
    return createNotification({
      userId,
      type: 'gig_review',
      title: 'Gig Review',
      message: `${reviewerName} reviewed your work on ${gigTitle}${rating ? ` (${rating}/5)` : ''}`,
      actionUrl: `/dashboard?tab=gigs&gigId=${gigId}`,
      metadata: { gigId, gigTitle, fromUserName: reviewerName, value: rating }
    })
  },

  // New course available notification
  newCourseAvailable: (userId: string, courseName: string, courseId: string) => {
    return createNotification({
      userId,
      type: 'new_course_available',
      title: 'New Course Available',
      message: `A new course matches your interests: ${courseName}`,
      actionUrl: `/dashboard?tab=courses&courseId=${courseId}`,
      metadata: { courseId, courseName }
    })
  },

  // Course completed notification
  courseCompleted: (userId: string, courseName: string, courseId: string) => {
    return createNotification({
      userId,
      type: 'course_completed',
      title: 'Course Completed',
      message: `Congratulations! You completed ${courseName}`,
      actionUrl: `/dashboard?tab=courses&courseId=${courseId}`,
      metadata: { courseId, courseName }
    })
  },

  // Roadmap milestone notification
  roadmapMilestone: (userId: string, nodeName: string, roadmapNodeId: string) => {
    return createNotification({
      userId,
      type: 'roadmap_milestone',
      title: 'Roadmap Milestone',
      message: `You completed the roadmap node: ${nodeName}`,
      actionUrl: `/dashboard?tab=roadmap&nodeId=${roadmapNodeId}`,
      metadata: { roadmapNodeId, value: nodeName }
    })
  },

  // Quiz passed notification
  quizPassed: (userId: string, quizName: string, quizId: string, score?: number) => {
    return createNotification({
      userId,
      type: 'quiz_passed',
      title: 'Quiz Passed',
      message: `You passed ${quizName}${score ? ` with ${score}%` : ''}`,
      actionUrl: `/dashboard?tab=courses&quizId=${quizId}`,
      metadata: { quizId, value: score }
    })
  },

  // Achievement unlocked notification
  achievementUnlocked: (userId: string, achievementName: string, achievementId: string) => {
    return createNotification({
      userId,
      type: 'achievement_unlocked',
      title: 'Achievement Unlocked',
      message: `You unlocked the achievement: ${achievementName}`,
      actionUrl: `/dashboard?tab=profile&section=achievements`,
      metadata: { achievementId, value: achievementName }
    })
  },

  // Skill gap identified notification
  skillGapIdentified: (userId: string, skillName: string, courseName?: string, courseId?: string) => {
    return createNotification({
      userId,
      type: 'skill_gap_identified',
      title: 'Skill Gap Identified',
      message: `Based on your applications, consider learning: ${skillName}${courseName ? ` - Check out ${courseName}` : ''}`,
      actionUrl: courseId ? `/dashboard?tab=courses&courseId=${courseId}` : `/dashboard?tab=courses`,
      metadata: { courseId, courseName, value: skillName }
    })
  },

  // Endorsement notification
  endorsement: (userId: string, endorserName: string, skillName: string, endorserId: string) => {
    return createNotification({
      userId,
      type: 'endorsement',
      title: 'Skill Endorsed',
      message: `${endorserName} endorsed your ${skillName} skill`,
      actionUrl: `/dashboard?tab=profile&userId=${endorserId}`,
      metadata: { fromUserId: endorserId, fromUserName: endorserName, value: skillName }
    })
  },

  // Recommendation notification
  recommendation: (userId: string, recommenderName: string, recommenderId: string) => {
    return createNotification({
      userId,
      type: 'recommendation',
      title: 'New Recommendation',
      message: `${recommenderName} wrote you a recommendation`,
      actionUrl: `/dashboard?tab=profile&userId=${recommenderId}`,
      metadata: { fromUserId: recommenderId, fromUserName: recommenderName }
    })
  },

  // Professional status approved notification
  professionalStatusApproved: (userId: string, statusType: string) => {
    return createNotification({
      userId,
      type: 'professional_status_approved',
      title: 'Verification Approved',
      message: `Your ${statusType} verification has been approved`,
      actionUrl: `/dashboard?tab=profile&section=verification`,
      metadata: { status: 'approved', value: statusType }
    })
  },

  // Professional status rejected notification
  professionalStatusRejected: (userId: string, statusType: string, reason?: string) => {
    return createNotification({
      userId,
      type: 'professional_status_rejected',
      title: 'Verification Rejected',
      message: `Your ${statusType} verification was rejected${reason ? `: ${reason}` : ''}`,
      actionUrl: `/dashboard?tab=profile&section=verification`,
      metadata: { status: 'rejected', value: statusType }
    })
  },

  // Profile incomplete reminder notification
  profileIncomplete: (userId: string, missingFields: string[]) => {
    return createNotification({
      userId,
      type: 'profile_incomplete',
      title: 'Complete Your Profile',
      message: `Your profile is ${100 - missingFields.length * 10}% complete. Add: ${missingFields.join(', ')}`,
      actionUrl: `/dashboard?tab=profile&section=edit`,
      metadata: { value: missingFields.join(',') }
    })
  },

  // Inactive reminder notification
  inactiveReminder: (userId: string, daysInactive: number) => {
    return createNotification({
      userId,
      type: 'inactive_reminder',
      title: 'We Miss You!',
      message: `You haven't been active for ${daysInactive} days. Check out new opportunities!`,
      actionUrl: `/dashboard?tab=jobs`,
      metadata: { value: daysInactive }
    })
  },

  // Weekly digest notification
  weeklyDigest: (userId: string, summary: string) => {
    return createNotification({
      userId,
      type: 'weekly_digest',
      title: 'Weekly Activity Summary',
      message: summary,
      actionUrl: `/dashboard?tab=activity`,
      metadata: { value: summary }
    })
  },

  // ============================================================================
  // ORGANIZATION SIDE NOTIFICATIONS
  // ============================================================================

  // New applicant notification
  newApplicant: (userId: string, applicantName: string, jobTitle: string, jobId: string, applicationId: string) => {
    return createNotification({
      userId,
      type: 'new_applicant',
      title: 'New Applicant',
      message: `${applicantName} applied for ${jobTitle}`,
      actionUrl: `/dashboard?tab=jobs&jobId=${jobId}&applicationId=${applicationId}`,
      metadata: { jobId, applicationId, fromUserName: applicantName }
    })
  },

  // Application withdrawn notification
  applicationWithdrawn: (userId: string, applicantName: string, jobTitle: string, jobId: string, applicationId: string) => {
    return createNotification({
      userId,
      type: 'application_withdrawn',
      title: 'Application Withdrawn',
      message: `${applicantName} withdrew their application for ${jobTitle}`,
      actionUrl: `/dashboard?tab=jobs&jobId=${jobId}`,
      metadata: { jobId, applicationId, fromUserName: applicantName, status: 'withdrawn' }
    })
  },

  // Job expiring soon notification
  jobExpiringSoon: (userId: string, jobTitle: string, jobId: string, daysLeft: number) => {
    return createNotification({
      userId,
      type: 'job_expiring_soon',
      title: 'Job Expiring Soon',
      message: `Your job posting "${jobTitle}" expires in ${daysLeft} day${daysLeft !== 1 ? 's' : ''}`,
      actionUrl: `/dashboard?tab=jobs&jobId=${jobId}`,
      metadata: { jobId, value: daysLeft }
    })
  },

  // Job views milestone notification
  jobViewsMilestone: (userId: string, jobTitle: string, jobId: string, viewCount: number) => {
    return createNotification({
      userId,
      type: 'job_views_milestone',
      title: 'Job Views Milestone',
      message: `Your job "${jobTitle}" reached ${viewCount} views!`,
      actionUrl: `/dashboard?tab=jobs&jobId=${jobId}`,
      metadata: { jobId, milestoneValue: viewCount }
    })
  },

  // Job application milestone notification
  jobApplicationMilestone: (userId: string, jobTitle: string, jobId: string, applicationCount: number) => {
    return createNotification({
      userId,
      type: 'job_application_milestone',
      title: 'Application Milestone',
      message: `Your job "${jobTitle}" reached ${applicationCount} applications!`,
      actionUrl: `/dashboard?tab=jobs&jobId=${jobId}`,
      metadata: { jobId, milestoneValue: applicationCount }
    })
  },

  // Candidate profile updated notification
  candidateProfileUpdated: (userId: string, candidateName: string, candidateId: string) => {
    return createNotification({
      userId,
      type: 'candidate_profile_updated',
      title: 'Candidate Profile Updated',
      message: `${candidateName} updated their profile`,
      actionUrl: `/dashboard?tab=candidates&candidateId=${candidateId}`,
      metadata: { fromUserId: candidateId, fromUserName: candidateName }
    })
  },

  // Candidate available notification
  candidateAvailable: (userId: string, candidateName: string, candidateId: string) => {
    return createNotification({
      userId,
      type: 'candidate_available',
      title: 'Candidate Available',
      message: `${candidateName} is now available for new opportunities`,
      actionUrl: `/dashboard?tab=candidates&candidateId=${candidateId}`,
      metadata: { fromUserId: candidateId, fromUserName: candidateName }
    })
  },

  // Interview confirmed notification
  interviewConfirmed: (userId: string, candidateName: string, jobTitle: string, jobId: string, interviewDate: string) => {
    return createNotification({
      userId,
      type: 'interview_confirmed',
      title: 'Interview Confirmed',
      message: `${candidateName} confirmed the interview for ${jobTitle} on ${interviewDate}`,
      actionUrl: `/dashboard?tab=jobs&jobId=${jobId}`,
      metadata: { jobId, value: interviewDate, fromUserName: candidateName }
    })
  },

  // Interview rescheduled notification
  interviewRescheduled: (userId: string, candidateName: string, jobTitle: string, jobId: string, newDate: string) => {
    return createNotification({
      userId,
      type: 'interview_rescheduled',
      title: 'Interview Rescheduled',
      message: `${candidateName} requested to reschedule interview for ${jobTitle} to ${newDate}`,
      actionUrl: `/dashboard?tab=jobs&jobId=${jobId}`,
      metadata: { jobId, value: newDate, fromUserName: candidateName }
    })
  },

  // Candidate accepted offer notification
  candidateAcceptedOffer: (userId: string, candidateName: string, jobTitle: string, jobId: string) => {
    return createNotification({
      userId,
      type: 'candidate_accepted_offer',
      title: 'Offer Accepted',
      message: `${candidateName} accepted your offer for ${jobTitle}`,
      actionUrl: `/dashboard?tab=jobs&jobId=${jobId}`,
      metadata: { jobId, fromUserName: candidateName, status: 'accepted' }
    })
  },

  // Candidate rejected offer notification
  candidateRejectedOffer: (userId: string, candidateName: string, jobTitle: string, jobId: string) => {
    return createNotification({
      userId,
      type: 'candidate_rejected_offer',
      title: 'Offer Rejected',
      message: `${candidateName} declined your offer for ${jobTitle}`,
      actionUrl: `/dashboard?tab=jobs&jobId=${jobId}`,
      metadata: { jobId, fromUserName: candidateName, status: 'rejected' }
    })
  },

  // Organization invite sent notification
  organizationInviteSent: (userId: string, inviteeName: string, organizationName: string) => {
    return createNotification({
      userId,
      type: 'organization_invite_sent',
      title: 'Invite Sent',
      message: `You sent an invite to ${inviteeName} to join ${organizationName}`,
      actionUrl: `/dashboard?tab=organization&section=team`,
      metadata: { fromUserName: inviteeName, organizationName }
    })
  },

  // Organization invite accepted notification
  organizationInviteAccepted: (userId: string, memberName: string, organizationName: string, memberId: string) => {
    return createNotification({
      userId,
      type: 'organization_invite_accepted',
      title: 'Member Joined',
      message: `${memberName} accepted your invite and joined ${organizationName}`,
      actionUrl: `/dashboard?tab=organization&section=team&memberId=${memberId}`,
      metadata: { fromUserId: memberId, fromUserName: memberName, organizationName, status: 'accepted' }
    })
  },

  // Organization invite rejected notification
  organizationInviteRejected: (userId: string, inviteeName: string, organizationName: string) => {
    return createNotification({
      userId,
      type: 'organization_invite_rejected',
      title: 'Invite Declined',
      message: `${inviteeName} declined your invite to join ${organizationName}`,
      actionUrl: `/dashboard?tab=organization&section=team`,
      metadata: { fromUserName: inviteeName, organizationName, status: 'rejected' }
    })
  },

  // Team member added notification
  teamMemberAdded: (userId: string, memberName: string, organizationName: string, memberId: string) => {
    return createNotification({
      userId,
      type: 'team_member_added',
      title: 'Team Member Added',
      message: `${memberName} was added to ${organizationName}`,
      actionUrl: `/dashboard?tab=organization&section=team&memberId=${memberId}`,
      metadata: { fromUserId: memberId, fromUserName: memberName, organizationName }
    })
  },

  // Team member left notification
  teamMemberLeft: (userId: string, memberName: string, organizationName: string) => {
    return createNotification({
      userId,
      type: 'team_member_left',
      title: 'Team Member Left',
      message: `${memberName} left ${organizationName}`,
      actionUrl: `/dashboard?tab=organization&section=team`,
      metadata: { fromUserName: memberName, organizationName }
    })
  },

  // Role changed notification
  roleChanged: (userId: string, memberName: string, newRole: string, organizationName: string, memberId: string) => {
    return createNotification({
      userId,
      type: 'role_changed',
      title: 'Role Changed',
      message: `${memberName}'s role in ${organizationName} changed to ${newRole}`,
      actionUrl: `/dashboard?tab=organization&section=team&memberId=${memberId}`,
      metadata: { fromUserId: memberId, fromUserName: memberName, organizationName, value: newRole }
    })
  },

  // Organization verified notification
  organizationVerified: (userId: string, organizationName: string, organizationId: string) => {
    return createNotification({
      userId,
      type: 'organization_verified',
      title: 'Organization Verified',
      message: `${organizationName} has been verified`,
      actionUrl: `/dashboard?tab=organization&section=verification`,
      metadata: { organizationId, organizationName, status: 'verified' }
    })
  },

  // Organization verification rejected notification
  organizationVerificationRejected: (userId: string, organizationName: string, organizationId: string, reason?: string) => {
    return createNotification({
      userId,
      type: 'organization_verification_rejected',
      title: 'Verification Rejected',
      message: `${organizationName} verification was rejected${reason ? `: ${reason}` : ''}`,
      actionUrl: `/dashboard?tab=organization&section=verification`,
      metadata: { organizationId, organizationName, status: 'rejected' }
    })
  },

  // Gig application received notification (organization as client)
  gigApplicationReceived: (userId: string, freelancerName: string, gigTitle: string, gigId: string) => {
    return createNotification({
      userId,
      type: 'gig_application_received',
      title: 'Gig Application Received',
      message: `${freelancerName} applied for your gig: ${gigTitle}`,
      actionUrl: `/dashboard?tab=gigs&gigId=${gigId}`,
      metadata: { gigId, gigTitle, fromUserName: freelancerName }
    })
  },

  // Gig proposal submitted notification
  gigProposalSubmitted: (userId: string, freelancerName: string, gigTitle: string, gigId: string) => {
    return createNotification({
      userId,
      type: 'gig_proposal_submitted',
      title: 'Gig Proposal Submitted',
      message: `${freelancerName} submitted a proposal for ${gigTitle}`,
      actionUrl: `/dashboard?tab=gigs&gigId=${gigId}`,
      metadata: { gigId, gigTitle, fromUserName: freelancerName }
    })
  },

  // Gig started notification
  gigStarted: (userId: string, freelancerName: string, gigTitle: string, gigId: string) => {
    return createNotification({
      userId,
      type: 'gig_started',
      title: 'Gig Started',
      message: `${freelancerName} started working on ${gigTitle}`,
      actionUrl: `/dashboard?tab=gigs&gigId=${gigId}`,
      metadata: { gigId, gigTitle, fromUserName: freelancerName, status: 'started' }
    })
  },

  // Gig milestone completed notification
  gigMilestoneCompleted: (userId: string, freelancerName: string, gigTitle: string, gigId: string, milestoneName: string) => {
    return createNotification({
      userId,
      type: 'gig_milestone_completed',
      title: 'Milestone Completed',
      message: `${freelancerName} completed milestone "${milestoneName}" for ${gigTitle}`,
      actionUrl: `/dashboard?tab=gigs&gigId=${gigId}`,
      metadata: { gigId, gigTitle, fromUserName: freelancerName, milestoneId: '', value: milestoneName }
    })
  },

  // Gig delivered notification
  gigDelivered: (userId: string, freelancerName: string, gigTitle: string, gigId: string) => {
    return createNotification({
      userId,
      type: 'gig_delivered',
      title: 'Gig Delivered',
      message: `${freelancerName} delivered the final work for ${gigTitle}`,
      actionUrl: `/dashboard?tab=gigs&gigId=${gigId}`,
      metadata: { gigId, gigTitle, fromUserName: freelancerName, status: 'delivered' }
    })
  },

  // Post from organization notification
  postFromOrganization: (userId: string, memberName: string, organizationName: string, postId: string) => {
    return createNotification({
      userId,
      type: 'post_from_organization',
      title: 'Team Post',
      message: `${memberName} posted on behalf of ${organizationName}`,
      actionUrl: `/dashboard/post/${postId}`,
      metadata: { postId, fromUserName: memberName, organizationName }
    })
  },

  // Organization mentioned notification
  organizationMentioned: (userId: string, mentionerName: string, organizationName: string, postId: string) => {
    return createNotification({
      userId,
      type: 'organization_mentioned',
      title: 'Organization Mentioned',
      message: `${mentionerName} mentioned ${organizationName} in a post`,
      actionUrl: `/dashboard/post/${postId}`,
      metadata: { postId, fromUserName: mentionerName, organizationName }
    })
  },

  // Organization followed notification
  organizationFollowed: (userId: string, followerName: string, organizationName: string, followerId: string) => {
    return createNotification({
      userId,
      type: 'organization_followed',
      title: 'New Follower',
      message: `${followerName} started following ${organizationName}`,
      actionUrl: `/dashboard?tab=organization&section=followers`,
      metadata: { fromUserId: followerId, fromUserName: followerName, organizationName }
    })
  },

  // Organization page views notification
  organizationPageViews: (userId: string, organizationName: string, viewCount: number) => {
    return createNotification({
      userId,
      type: 'organization_page_views',
      title: 'Page Views Summary',
      message: `${organizationName} page received ${viewCount} views this week`,
      actionUrl: `/dashboard?tab=organization&section=analytics`,
      metadata: { organizationName, milestoneValue: viewCount }
    })
  },

  // Weekly hiring report notification
  weeklyHiringReport: (userId: string, organizationName: string, reportSummary: string) => {
    return createNotification({
      userId,
      type: 'weekly_hiring_report',
      title: 'Weekly Hiring Report',
      message: reportSummary,
      actionUrl: `/dashboard?tab=organization&section=reports`,
      metadata: { organizationName, value: reportSummary }
    })
  },

  // Candidate pool update notification
  candidatePoolUpdate: (userId: string, organizationName: string, newCandidatesCount: number) => {
    return createNotification({
      userId,
      type: 'candidate_pool_update',
      title: 'New Candidates Available',
      message: `${newCandidatesCount} new matching candidates available for ${organizationName}`,
      actionUrl: `/dashboard?tab=candidates`,
      metadata: { organizationName, milestoneValue: newCandidatesCount }
    })
  },

  // Job performance report notification
  jobPerformanceReport: (userId: string, jobTitle: string, jobId: string, performanceSummary: string) => {
    return createNotification({
      userId,
      type: 'job_performance_report',
      title: 'Job Performance Report',
      message: `Performance update for "${jobTitle}": ${performanceSummary}`,
      actionUrl: `/dashboard?tab=jobs&jobId=${jobId}&section=analytics`,
      metadata: { jobId, value: performanceSummary }
    })
  },

  // Competitor alert notification
  competitorAlert: (userId: string, competitorName: string, jobTitle: string) => {
    return createNotification({
      userId,
      type: 'competitor_alert',
      title: 'Competitor Activity',
      message: `${competitorName} posted a similar job: ${jobTitle}`,
      actionUrl: `/dashboard?tab=jobs`,
      metadata: { fromUserName: competitorName, value: jobTitle }
    })
  },
}

