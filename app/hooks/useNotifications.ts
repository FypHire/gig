'use client'

import { useState, useEffect, useCallback } from 'react'
import { INotification } from '../../../models/Notification'

interface UseNotificationsOptions {
  userId: string | null
  pollInterval?: number // Polling interval in milliseconds (default: 5000ms = 5 seconds)
  enabled?: boolean // Whether to enable polling
}

export function useNotifications({ 
  userId, 
  pollInterval = 5000,
  enabled = true 
}: UseNotificationsOptions) {
  const [notifications, setNotifications] = useState<INotification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch notifications
  const fetchNotifications = useCallback(async () => {
    if (!userId || !enabled) return

    try {
      const response = await fetch(`/api/notifications?userId=${userId}`)
      if (!response.ok) throw new Error('Failed to fetch notifications')
      
      const data = await response.json()
      setNotifications(data.notifications || [])
      setError(null)
    } catch (err) {
      console.error('Error fetching notifications:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch notifications')
    } finally {
      setLoading(false)
    }
  }, [userId, enabled])

  // Fetch unread count
  const fetchUnreadCount = useCallback(async () => {
    if (!userId || !enabled) return

    try {
      const response = await fetch(`/api/notifications/unread?userId=${userId}`)
      if (!response.ok) throw new Error('Failed to fetch unread count')
      
      const data = await response.json()
      setUnreadCount(data.unreadCount || 0)
    } catch (err) {
      console.error('Error fetching unread count:', err)
    }
  }, [userId, enabled])

  // Mark notification as read
  const markAsRead = useCallback(async (notificationId: string) => {
    try {
      const response = await fetch(`/api/notifications/${notificationId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ read: true })
      })

      if (!response.ok) throw new Error('Failed to mark notification as read')

      // Update local state
      setNotifications(prev =>
        prev.map(n => n._id === notificationId ? { ...n, read: true } : n)
      )
      setUnreadCount(prev => Math.max(0, prev - 1))
    } catch (err) {
      console.error('Error marking notification as read:', err)
      throw err
    }
  }, [])

  // Mark all as read
  const markAllAsRead = useCallback(async () => {
    if (!userId) return

    try {
      const response = await fetch('/api/notifications/unread', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      })

      if (!response.ok) throw new Error('Failed to mark all as read')

      // Update local state
      setNotifications(prev => prev.map(n => ({ ...n, read: true })))
      setUnreadCount(0)
    } catch (err) {
      console.error('Error marking all as read:', err)
      throw err
    }
  }, [userId])

  // Delete notification
  const deleteNotification = useCallback(async (notificationId: string) => {
    try {
      const response = await fetch(`/api/notifications/${notificationId}`, {
        method: 'DELETE'
      })

      if (!response.ok) throw new Error('Failed to delete notification')

      // Update local state
      const deletedNotification = notifications.find(n => n._id === notificationId)
      setNotifications(prev => prev.filter(n => n._id !== notificationId))
      if (deletedNotification && !deletedNotification.read) {
        setUnreadCount(prev => Math.max(0, prev - 1))
      }
    } catch (err) {
      console.error('Error deleting notification:', err)
      throw err
    }
  }, [notifications])

  // Initial fetch
  useEffect(() => {
    if (userId && enabled) {
      fetchNotifications()
      fetchUnreadCount()
    }
  }, [userId, enabled, fetchNotifications, fetchUnreadCount])

  // Set up polling for real-time updates
  useEffect(() => {
    if (!userId || !enabled) return

    const interval = setInterval(() => {
      fetchNotifications()
      fetchUnreadCount()
    }, pollInterval)

    return () => clearInterval(interval)
  }, [userId, enabled, pollInterval, fetchNotifications, fetchUnreadCount])

  return {
    notifications,
    unreadCount,
    loading,
    error,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    refresh: fetchNotifications
  }
}

