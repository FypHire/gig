'use client'

import React, { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Bell, X, Check, Trash2, ExternalLink } from 'lucide-react'
import { useNotifications } from '../../hooks/useNotifications'
import { useUser } from '../../contexts/UserContext'
import { useFirebaseMessaging } from '../../hooks/useFirebaseMessaging'
import { INotification } from '../../../models/Notification'

export default function NotificationBell() {
  const { user } = useUser()
  const userId = user?._id || user?.authId || null
  const [isOpen, setIsOpen] = useState(false)
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 })
  const buttonRef = useRef<HTMLButtonElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    refresh
  } = useNotifications({ userId, pollInterval: 5000 })

  // Set up Firebase Cloud Messaging for push notifications
  useFirebaseMessaging({
    userId,
    onNotification: (payload) => {
      console.log('Received push notification:', payload)
      // Refresh notifications when a push notification is received
      refresh()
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
      case 'job_application':
        return '💼'
      case 'application_update':
        return '📝'
      case 'new_post':
        return '📢'
      case 'like':
        return '❤️'
      case 'comment':
        return '💬'
      case 'sync_request':
        return '🔗'
      case 'mention':
        return '🔔'
      case 'message':
        return '✉️'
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
                  onClick={markAllAsRead}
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
                        <div className="flex items-center gap-2 mt-3">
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

