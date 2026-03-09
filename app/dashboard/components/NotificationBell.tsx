'use client'

import React, { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Bell, X, Check, Trash2, ExternalLink, UserCheck, UserX } from 'lucide-react'
import { useNotificationsStore } from '../../stores/notificationsStore'
import { useUserStore as useUser } from '../../stores/userStore'
import { useFirebaseMessaging } from '../../hooks/useFirebaseMessaging'
import { INotification } from '../../../models/Notification'
import { syncApi } from '../../utils/api'

export default function NotificationBell() {
  const { user } = useUser()
  const userId = user?._id || user?.authId || null
  const [isOpen, setIsOpen] = useState(false)
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 })
  const buttonRef = useRef<HTMLButtonElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const [syncActionLoading, setSyncActionLoading] = useState<string | null>(null)

  const {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    startPolling,
    stopPolling,
    fetchNotifications,
  } = useNotificationsStore()

  useEffect(() => {
    if (userId) {
      startPolling(userId, 5000)
    }
    return () => stopPolling()
  }, [userId])

  const handleSyncAction = async (notificationId: string, action: 'accept' | 'reject', fromUserId: string) => {
    if (!userId || syncActionLoading) return

    try {
      setSyncActionLoading(notificationId)
      
      if (action === 'accept') {
        await syncApi.acceptSync(fromUserId, userId)
      } else {
        await syncApi.rejectSync(fromUserId, userId)
      }

      // Mark notification as read and refresh
      await markAsRead(notificationId)
      await fetchNotifications(userId)
    } catch (error) {
      console.error('Failed to process sync action:', error)
      alert('Failed to process sync action. Please try again.')
    } finally {
      setSyncActionLoading(null)
    }
  }

  // Set up Firebase Cloud Messaging for push notifications
  useFirebaseMessaging({
    userId,
    onNotification: (payload) => {
      console.log('Received push notification:', payload)
      // Refresh notifications when a push notification is received
      if (userId) fetchNotifications(userId)
      // You can also show a toast notification here
    }
  })

  // Calculate dropdown position when opening
  useEffect(() => {
    if (isOpen && buttonRef.current) {
      const buttonRect = buttonRef.current.getBoundingClientRect()
      setDropdownPosition({
        top: buttonRect.bottom + 8, // 8px = mt-2
        left: buttonRect.right - 384, // 384px = w-96, align to right edge
      })
    }
  }, [isOpen])

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current && 
        !dropdownRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      // Use setTimeout to avoid immediate closure
      setTimeout(() => {
        document.addEventListener('mousedown', handleClickOutside)
      }, 0)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  // Format time ago
  const getTimeAgo = (date: Date | string) => {
    const now = new Date()
    const notificationDate = new Date(date)
    const diffInSeconds = Math.floor((now.getTime() - notificationDate.getTime()) / 1000)

    if (diffInSeconds < 60) return 'Just now'
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`
    return notificationDate.toLocaleDateString()
  }

  // Get notification icon based on type
  const getNotificationIcon = (type: string) => {
    switch (type) {
      // Common - Social Interactions
      case 'like':
        return '❤️'
      case 'comment':
        return '💬'
      case 'reply_to_comment':
        return '↩️'
      case 'mention':
        return '🔔'
      case 'repost_share':
        return '🔄'
      case 'tag_in_post':
        return '🏷️'
      case 'follow':
        return '➕'
      case 'follow_back':
        return '👥'
      case 'message':
        return '✉️'
      // Common - Profile & Network
      case 'profile_view':
        return '👁️'
      case 'follower_milestone':
        return '🎉'
      case 'post_milestone':
        return '⭐'
      // Common - System & Security
      case 'account_security':
        return '🔒'
      case 'password_changed':
        return '🔐'
      case 'email_verified':
        return '✅'
      case 'system_announcement':
        return '📢'
      // User - Job Applications
      case 'application_update':
        return '📝'
      case 'application_viewed':
        return '👀'
      case 'application_accepted':
        return '✅'
      case 'application_rejected':
        return '❌'
      case 'interview_scheduled':
        return '📅'
      case 'interview_reminder':
        return '⏰'
      case 'round_status_update':
        return '🔄'
      // User - Job Discovery
      case 'new_job_match':
        return '🎯'
      case 'similar_job_posted':
        return '🔍'
      case 'application_deadline_reminder':
        return '⏳'
      case 'job_saved':
        return '⭐'
      // User - Gig/Freelance
      case 'gig_application':
        return '💼'
      case 'gig_accepted':
        return '✅'
      case 'gig_completed':
        return '🎊'
      case 'gig_review':
        return '⭐'
      // User - Professional Growth
      case 'new_course_available':
        return '📚'
      case 'course_completed':
        return '🎓'
      case 'roadmap_milestone':
        return '🗺️'
      case 'quiz_passed':
        return '✅'
      case 'achievement_unlocked':
        return '🏆'
      case 'skill_gap_identified':
        return '💡'
      // User - Professional Network
      case 'endorsement':
        return '👍'
      case 'recommendation':
        return '📜'
      case 'professional_status_approved':
        return '✅'
      case 'professional_status_rejected':
        return '❌'
      // User - Engagement Reminders
      case 'profile_incomplete':
        return '📋'
      case 'inactive_reminder':
        return '💤'
      case 'weekly_digest':
        return '📊'
      // Organization - Job Management
      case 'job_application':
        return '💼'
      case 'new_applicant':
        return '👤'
      case 'application_withdrawn':
        return '↩️'
      case 'job_expiring_soon':
        return '⏰'
      case 'job_views_milestone':
        return '👁️'
      case 'job_application_milestone':
        return '📈'
      // Organization - Candidate Management
      case 'candidate_profile_updated':
        return '📝'
      case 'candidate_available':
        return '✅'
      case 'interview_confirmed':
        return '✅'
      case 'interview_rescheduled':
        return '🔄'
      case 'candidate_accepted_offer':
        return '🎉'
      case 'candidate_rejected_offer':
        return '❌'
      // Organization - Team & Organization
      case 'organization_invite_sent':
        return '📤'
      case 'organization_invite_accepted':
        return '✅'
      case 'organization_invite_rejected':
        return '❌'
      case 'team_member_added':
        return '➕'
      case 'team_member_left':
        return '👋'
      case 'role_changed':
        return '🔄'
      case 'organization_verified':
        return '✅'
      case 'organization_verification_rejected':
        return '❌'
      // Organization - Gig Management
      case 'gig_application_received':
        return '📥'
      case 'gig_proposal_submitted':
        return '📄'
      case 'gig_started':
        return '🚀'
      case 'gig_milestone_completed':
        return '✅'
      case 'gig_delivered':
        return '📦'
      // Organization - Content & Engagement
      case 'post_from_organization':
        return '📢'
      case 'organization_mentioned':
        return '🔔'
      case 'organization_followed':
        return '➕'
      case 'organization_page_views':
        return '👁️'
      // Organization - Analytics & Insights
      case 'weekly_hiring_report':
        return '📊'
      case 'candidate_pool_update':
        return '👥'
      case 'job_performance_report':
        return '📈'
      case 'competitor_alert':
        return '⚠️'
      // Legacy
      case 'new_post':
        return '📢'
      case 'sync_request':
        return '🔗'
      default:
        return '🔔'
    }
  }

  if (!userId) return null

  const dropdownJSX = isOpen ? (
    <div 
      ref={dropdownRef}
      className="fixed bg-white dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xl shadow-2xl z-[9999] max-h-[600px] flex flex-col"
      style={{
        width: '384px', // w-96 = 384px
        top: `${dropdownPosition.top}px`,
        left: `${Math.max(16, dropdownPosition.left)}px`, // Ensure it doesn't go off-screen
      }}
    >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border-light dark:border-border-dark">
            <h3 className="text-lg font-semibold text-text_primary-light dark:text-text_primary-dark">
              Notifications
            </h3>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={() => userId && markAllAsRead(userId)}
                  className="text-sm text-primary hover:underline"
                >
                  Mark all read
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-lg hover:bg-background-light dark:hover:bg-surface-dark"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Notifications List */}
          <div className="overflow-y-auto flex-1">
            {loading ? (
              <div className="p-8 text-center text-text_secondary-light dark:text-text_secondary-dark">
                Loading notifications...
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-8 text-center text-text_secondary-light dark:text-text_secondary-dark">
                <Bell size={48} className="mx-auto mb-2 opacity-50" />
                <p>No notifications yet</p>
              </div>
            ) : (
              <div className="divide-y divide-border-light dark:divide-border-dark">
                {notifications.map((notification) => (
                  <div
                    key={notification._id}
                    className={`p-4 hover:bg-background-light dark:hover:bg-surface-dark transition-colors ${
                      !notification.read ? 'bg-primary/5 dark:bg-primary/10' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {/* Icon */}
                      <div className="text-2xl flex-shrink-0">
                        {getNotificationIcon(notification.type)}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <h4 className="font-semibold text-text_primary-light dark:text-text_primary-dark text-sm">
                              {notification.title}
                            </h4>
                            <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark mt-1">
                              {notification.message}
                            </p>
                            <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark mt-1">
                              {getTimeAgo(notification.createdAt)}
                            </p>
                          </div>

                          {/* Unread indicator */}
                          {!notification.read && (
                            <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0 mt-1" />
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 mt-3 flex-wrap">
                          {/* Sync Request Accept/Reject Buttons */}
                          {notification.type === 'sync_request' && notification.metadata?.fromUserId && (
                            <>
                              <button
                                onClick={() => handleSyncAction(notification._id, 'accept', notification.metadata.fromUserId)}
                                disabled={syncActionLoading === notification._id}
                                className="text-xs bg-primary text-black px-3 py-1.5 rounded-md hover:bg-primary/90 flex items-center gap-1 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                {syncActionLoading === notification._id ? (
                                  <div className="w-3 h-3 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                                ) : (
                                  <>
                                    <UserCheck size={14} />
                                    Accept
                                  </>
                                )}
                              </button>
                              <button
                                onClick={() => handleSyncAction(notification._id, 'reject', notification.metadata.fromUserId)}
                                disabled={syncActionLoading === notification._id}
                                className="text-xs bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-3 py-1.5 rounded-md hover:bg-gray-300 dark:hover:bg-gray-600 flex items-center gap-1 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                <UserX size={14} />
                                Reject
                              </button>
                            </>
                          )}
                          
                          {!notification.read && (
                            <button
                              onClick={() => markAsRead(notification._id)}
                              className="text-xs text-primary hover:underline flex items-center gap-1"
                            >
                              <Check size={14} />
                              Mark read
                            </button>
                          )}
                          {notification.actionUrl && (
                            <a
                              href={notification.actionUrl}
                              className="text-xs text-primary hover:underline flex items-center gap-1"
                              onClick={() => {
                                if (!notification.read) {
                                  markAsRead(notification._id)
                                }
                              }}
                            >
                              <ExternalLink size={14} />
                              View
                            </a>
                          )}
                          <button
                            onClick={() => deleteNotification(notification._id)}
                            className="text-xs text-red-500 hover:underline flex items-center gap-1 ml-auto"
                          >
                            <Trash2 size={14} />
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
  ) : null

  return (
    <>
      <div className="relative">
        {/* Bell Icon Button */}
        <button
          ref={buttonRef}
          onClick={(e) => {
            e.stopPropagation()
            if (!isOpen && userId) {
              // Fetch fresh notifications when opening
              fetchNotifications(userId)
            }
            setIsOpen(!isOpen)
          }}
          className="relative p-2 rounded-lg hover:bg-background-light dark:hover:bg-surface-dark transition-colors"
          aria-label="Notifications"
        >
          <Bell 
            size={20} 
            className="text-text_primary-light dark:text-text_primary-dark" 
          />
          {unreadCount > 0 && (
            <span className="absolute top-0 right-0 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>
      </div>

      {/* Dropdown - Rendered via portal to escape sidebar overflow */}
      {typeof window !== 'undefined' && dropdownJSX && createPortal(
        dropdownJSX,
        document.body
      )}
    </>
  )
}

