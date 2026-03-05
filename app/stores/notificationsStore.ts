import { create } from 'zustand'
import { INotification } from '../../models/Notification'

interface NotificationsState {
  notifications: INotification[]
  unreadCount: number
  loading: boolean
  error: string | null
  _pollingIntervalId: ReturnType<typeof setInterval> | null

  fetchNotifications: (userId: string) => Promise<void>
  fetchUnreadCount: (userId: string) => Promise<void>
  markAsRead: (notificationId: string) => Promise<void>
  markAllAsRead: (userId: string) => Promise<void>
  deleteNotification: (notificationId: string) => Promise<void>
  startPolling: (userId: string, intervalMs?: number) => void
  stopPolling: () => void
}

export const useNotificationsStore = create<NotificationsState>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  loading: true,
  error: null,
  _pollingIntervalId: null,

  fetchNotifications: async (userId) => {
    if (!userId) return
    try {
      const response = await fetch(`/api/notifications?userId=${userId}`)
      if (!response.ok) throw new Error('Failed to fetch notifications')
      const data = await response.json()
      set({ notifications: data.notifications || [], error: null })
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Failed to fetch notifications' })
    } finally {
      set({ loading: false })
    }
  },

  fetchUnreadCount: async (userId) => {
    if (!userId) return
    try {
      const response = await fetch(`/api/notifications/unread?userId=${userId}`)
      if (!response.ok) throw new Error('Failed to fetch unread count')
      const data = await response.json()
      set({ unreadCount: data.unreadCount || 0 })
    } catch (err) {
      console.error('Error fetching unread count:', err)
    }
  },

  markAsRead: async (notificationId) => {
    const response = await fetch(`/api/notifications/${notificationId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ read: true }),
    })
    if (!response.ok) throw new Error('Failed to mark notification as read')
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n._id === notificationId ? { ...n, read: true } : n
      ),
      unreadCount: Math.max(0, state.unreadCount - 1),
    }))
  },

  markAllAsRead: async (userId) => {
    const response = await fetch('/api/notifications/unread', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId }),
    })
    if (!response.ok) throw new Error('Failed to mark all as read')
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
      unreadCount: 0,
    }))
  },

  deleteNotification: async (notificationId) => {
    const response = await fetch(`/api/notifications/${notificationId}`, { method: 'DELETE' })
    if (!response.ok) throw new Error('Failed to delete notification')
    set((state) => {
      const deleted = state.notifications.find((n) => n._id === notificationId)
      return {
        notifications: state.notifications.filter((n) => n._id !== notificationId),
        unreadCount: deleted && !deleted.read
          ? Math.max(0, state.unreadCount - 1)
          : state.unreadCount,
      }
    })
  },

  startPolling: (userId, intervalMs = 5000) => {
    const { _pollingIntervalId, fetchNotifications, fetchUnreadCount } = get()
    if (_pollingIntervalId) return // already polling

    fetchNotifications(userId)
    fetchUnreadCount(userId)

    const id = setInterval(() => {
      fetchNotifications(userId)
      fetchUnreadCount(userId)
    }, intervalMs)

    set({ _pollingIntervalId: id })
  },

  stopPolling: () => {
    const { _pollingIntervalId } = get()
    if (_pollingIntervalId) {
      clearInterval(_pollingIntervalId)
      set({ _pollingIntervalId: null })
    }
  },
}))
