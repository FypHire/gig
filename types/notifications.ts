/**
 * Comprehensive Notification Types Definition
 * 
 * This file contains all 77 notification types organized by category:
 * - Common (16 types) - Available to both Users & Organizations
 * - User Side (28 types) - For Job Seekers / Freelancers
 * - Organization Side (33 types) - For Recruiters / Organizations
 */

// ============================================================================
// COMMON NOTIFICATIONS (Both Users & Organizations)
// ============================================================================

export type CommonNotificationType =
  // Social Interactions
  | 'like'                    // when someone likes your post
  | 'comment'                 // when someone comments on your post
  | 'reply_to_comment'        // when someone replies to your comment
  | 'mention'                 // when someone mentions you (@username)
  | 'repost_share'            // when someone reposts your content
  | 'tag_in_post'             // when someone tags you in a post
  | 'follow'                  // when someone follows you
  | 'follow_back'             // when someone you followed follows you back
  | 'message'                 // when someone sends you a message
  // Profile & Network
  | 'profile_view'            // when someone views your profile
  | 'follower_milestone'      // when you reach X followers (100, 500, 1000)
  | 'post_milestone'          // when your post reaches X likes/views
  // System & Security
  | 'account_security'        // login from new device/location
  | 'password_changed'        // security notification
  | 'email_verified'          // when email is verified
  | 'system_announcement'     // important platform updates

// ============================================================================
// USER SIDE NOTIFICATIONS (Job Seekers / Freelancers)
// ============================================================================

export type UserNotificationType =
  // Job Applications
  | 'application_update'      // when your application status changes
  | 'application_viewed'      // when employer views your application
  | 'application_accepted'    // when you're shortlisted/accepted
  | 'application_rejected'    // when application is rejected
  | 'interview_scheduled'     // when interview round is scheduled
  | 'interview_reminder'      // 1 hour before interview
  | 'round_status_update'     // when you move to next interview round
  // Job Discovery
  | 'new_job_match'           // when a new job matches your skills (AI-powered)
  | 'similar_job_posted'      // when job similar to one you viewed is posted
  | 'application_deadline_reminder' // 24-48 hours before deadline
  | 'job_saved'               // reminder about saved jobs
  // Gig/Freelance (User as Service Provider)
  | 'gig_application'         // when someone applies for your gig
  | 'gig_accepted'            // when your gig application is accepted
  | 'gig_completed'           // when gig is marked as completed
  | 'gig_review'              // when someone reviews your gig work
  // Professional Growth
  | 'new_course_available'    // when new course matches interests
  | 'course_completed'        // when you complete a course
  | 'roadmap_milestone'       // when you complete a roadmap node
  | 'quiz_passed'             // when you pass a quiz
  | 'achievement_unlocked'    // gamification badges
  | 'skill_gap_identified'    // AI suggests courses based on applications
  // Professional Network
  | 'endorsement'             // when someone endorses your skills
  | 'recommendation'          // when someone writes you a recommendation
  | 'professional_status_approved'  // when verification is approved
  | 'professional_status_rejected'  // when verification is rejected
  // Engagement Reminders
  | 'profile_incomplete'      // reminder to complete profile
  | 'inactive_reminder'       // gentle nudge if not active (7-14 days)
  | 'weekly_digest'           // summary of activity

// ============================================================================
// ORGANIZATION/RECRUITER SIDE NOTIFICATIONS
// ============================================================================

export type OrganizationNotificationType =
  // Job Management
  | 'job_application'         // when someone applies for your job
  | 'new_applicant'           // when new candidate applies
  | 'application_withdrawn'   // when candidate withdraws application
  | 'job_expiring_soon'       // when your posted job is about to expire
  | 'job_views_milestone'     // when job reaches X views
  | 'job_application_milestone' // when job reaches X applications
  // Candidate Management
  | 'candidate_profile_updated' // when applicant updates their profile
  | 'candidate_available'     // when candidate you viewed becomes available
  | 'interview_confirmed'     // when candidate confirms interview
  | 'interview_rescheduled'   // when candidate requests reschedule
  | 'candidate_accepted_offer' // when candidate accepts your offer
  | 'candidate_rejected_offer' // when candidate rejects your offer
  // Team & Organization
  | 'organization_invite_sent' // when you invite someone
  | 'organization_invite_accepted' // when someone joins your org
  | 'organization_invite_rejected' // when invite is declined
  | 'team_member_added'       // when someone is added to team
  | 'team_member_left'        // when someone leaves team
  | 'role_changed'            // when team member's role changes
  | 'organization_verified'   // when organization gets verified
  | 'organization_verification_rejected' // when verification fails
  // Gig Management (Organization as Client)
  | 'gig_application_received' // when freelancer applies for gig
  | 'gig_proposal_submitted'  // when freelancer submits proposal
  | 'gig_started'             // when gig work begins
  | 'gig_milestone_completed' // when freelancer completes milestone
  | 'gig_delivered'           // when freelancer delivers final work
  // Content & Engagement
  | 'post_from_organization'  // when team member posts
  | 'organization_mentioned'  // when someone mentions your org
  | 'organization_followed'   // when someone follows your org
  | 'organization_page_views' // weekly summary of page views
  // Analytics & Insights
  | 'weekly_hiring_report'    // summary of applications, views, etc.
  | 'candidate_pool_update'   // when new matching candidates available
  | 'job_performance_report'  // how your job posts are performing
  | 'competitor_alert'        // when similar companies post jobs (optional)

