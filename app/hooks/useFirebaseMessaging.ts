'use client'

import { useEffect, useState } from 'react'
import { requestNotificationPermission, onMessageListener } from '../../lib/firebase'

interface UseFirebaseMessagingOptions {
  userId: string | null
  onNotification?: (payload: any) => void
}

/**
 * Hook to set up Firebase Cloud Messaging for push notifications
 */
export function useFirebaseMessaging({ userId, onNotification }: UseFirebaseMessagingOptions) {
  const [fcmToken, setFcmToken] = useState<string | null>(null)
  const [isSupported, setIsSupported] = useState(false)

  useEffect(() => {
    // Check if browser supports service workers and notifications
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator && 'Notification' in window) {
      setIsSupported(true)

      // Register service worker
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker
          .register('/firebase-messaging-sw.js')
          .then((registration) => {
            console.log('Service Worker registered:', registration)
          })
          .catch((error) => {
            console.error('Service Worker registration failed:', error)
          })
      }

      // Request notification permission and get FCM token
      requestNotificationPermission()
        .then((token) => {
          if (token) {
            setFcmToken(token)
            console.log('FCM Token:', token)
            
            // TODO: Send token to your backend to associate with userId
            // You can create an API endpoint like /api/users/[userId]/fcm-token
            if (userId && token) {
              // Store token in backend
              fetch(`/api/users/${userId}/fcm-token`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ fcmToken: token })
              }).catch(err => console.error('Failed to save FCM token:', err))
            }
          }
        })
        .catch((error) => {
          console.error('Error getting FCM token:', error)
        })

      // Listen for foreground messages
      onMessageListener()
        .then((payload) => {
          if (payload && onNotification) {
            onNotification(payload)
          }
        })
        .catch((error) => {
          console.error('Error listening for messages:', error)
        })
    }
  }, [userId, onNotification])

  return {
    fcmToken,
    isSupported,
    requestPermission: requestNotificationPermission
  }
}

