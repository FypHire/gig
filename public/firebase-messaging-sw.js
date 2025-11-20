// Firebase Cloud Messaging Service Worker
// This file must be in the public directory

importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js')
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js')

// Initialize Firebase with config from environment variables
// Service workers can't access Next.js env vars directly, so we fetch from API
let messaging = null

async function initializeFirebase() {
  try {
    // Fetch config from API endpoint (reads from env vars)
    const response = await fetch('/api/firebase-config')
    
    if (!response.ok) {
      throw new Error(`Failed to fetch Firebase config: ${response.status}`)
    }
    
    const configScript = await response.text()
    
    // Execute the config script to get the config
    eval(configScript)
    const firebaseConfig = self.firebaseConfig
    
    if (!firebaseConfig || !firebaseConfig.apiKey) {
      throw new Error('Invalid Firebase config: missing apiKey')
    }
    
    firebase.initializeApp(firebaseConfig)
    messaging = firebase.messaging()
    setupMessageHandlers()
    console.log('Firebase initialized successfully in service worker')
  } catch (error) {
    console.error('Error initializing Firebase in service worker:', error)
    console.error('Make sure NEXT_PUBLIC_FIREBASE_* environment variables are set in .env.local')
    // Don't initialize Firebase if config can't be loaded
    // This ensures we don't use hardcoded values
  }
}

function setupMessageHandlers() {
  if (!messaging) return

  // Handle background messages
  messaging.onBackgroundMessage((payload) => {
    console.log('Received background message:', payload)
    
    const notificationTitle = payload.notification?.title || 'New Notification'
    const notificationOptions = {
      body: payload.notification?.body || 'You have a new notification',
      icon: '/assets/minimaliocnFH.png',
      badge: '/assets/minimaliocnFH.png',
      tag: payload.data?.notificationId || 'notification',
      data: payload.data || {}
    }

    self.registration.showNotification(notificationTitle, notificationOptions)
  })
}

// Initialize Firebase when service worker activates
self.addEventListener('activate', (event) => {
  event.waitUntil(initializeFirebase())
})

// Also try to initialize immediately
initializeFirebase()

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  console.log('Notification clicked:', event)
  
  event.notification.close()

  // Get the action URL from the notification data
  const actionUrl = event.notification.data?.actionUrl || '/dashboard'
  
  // Open or focus the app
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // Check if there's already a window/tab open with the target URL
      for (let i = 0; i < clientList.length; i++) {
        const client = clientList[i]
        if (client.url === actionUrl && 'focus' in client) {
          return client.focus()
        }
      }
      // If not, open a new window/tab
      if (clients.openWindow) {
        return clients.openWindow(actionUrl)
      }
    })
  )
})