// ============================================================================
// LEGACY NOTIFICATIONS (Keep for backward compatibility)
// ============================================================================

export type LegacyNotificationType =
  | 'new_post'                // when someone creates a new post (synced users)
  | 'sync_request'            // when someone wants to sync with you

// ============================================================================
// UNION TYPE - All Notification Types
// ============================================================================

export type NotificationType =
  | CommonNotificationType
  | UserNotificationType
  | OrganizationNotificationType
  | LegacyNotificationType

// ============================================================================
// NOTIFICATION CATEGORIES
// ============================================================================

export enum NotificationCategory {
  COMMON = 'common',
  USER = 'user',
  ORGANIZATION = 'organization',
  LEGACY = 'legacy'
}

export const NotificationTypeCategory: Record<NotificationType, NotificationCategory> = {
  // Common
  like: NotificationCategory.COMMON,
  comment: NotificationCategory.COMMON,
  reply_to_comment: NotificationCategory.COMMON,
  mention: NotificationCategory.COMMON,
  repost_share: NotificationCategory.COMMON,
  tag_in_post: NotificationCategory.COMMON,
  follow: NotificationCategory.COMMON,
  follow_back: NotificationCategory.COMMON,
  message: NotificationCategory.COMMON,
  profile_view: NotificationCategory.COMMON,
  follower_milestone: NotificationCategory.COMMON,
  post_milestone: NotificationCategory.COMMON,
  account_security: NotificationCategory.COMMON,
  password_changed: NotificationCategory.COMMON,
  email_verified: NotificationCategory.COMMON,
  system_announcement: NotificationCategory.COMMON,
  // User
  application_update: NotificationCategory.USER,
  application_viewed: NotificationCategory.USER,
  application_accepted: NotificationCategory.USER,
  application_rejected: NotificationCategory.USER,
  interview_scheduled: NotificationCategory.USER,
  interview_reminder: NotificationCategory.USER,
  round_status_update: NotificationCategory.USER,
  new_job_match: NotificationCategory.USER,
  similar_job_posted: NotificationCategory.USER,
  application_deadline_reminder: NotificationCategory.USER,
  job_saved: NotificationCategory.USER,
  gig_application: NotificationCategory.USER,
  gig_accepted: NotificationCategory.USER,
  gig_completed: NotificationCategory.USER,
  gig_review: NotificationCategory.USER,
  new_course_available: NotificationCategory.USER,
  course_completed: NotificationCategory.USER,
  roadmap_milestone: NotificationCategory.USER,
  quiz_passed: NotificationCategory.USER,
  achievement_unlocked: NotificationCategory.USER,
  skill_gap_identified: NotificationCategory.USER,
  endorsement: NotificationCategory.USER,
  recommendation: NotificationCategory.USER,
  professional_status_approved: NotificationCategory.USER,
  professional_status_rejected: NotificationCategory.USER,
  profile_incomplete: NotificationCategory.USER,
  inactive_reminder: NotificationCategory.USER,
  weekly_digest: NotificationCategory.USER,
  // Organization
  job_application: NotificationCategory.ORGANIZATION,
  new_applicant: NotificationCategory.ORGANIZATION,
  application_withdrawn: NotificationCategory.ORGANIZATION,
  job_expiring_soon: NotificationCategory.ORGANIZATION,
  job_views_milestone: NotificationCategory.ORGANIZATION,
  job_application_milestone: NotificationCategory.ORGANIZATION,
  candidate_profile_updated: NotificationCategory.ORGANIZATION,
  candidate_available: NotificationCategory.ORGANIZATION,
  interview_confirmed: NotificationCategory.ORGANIZATION,
  interview_rescheduled: NotificationCategory.ORGANIZATION,
  candidate_accepted_offer: NotificationCategory.ORGANIZATION,
  candidate_rejected_offer: NotificationCategory.ORGANIZATION,
  organization_invite_sent: NotificationCategory.ORGANIZATION,
  organization_invite_accepted: NotificationCategory.ORGANIZATION,
  organization_invite_rejected: NotificationCategory.ORGANIZATION,
  team_member_added: NotificationCategory.ORGANIZATION,
  team_member_left: NotificationCategory.ORGANIZATION,
  role_changed: NotificationCategory.ORGANIZATION,
  organization_verified: NotificationCategory.ORGANIZATION,
  organization_verification_rejected: NotificationCategory.ORGANIZATION,
  gig_application_received: NotificationCategory.ORGANIZATION,
  gig_proposal_submitted: NotificationCategory.ORGANIZATION,
  gig_started: NotificationCategory.ORGANIZATION,
  gig_milestone_completed: NotificationCategory.ORGANIZATION,
  gig_delivered: NotificationCategory.ORGANIZATION,
  post_from_organization: NotificationCategory.ORGANIZATION,
  organization_mentioned: NotificationCategory.ORGANIZATION,
  organization_followed: NotificationCategory.ORGANIZATION,
  organization_page_views: NotificationCategory.ORGANIZATION,
  weekly_hiring_report: NotificationCategory.ORGANIZATION,
  candidate_pool_update: NotificationCategory.ORGANIZATION,
  job_performance_report: NotificationCategory.ORGANIZATION,
  competitor_alert: NotificationCategory.ORGANIZATION,
  // Legacy
  new_post: NotificationCategory.LEGACY,
  sync_request: NotificationCategory.LEGACY,
}

