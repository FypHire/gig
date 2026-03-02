'use client'

import React, { useState } from 'react'
import { X, Moon, Sun, Bell, User, Check, Trash2, ExternalLink, Mail, UserCircle } from 'lucide-react'
import { useNotifications } from '../../hooks/useNotifications'
import { useUser } from '../../contexts/UserContext'
import { useAuthInfo, useRedirectFunctions } from '@propelauth/react'
import { INotification } from '../../../models/Notification'

interface SettingsModalProps {
  isOpen: boolean
  onClose: () => void
  isDarkMode: boolean
  setIsDarkMode: (isDark: boolean) => void
}

type SettingsSection = 'theme' | 'notifications' | 'account'

export default function SettingsModal({ isOpen, onClose, isDarkMode, setIsDarkMode }: SettingsModalProps) {
  const { user } = useUser()
  const authInfo = useAuthInfo()
  const { redirectToAccountPage, redirectToLoginPage } = useRedirectFunctions()
  const userId = user?._id || user?.authId || null
  const [activeSection, setActiveSection] = useState<SettingsSection>('theme')
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [ownedOrgs, setOwnedOrgs] = useState<{ _id: string; name: string }[]>([])
  const [showOwnedOrgsWarning, setShowOwnedOrgsWarning] = useState(false)

  const {
    notifications,
    unreadCount,
    loading: notificationsLoading,
    markAsRead,
    markAllAsRead,
    deleteNotification
  } = useNotifications({ userId, pollInterval: 5000, enabled: activeSection === 'notifications' })

  if (!isOpen) return null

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
      case 'job_application': return '💼'
      case 'application_update': return '📝'
      case 'new_post': return '📢'
      case 'like': return '❤️'
      case 'comment': return '💬'
      case 'sync_request': return '🔗'
      case 'mention': return '🔔'
      case 'message': return '✉️'
      default: return '🔔'
    }
  }

  // Handle account deletion
  const handleDeleteAccount = async () => {
    if (!user) return

    // First check if user owns any organizations
    try {
      const orgRes = await fetch(`/api/organizations?ownerId=${user._id}`)
      if (orgRes.ok) {
        const orgData = await orgRes.json()
        const owned = (orgData.organizations || []).filter(
          (org: any) => org.ownerId?.toString() === user._id?.toString()
        )
        if (owned.length > 0) {
          setOwnedOrgs(owned.map((o: any) => ({ _id: o._id, name: o.name })))
          setShowOwnedOrgsWarning(true)
          return
        }
      }
    } catch (e) {
      // If org check fails, proceed with deletion (non-blocking)
      console.warn('Could not check org ownership before deletion:', e)
    }

    await performDelete()
  }

  const performDelete = async () => {
    setIsDeleting(true)
    try {
      // First delete from MongoDB
      const response = await fetch(`/api/users/${user!._id}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error('Failed to delete user from database')
      }

      // Then redirect to Propel Auth account deletion
      // Propel Auth handles account deletion through their dashboard
      redirectToAccountPage()
    } catch (error) {
      console.error('Error deleting account:', error)
      alert('Failed to delete account. Please try again.')
    } finally {
      setIsDeleting(false)
      setShowDeleteConfirm(false)
    }
  }

  const sections = [
    { id: 'theme' as SettingsSection, label: 'Theme', icon: isDarkMode ? Moon : Sun },
    { id: 'notifications' as SettingsSection, label: 'Notifications', icon: Bell, badge: unreadCount },
    { id: 'account' as SettingsSection, label: 'Account', icon: User },
  ]

  return (
    <div className="fixed inset-0 bg-black/50 z-[10000] flex items-center justify-center p-4">
      <div className="bg-white dark:bg-surface-dark rounded-xl shadow-2xl w-full max-w-5xl h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border-light dark:border-border-dark">
          <h2 className="text-2xl font-bold text-text_primary-light dark:text-text_primary-dark">
            Settings
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-background-light dark:hover:bg-surface-dark transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <div className="w-64 border-r border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark p-4 overflow-y-auto">
            <nav className="space-y-2">
              {sections.map((section) => {
                const Icon = section.icon
                return (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors ${activeSection === section.id
                      ? 'bg-primary text-black'
                      : 'text-text_primary-light dark:text-text_primary-dark hover:bg-background-light dark:hover:bg-surface-dark'
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon size={20} />
                      <span className="font-medium">{section.label}</span>
                    </div>
                    {section.badge && section.badge > 0 && (
                      <span className="bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                        {section.badge > 9 ? '9+' : section.badge}
                      </span>
                    )}
                  </button>
                )
              })}
            </nav>
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto p-6">
            {activeSection === 'theme' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
                    Theme Settings
                  </h3>
                  <p className="text-text_secondary-light dark:text-text_secondary-dark mb-6">
                    Choose your preferred theme for the application
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border border-border-light dark:border-border-dark rounded-lg">
                    <div className="flex items-center gap-3">
                      <Moon size={24} className="text-text_primary-light dark:text-text_primary-dark" />
                      <div>
                        <p className="font-medium text-text_primary-light dark:text-text_primary-dark">Dark Mode</p>
                        <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                          Switch ON for dark mode, OFF for light mode
                        </p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isDarkMode}
                        onChange={(e) => setIsDarkMode(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-primary"></div>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'notifications' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
                      Notifications
                    </h3>
                    <p className="text-text_secondary-light dark:text-text_secondary-dark">
                      Manage your notifications
                    </p>
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="text-sm text-primary hover:underline"
                    >
                      Mark all as read
                    </button>
                  )}
                </div>

                <div className="space-y-2">
                  {notificationsLoading ? (
                    <div className="p-8 text-center text-text_secondary-light dark:text-text_secondary-dark">
                      Loading notifications...
                    </div>
                  ) : notifications.length === 0 ? (
                    <div className="p-8 text-center text-text_secondary-light dark:text-text_secondary-dark">
                      <Bell size={48} className="mx-auto mb-2 opacity-50" />
                      <p>No notifications yet</p>
                    </div>
                  ) : (
                    notifications.map((notification) => (
                      <div
                        key={notification._id}
                        className={`p-4 border border-border-light dark:border-border-dark rounded-lg hover:bg-background-light dark:hover:bg-surface-dark transition-colors ${!notification.read ? 'bg-primary/5 dark:bg-primary/10' : ''
                          }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="text-2xl flex-shrink-0">
                            {getNotificationIcon(notification.type)}
                          </div>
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
                              {!notification.read && (
                                <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0 mt-1" />
                              )}
                            </div>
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
                    ))
                  )}
                </div>
              </div>
            )}

            {activeSection === 'account' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
                    Account Settings
                  </h3>
                  <p className="text-text_secondary-light dark:text-text_secondary-dark mb-6">
                    Manage your account information and preferences
                  </p>
                </div>

                <div className="space-y-4">
                  {/* Change Email */}
                  <div className="p-4 border border-border-light dark:border-border-dark rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Mail size={24} className="text-text_primary-light dark:text-text_primary-dark" />
                        <div>
                          <p className="font-medium text-text_primary-light dark:text-text_primary-dark">Email</p>
                          <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                            {user?.email || 'Not available'}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => redirectToAccountPage()}
                        className="px-4 py-2 bg-primary text-black rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium"
                      >
                        Change Email
                      </button>
                    </div>
                  </div>

                  {/* Display Name */}
                  <div className="p-4 border border-border-light dark:border-border-dark rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <UserCircle size={24} className="text-text_primary-light dark:text-text_primary-dark" />
                        <div>
                          <p className="font-medium text-text_primary-light dark:text-text_primary-dark">Display Name</p>
                          <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                            {user?.name || 'Not set'}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => redirectToAccountPage()}
                        className="px-4 py-2 bg-primary text-black rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium"
                      >
                        Change Name
                      </button>
                    </div>
                  </div>

                  {/* @Username handle */}
                  <div className="p-4 border border-border-light dark:border-border-dark rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <User size={24} className="text-text_primary-light dark:text-text_primary-dark" />
                        <div>
                          <p className="font-medium text-text_primary-light dark:text-text_primary-dark">Username <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark font-normal">(@handle)</span></p>
                          <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                            {(user as any)?.username ? `@${(user as any).username}` : <span className="italic">Not set — edit your profile to add one</span>}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => { onClose(); }}
                        className="px-4 py-2 border border-primary text-primary rounded-lg hover:bg-primary hover:text-black transition-colors text-sm font-medium"
                      >
                        Edit in Profile
                      </button>
                    </div>
                  </div>

                  {/* Delete Account */}
                  <div className="p-4 border border-red-500/50 dark:border-red-500/50 rounded-lg bg-red-500/5 dark:bg-red-500/10">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Trash2 size={24} className="text-red-500" />
                        <div>
                          <p className="font-medium text-red-500">Delete Account</p>
                          <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                            Permanently delete your account and all associated data
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => setShowDeleteConfirm(true)}
                        className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-medium"
                      >
                        Delete Account
                      </button>
                    </div>
                  </div>
                </div>

                {/* Delete Confirmation Modal */}
                {showDeleteConfirm && (
                  <div className="fixed inset-0 bg-black/50 z-[10001] flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-surface-dark rounded-xl shadow-2xl max-w-md w-full p-6">
                      <h3 className="text-xl font-bold text-text_primary-light dark:text-text_primary-dark mb-2">
                        Delete Account
                      </h3>
                      <p className="text-text_secondary-light dark:text-text_secondary-dark mb-6">
                        Are you sure you want to delete your account? This action cannot be undone and will permanently delete all your data.
                      </p>
                      <div className="flex gap-3">
                        <button
                          onClick={() => setShowDeleteConfirm(false)}
                          className="flex-1 px-4 py-2 border border-border-light dark:border-border-dark rounded-lg hover:bg-background-light dark:hover:bg-surface-dark transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={handleDeleteAccount}
                          disabled={isDeleting}
                          className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50"
                        >
                          {isDeleting ? 'Deleting...' : 'Delete Account'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
      {/* Org Ownership Warning Modal */}
      {showOwnedOrgsWarning && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[70] flex items-center justify-center p-4">
          <div className="bg-surface-light dark:bg-surface-dark rounded-2xl p-6 max-w-md w-full border border-red-500/30 shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center">
                <span className="text-xl">⚠️</span>
              </div>
              <h3 className="text-lg font-bold text-text_primary-light dark:text-text_primary-dark">
                Transfer Ownership First
              </h3>
            </div>
            <p className="text-text_secondary-light dark:text-text_secondary-dark mb-3 text-sm">
              You own the following organization{ownedOrgs.length > 1 ? 's' : ''}. You must transfer ownership before deleting your account:
            </p>
            <ul className="mb-5 space-y-2">
              {ownedOrgs.map(org => (
                <li key={org._id} className="text-sm font-medium text-text_primary-light dark:text-text_primary-dark bg-background-light dark:bg-background-dark rounded-lg px-3 py-2 border border-border-light/50 dark:border-border-dark/50">
                  🏢 {org.name}
                </li>
              ))}
            </ul>
            <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark mb-4">
              Go to each organization's settings and transfer ownership to another admin before deleting your account.
            </p>
            <button
              onClick={() => setShowOwnedOrgsWarning(false)}
              className="w-full px-4 py-2 bg-primary text-black rounded-lg hover:bg-primary/90 transition-colors font-medium"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

