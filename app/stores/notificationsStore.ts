import { create } from 'zustand'
import { INotification } from '../../models/Notification'

interface NotificationsState {
  notifications: INotification[]
  unreadCount: number
  loading: boolean
  error: string | null
  _pollingIntervalId: number | null
  _pollingRefCount: number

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
  loading: false,
  error: null,
  _pollingIntervalId: null,
  _pollingRefCount: 0,

  fetchNotifications: async (userId) => {
    if (!userId) {
      set({ loading: false, error: 'No user ID provided' })
      return
    }
    
    set({ loading: true })
    try {
      const response = await fetch(`/api/notifications?userId=${userId}`)
      if (!response.ok) throw new Error('Failed to fetch notifications')
      const data = await response.json()
      set({ notifications: data.notifications || [], error: null, loading: false })
    } catch (err) {
      set({ 
        error: err instanceof Error ? err.message : 'Failed to fetch notifications',
        loading: false 
      })
    }
  },

  fetchUnreadCount: async (userId) => {
    if (!userId) {
      console.warn('No user ID provided for fetching unread count')
      return
    }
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
    try {
      const response = await fetch(`/api/notifications/${notificationId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ read: true }),
      })
      if (!response.ok) throw new Error('Failed to mark notification as read')
      
      set((state) => {
        const notification = state.notifications.find((n) => String(n._id) === notificationId)
        const wasUnread = notification && !notification.read
        
        return {
          notifications: state.notifications.map((n) =>
            String(n._id) === notificationId ? { ...n, read: true } as INotification : n
          ),
          unreadCount: wasUnread ? Math.max(0, state.unreadCount - 1) : state.unreadCount,
        }
      })
    } catch (err) {
      console.error('Error marking notification as read:', err)
      throw err
    }
  },

  markAllAsRead: async (userId) => {
    try {
      const response = await fetch('/api/notifications/unread', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      })
      if (!response.ok) throw new Error('Failed to mark all as read')
      
      set((state) => ({
        notifications: state.notifications.map((n) => ({ ...n, read: true } as INotification)),
        unreadCount: 0,
      }))
    } catch (err) {
      console.error('Error marking all notifications as read:', err)
      throw err
    }
  },

  deleteNotification: async (notificationId) => {
    try {
      const response = await fetch(`/api/notifications/${notificationId}`, { method: 'DELETE' })
      if (!response.ok) throw new Error('Failed to delete notification')
      
      set((state) => {
        const deleted = state.notifications.find((n) => String(n._id) === notificationId)
        return {
          notifications: state.notifications.filter((n) => String(n._id) !== notificationId),
          unreadCount: deleted && !deleted.read
            ? Math.max(0, state.unreadCount - 1)
            : state.unreadCount,
        }
      })
    } catch (err) {
      console.error('Error deleting notification:', err)
      throw err
    }
  },

  startPolling: (userId, intervalMs = 5000) => {
    const { _pollingIntervalId, _pollingRefCount, fetchUnreadCount } = get()
    
    // Only start polling if not already running
    if (_pollingIntervalId) {
      // Already polling, just increment ref count
      set({ _pollingRefCount: _pollingRefCount + 1 })
      return
    }

    // Increment reference count
    set({ _pollingRefCount: _pollingRefCount + 1 })

    // Initial fetch - only fetch unread count for efficiency
    // Full notifications will be fetched when user opens the notification bell
    fetchUnreadCount(userId)

    // Start interval - only fetch unread count for efficiency
    const id = setInterval(() => {
      fetchUnreadCount(userId)
    }, intervalMs) as unknown as number

    set({ _pollingIntervalId: id })
  },

  stopPolling: () => {
    const { _pollingIntervalId, _pollingRefCount } = get()
    
    // Decrement reference count
    const newRefCount = Math.max(0, _pollingRefCount - 1)
    set({ _pollingRefCount: newRefCount })
    
    // Only stop polling if no components are using it
    if (newRefCount === 0 && _pollingIntervalId) {
      clearInterval(_pollingIntervalId)
      set({ _pollingIntervalId: null })
    }
  },
}))