// ============================================================================
// NOTIFICATION TYPE ARRAYS (for validation)
// ============================================================================

export const ALL_NOTIFICATION_TYPES: NotificationType[] = [
  // Common (16)
  'like',
  'comment',
  'reply_to_comment',
  'mention',
  'repost_share',
  'tag_in_post',
  'follow',
  'follow_back',
  'message',
  'profile_view',
  'follower_milestone',
  'post_milestone',
  'account_security',
  'password_changed',
  'email_verified',
  'system_announcement',
  // User (28)
  'application_update',
  'application_viewed',
  'application_accepted',
  'application_rejected',
  'interview_scheduled',
  'interview_reminder',
  'round_status_update',
  'new_job_match',
  'similar_job_posted',
  'application_deadline_reminder',
  'job_saved',
  'gig_application',
  'gig_accepted',
  'gig_completed',
  'gig_review',
  'new_course_available',
  'course_completed',
  'roadmap_milestone',
  'quiz_passed',
  'achievement_unlocked',
  'skill_gap_identified',
  'endorsement',
  'recommendation',
  'professional_status_approved',
  'professional_status_rejected',
  'profile_incomplete',
  'inactive_reminder',
  'weekly_digest',
  // Organization (33)
  'job_application',
  'new_applicant',
  'application_withdrawn',
  'job_expiring_soon',
  'job_views_milestone',
  'job_application_milestone',
  'candidate_profile_updated',
  'candidate_available',
  'interview_confirmed',
  'interview_rescheduled',
  'candidate_accepted_offer',
  'candidate_rejected_offer',
  'organization_invite_sent',
  'organization_invite_accepted',
  'organization_invite_rejected',
  'team_member_added',
  'team_member_left',
  'role_changed',
  'organization_verified',
  'organization_verification_rejected',
  'gig_application_received',
  'gig_proposal_submitted',
  'gig_started',
  'gig_milestone_completed',
  'gig_delivered',
  'post_from_organization',
  'organization_mentioned',
  'organization_followed',
  'organization_page_views',
  'weekly_hiring_report',
  'candidate_pool_update',
  'job_performance_report',
  'competitor_alert',
  // Legacy (2)
  'new_post',
  'sync_request',
]

export const COMMON_NOTIFICATION_TYPES: CommonNotificationType[] = [
  'like',
  'comment',
  'reply_to_comment',
  'mention',
  'repost_share',
  'tag_in_post',
  'follow',
  'follow_back',
  'message',
  'profile_view',
  'follower_milestone',
  'post_milestone',
  'account_security',
  'password_changed',
  'email_verified',
  'system_announcement',
]

export const USER_NOTIFICATION_TYPES: UserNotificationType[] = [
  'application_update',
  'application_viewed',
  'application_accepted',
  'application_rejected',
  'interview_scheduled',
  'interview_reminder',
  'round_status_update',
  'new_job_match',
  'similar_job_posted',
  'application_deadline_reminder',
  'job_saved',
  'gig_application',
  'gig_accepted',
  'gig_completed',
  'gig_review',
  'new_course_available',
  'course_completed',
  'roadmap_milestone',
  'quiz_passed',
  'achievement_unlocked',
  'skill_gap_identified',
  'endorsement',
  'recommendation',
  'professional_status_approved',
  'professional_status_rejected',
  'profile_incomplete',
  'inactive_reminder',
  'weekly_digest',
]

export const ORGANIZATION_NOTIFICATION_TYPES: OrganizationNotificationType[] = [
  'job_application',
  'new_applicant',
  'application_withdrawn',
  'job_expiring_soon',
  'job_views_milestone',
  'job_application_milestone',
  'candidate_profile_updated',
  'candidate_available',
  'interview_confirmed',
  'interview_rescheduled',
  'candidate_accepted_offer',
  'candidate_rejected_offer',
  'organization_invite_sent',
  'organization_invite_accepted',
  'organization_invite_rejected',
  'team_member_added',
  'team_member_left',
  'role_changed',
  'organization_verified',
  'organization_verification_rejected',
  'gig_application_received',
  'gig_proposal_submitted',
  'gig_started',
  'gig_milestone_completed',
  'gig_delivered',
  'post_from_organization',
  'organization_mentioned',
  'organization_followed',
  'organization_page_views',
  'weekly_hiring_report',
  'candidate_pool_update',
  'job_performance_report',
  'competitor_alert',
]

