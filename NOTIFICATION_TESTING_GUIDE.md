# Notification System Testing Guide

## 📋 Available Notification Types

Your notification system supports **8 types** of notifications:

1. **💼 Job Application** - When someone applies for a job you posted
2. **📝 Application Update** - When your job application status changes
3. **📢 New Post** - When someone you follow creates a new post
4. **❤️ Like** - When someone likes your post
5. **💬 Comment** - When someone comments on your post
6. **👤 Follow** - When someone follows you
7. **🔔 Mention** - When someone mentions you in a post
8. **✉️ Message** - When someone sends you a message

## ⚠️ Important Note

**The notification system is set up and ready, but notifications are NOT automatically triggered yet.** You need to integrate the notification helpers into your existing features (job applications, posts, likes, etc.).

## 🧪 Testing the Notification System (Right Now)

### Test 1: Manual Notification Creation via Browser Console

1. Open your app in the browser
2. Open Developer Console (F12)
3. Get your user ID:
```javascript
// In console, check your user ID
// You can find it in the user context or from the API
```

4. Create a test notification:
```javascript
// Replace 'YOUR_USER_ID' with your actual user ID
fetch('/api/notifications', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    userId: 'YOUR_USER_ID', // Your user ID
    type: 'like',
    title: 'Test Notification',
    message: 'This is a test notification to verify the system works!',
    actionUrl: '/dashboard'
  })
}).then(r => r.json()).then(console.log)
```

### Test 2: Test All Notification Types

Run these in your browser console (replace `YOUR_USER_ID`):

```javascript
const userId = 'YOUR_USER_ID'; // Replace with your actual user ID

// Test Like Notification
fetch('/api/notifications', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    userId,
    type: 'like',
    title: 'New Like',
    message: 'John Doe liked your post',
    actionUrl: '/dashboard/post/123'
  })
});

// Test Comment Notification
fetch('/api/notifications', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    userId,
    type: 'comment',
    title: 'New Comment',
    message: 'Jane Smith commented on your post',
    actionUrl: '/dashboard/post/123'
  })
});

// Test Follow Notification
fetch('/api/notifications', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    userId,
    type: 'follow',
    title: 'New Follower',
    message: 'Alice Johnson started following you',
    actionUrl: '/dashboard?tab=profile'
  })
});

// Test Job Application Notification
fetch('/api/notifications', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    userId,
    type: 'job_application',
    title: 'New Job Application',
    message: 'Bob Wilson applied for Software Engineer position',
    actionUrl: '/dashboard?tab=jobs&jobId=456'
  })
});

// Test Application Update Notification
fetch('/api/notifications', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    userId,
    type: 'application_update',
    title: 'Application Update',
    message: 'Your application for Software Engineer has been accepted',
    actionUrl: '/dashboard?tab=jobs&jobId=456'
  })
});
```

### Test 3: Check Notifications in Settings

1. Click the **Settings** button in the sidebar
2. Click **Notifications** in the left sidebar
3. You should see all the test notifications you created
4. Test these actions:
   - ✅ Click "Mark read" on an unread notification
   - ✅ Click "Mark all as read" button
   - ✅ Click "Delete" on a notification
   - ✅ Click "View" link (if actionUrl is set)

### Test 4: Test Unread Count Badge

1. Create multiple unread notifications
2. Check the **Notifications** section in Settings
3. You should see a red badge with the unread count next to "Notifications" in the sidebar

### Test 5: Test Real-time Updates

1. Open Settings → Notifications
2. In another tab/window, create a new notification using the console
3. Wait 5 seconds (polling interval)
4. The new notification should appear automatically

## 🔧 Integration Checklist

To make notifications work automatically, you need to integrate them into:

### ✅ Already Done:
- [x] Notification system infrastructure
- [x] Notification UI in Settings modal
- [x] API endpoints for creating/fetching notifications
- [x] Helper functions for all notification types

### ❌ Still Need Integration:

1. **Job Applications** (`app/api/jobs/[id]/apply/route.ts`)
   - When someone applies → call `notificationHelpers.jobApplication()`

2. **Application Status Updates** (`app/api/jobs/[id]/applicants/route.ts`)
   - When status changes → call `notificationHelpers.applicationUpdate()`

3. **Post Likes** (wherever likes are handled)
   - When someone likes → call `notificationHelpers.like()`

4. **Post Comments** (wherever comments are created)
   - When someone comments → call `notificationHelpers.comment()`

5. **User Follows** (wherever follow action happens)
   - When someone follows → call `notificationHelpers.follow()`

6. **Post Mentions** (when creating/editing posts)
   - Extract @mentions → call `notificationHelpers.mention()`

7. **Messages** (chat/messaging system)
   - When message sent → call `notificationHelpers.message()`

## 📝 Quick Integration Example

Here's how to add a notification when someone likes a post:

```typescript
// In your like handler
import { notificationHelpers } from '@/app/utils/notificationService'

// After successfully adding a like
await notificationHelpers.like(
  postAuthorId,  // The user who owns the post
  currentUserName, // The user who liked it
  postId
)
```

## 🎯 Testing Checklist

- [ ] Create test notifications via API
- [ ] View notifications in Settings modal
- [ ] Mark notification as read
- [ ] Mark all as read
- [ ] Delete notification
- [ ] Click "View" link to navigate
- [ ] Check unread count badge
- [ ] Test real-time polling (5-second updates)
- [ ] Test with multiple notifications
- [ ] Test empty state (no notifications)
- [ ] Test loading state

## 🐛 Troubleshooting

**Notifications not showing?**
- Check browser console for errors
- Verify userId is correct
- Check MongoDB connection
- Verify API endpoint is working: `GET /api/notifications?userId=YOUR_ID`

**Unread count not updating?**
- Check if notifications are marked as `read: false` in database
- Verify polling is working (check Network tab)

**Notifications not appearing in real-time?**
- Polling happens every 5 seconds
- Check if `useNotifications` hook is enabled
- Verify Settings modal is open (notifications only load when section is active)

