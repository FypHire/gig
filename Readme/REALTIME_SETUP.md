# Real-Time Updates Setup Guide

## Overview

The application now uses a scalable architecture for likes and comments with real-time updates via Socket.io.

## Architecture Changes

### Backend
- ✅ **Separate Collections**: Likes and Comments are stored in their own collections
- ✅ **Counters**: Posts store only `likeCount` and `commentCount` (not arrays)
- ✅ **Atomic Updates**: All counter updates use MongoDB `$inc` for atomicity
- ✅ **Indexed Queries**: Optimized indexes for fast lookups

### Frontend
- ✅ **Socket.io Client**: Real-time event listeners for instant UI updates
- ✅ **Optimistic Updates**: UI updates immediately, syncs with server
- ✅ **Pagination**: Comments loaded with pagination support

## Socket.io Server Setup

### Option 1: Separate Socket.io Server (Recommended for Production)

Create a new file `server/socket-server.ts`:

```typescript
import { Server } from 'socket.io'
import { createServer } from 'http'
import connectDB from '../lib/mongodb'
import Like from '../models/Like'
import Comment from '../models/Comment'

const io = new Server(3001, {
  cors: {
    origin: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
})

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id)

  // Join room for user
  socket.on('join', ({ userId }) => {
    socket.join(`user:${userId}`)
    console.log(`User ${userId} joined`)
  })

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id)
  })
})

// Helper function to emit post like updates
export async function emitPostLikeUpdate(postId: string, userId: string) {
  await connectDB()
  const likeCount = await Like.countDocuments({ targetId: postId, targetType: 'post' })
  
  io.emit('post_like_updated', {
    postId,
    userId,
    likeCount
  })
}

// Helper function to emit comment updates
export async function emitPostCommentUpdate(postId: string, comment: any) {
  await connectDB()
  const commentCount = await Comment.countDocuments({ postId })
  
  io.emit('post_comment_added', {
    postId,
    commentCount,
    comment
  })
}

// Helper function to emit comment like updates
export async function emitCommentLikeUpdate(postId: string, commentId: string, userId: string) {
  await connectDB()
  const likeCount = await Like.countDocuments({ targetId: commentId, targetType: 'comment' })
  
  io.emit('comment_like_updated', {
    postId,
    commentId,
    userId,
    likeCount
  })
}

console.log('Socket.io server running on port 3001')
```

### Option 2: Add to Existing Next.js Server

If you're using a custom Next.js server, add Socket.io to it.

## API Route Updates

Update your API routes to emit Socket.io events:

### Like Route (`app/api/posts/[id]/like/route.ts`)

Add after updating the database:

```typescript
import { emitPostLikeUpdate } from '../../../../server/socket-server'

// After updating like count
await emitPostLikeUpdate(postId, userId)
```

### Comment Route (`app/api/posts/[id]/comments/route.ts`)

Add after creating comment:

```typescript
import { emitPostCommentUpdate } from '../../../../server/socket-server'

// After creating comment
await emitPostCommentUpdate(postId, addedComment)
```

### Comment Like Route (`app/api/posts/[id]/comments/[commentId]/like/route.ts`)

Add after updating comment like:

```typescript
import { emitCommentLikeUpdate } from '../../../../../server/socket-server'

// After updating comment like count
await emitCommentLikeUpdate(postId, commentId, userId)
```

## Environment Variables

Add to `.env.local`:

```env
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001
```

## Frontend Usage

The frontend components automatically connect to Socket.io and listen for events:

- `post_like_updated` - Updates like count when someone likes/unlikes
- `post_comment_added` - Adds new comment and updates count
- `comment_like_updated` - Updates comment like count

## Testing

1. Start the Socket.io server: `node server/socket-server.ts`
2. Start Next.js: `npm run dev`
3. Open two browser windows
4. Like a post in one window - should update in real-time in the other

## Benefits

✅ **Scalable**: Handles thousands of likes/comments per post
✅ **Fast**: Atomic counter updates, no large document writes
✅ **Real-time**: Instant UI updates across all clients
✅ **Efficient**: Pagination for comments, indexed queries

