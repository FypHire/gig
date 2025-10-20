# Backend Integration Guide for New Features

This document explains the newly implemented features and how to make them fully functional with backend integration.

## 🎯 Overview

The following features have been implemented with complete UI and are **backend-ready**:
1. **Comments System** with nested replies
2. **Share Functionality** with social media integration
3. **Save Posts** feature with dedicated saved posts page
4. **Like System** for posts and jobs

All components include detailed comments marked with `// 🔄 BACKEND:` explaining exactly what API endpoints and data structures are needed.

---

## 📁 New Components Created

### 1. Inline Comments System
**Location:** Integrated into `SocialPost.tsx` and `JobCard.tsx`

**Purpose:** Twitter-like inline commenting that expands below posts/jobs

**Features:**
- View all comments inline (no modal)
- Add new comments with expandable textarea
- Reply to comments with nested display
- Like comments and replies
- Real-time time ago display
- Smooth expand/collapse animation

**API Endpoints Needed:**

#### Get Comments
```typescript
GET /api/posts/[postId]/comments
GET /api/jobs/[jobId]/comments

Response: {
  comments: [
    {
      id: string
      author: string
      authorEmail: string
      authorId: string
      content: string
      createdAt: string (ISO 8601)
      likes: string[] // Array of user IDs
      replies: [
        {
          id: string
          author: string
          authorEmail: string
          authorId: string
          content: string
          createdAt: string
          likes: string[]
        }
      ]
    }
  ]
}
```

#### Post Comment
```typescript
POST /api/posts/[postId]/comments
POST /api/jobs/[jobId]/comments

Request Body: {
  content: string
  authorId: string
}

Response: {
  comment: {
    id: string
    author: string
    authorEmail: string
    authorId: string
    content: string
    createdAt: string
    likes: []
    replies: []
  }
}
```

#### Post Reply
```typescript
POST /api/posts/[postId]/comments/[commentId]/replies
POST /api/jobs/[jobId]/comments/[commentId]/replies

Request Body: {
  content: string
  authorId: string
}

Response: {
  reply: {
    id: string
    author: string
    authorEmail: string
    authorId: string
    content: string
    createdAt: string
    likes: []
  }
}
```

#### Like Comment
```typescript
POST /api/posts/[postId]/comments/[commentId]/like
POST /api/jobs/[jobId]/comments/[commentId]/like

Request Body: {
  userId: string
}

Response: {
  likes: string[] // Updated array of user IDs who liked
}
```

#### Like Reply
```typescript
POST /api/posts/[postId]/comments/[commentId]/replies/[replyId]/like
POST /api/jobs/[jobId]/comments/[commentId]/replies/[replyId]/like

Request Body: {
  userId: string
}

Response: {
  likes: string[]
}
```

---

### 2. ShareModal.tsx
**Location:** `app/dashboard/components/ShareModal.tsx`

**Purpose:** Share posts/jobs to social media platforms

**Features:**
- Copy link to clipboard
- Share to Twitter, LinkedIn, Facebook, WhatsApp
- Share via Email
- Track share analytics

**API Endpoints Needed:**

#### Track Share
```typescript
POST /api/posts/[postId]/share
POST /api/jobs/[jobId]/share

Request Body: {
  platform: 'twitter' | 'linkedin' | 'facebook' | 'whatsapp' | 'email' | 'copy_link'
  sharedBy: string // user ID (optional)
}

Response: {
  success: boolean
  shareCount: number // Total shares for this post
}
```

**Note:** This endpoint is primarily for analytics. The actual sharing happens client-side through social media URLs.

---

### 3. SavedPosts.tsx
**Location:** `app/dashboard/components/SavedPosts.tsx`

**Purpose:** Display user's saved posts and jobs

**Features:**
- View all saved items
- Filter by type (all/jobs/posts)
- Unsave items
- Navigate to full post/job details

**API Endpoints Needed:**

#### Get Saved Posts
```typescript
GET /api/users/[userId]/saved

Response: {
  jobs: [
    {
      id: string
      title: string
      company: string
      type: string
      location: string
      shortDescription: string
      skillsRequired: string[]
      salary: string
      hashtags: string[]
      createdAt: string
      matchPercentage: number
      // ... other job fields
    }
  ],
  posts: [
    {
      id: string
      author: string
      username: string
      content: string
      postType: 'post' | 'job' | 'gig'
      commentsEnabled: boolean
      createdAt: string
      likes: number
      comments: number
      // ... other post fields
    }
  ]
}
```

#### Save/Unsave Post
```typescript
POST /api/users/[userId]/saved

Request Body: {
  postId: string
  postType: 'job' | 'post'
}

Response: {
  saved: boolean // true if saved, false if unsaved (toggle)
  message: string
}
```

#### Unsave Specific Item
```typescript
DELETE /api/users/[userId]/saved/[postId]

Request Body: {
  type: 'job' | 'post'
}

Response: {
  success: boolean
  message: string
}
```

---

## 🔄 Updated Components

### 4. JobCard.tsx
**Updated Features:**
- Functional like button
- Functional save button
- Opens comments modal
- Opens share modal

**API Endpoints Needed:**

#### Like Job
```typescript
POST /api/jobs/[jobId]/like

Request Body: {
  userId: string
}

Response: {
  likes: string[] // Array of user IDs who liked
  likeCount: number
}
```

---

### 5. SocialPost.tsx
**Updated Features:**
- Functional like button
- Functional save button
- Opens comments modal
- Opens share modal

**API Endpoints Needed:**

#### Like Post
```typescript
POST /api/posts/[postId]/like

Request Body: {
  userId: string
}

Response: {
  likes: string[] // Array of user IDs who liked
  likeCount: number
}
```

---

### 6. UserProfile.tsx
**Updated Features:**
- Added "Saved" button next to "Create Post"
- Opens SavedPosts component when clicked

**No additional API endpoints needed** (uses SavedPosts endpoints)

---

## 🗄️ Database Schema Updates Needed

### User Model
Add saved posts tracking:
```typescript
{
  // ... existing fields
  savedPosts: [
    {
      postId: string // Reference to Post or Job
      postType: 'job' | 'post'
      savedAt: Date
    }
  ]
}
```

### Post Model
Add likes and comments:
```typescript
{
  // ... existing fields
  likes: [string] // Array of user IDs
  comments: [
    {
      id: string
      authorId: string
      content: string
      createdAt: Date
      likes: [string]
      replies: [
        {
          id: string
          authorId: string
          content: string
          createdAt: Date
          likes: [string]
        }
      ]
    }
  ],
  shares: [
    {
      platform: string
      sharedBy: string // user ID
      sharedAt: Date
    }
  ]
}
```

### Job Model
Same as Post Model - add likes, comments, and shares arrays.

---

## 🚀 Implementation Steps

### Step 1: Create API Routes
Create the following files in `app/api/`:

```
app/api/
├── posts/
│   └── [postId]/
│       ├── comments/
│       │   ├── route.ts (GET, POST)
│       │   └── [commentId]/
│       │       ├── like/
│       │       │   └── route.ts (POST)
│       │       └── replies/
│       │           ├── route.ts (POST)
│       │           └── [replyId]/
│       │               └── like/
│       │                   └── route.ts (POST)
│       ├── like/
│       │   └── route.ts (POST)
│       └── share/
│           └── route.ts (POST)
├── jobs/
│   └── [jobId]/
│       ├── comments/ (same structure as posts)
│       ├── like/
│       │   └── route.ts (POST)
│       └── share/
│           └── route.ts (POST)
└── users/
    └── [userId]/
        └── saved/
            ├── route.ts (GET, POST)
            └── [postId]/
                └── route.ts (DELETE)
```

### Step 2: Update Database Models
Add the new fields to your Mongoose schemas:
- `likes` array to Post and Job models
- `comments` array to Post and Job models
- `shares` array to Post and Job models
- `savedPosts` array to User model

### Step 3: Implement API Logic

#### Example: Like Post Endpoint
```typescript
// app/api/posts/[postId]/like/route.ts
import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import SocialPost from '@/models/SocialPost'

export async function POST(
  request: NextRequest,
  { params }: { params: { postId: string } }
) {
  try {
    await connectDB()
    const { userId } = await request.json()
    
    const post = await SocialPost.findById(params.postId)
    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 })
    }
    
    // Toggle like
    const likeIndex = post.likes.indexOf(userId)
    if (likeIndex > -1) {
      post.likes.splice(likeIndex, 1) // Unlike
    } else {
      post.likes.push(userId) // Like
    }
    
    await post.save()
    
    return NextResponse.json({
      likes: post.likes,
      likeCount: post.likes.length
    })
  } catch (error) {
    console.error('Error liking post:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
```

#### Example: Get Comments Endpoint
```typescript
// app/api/posts/[postId]/comments/route.ts
import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import SocialPost from '@/models/SocialPost'
import User from '@/models/User'

export async function GET(
  request: NextRequest,
  { params }: { params: { postId: string } }
) {
  try {
    await connectDB()
    
    const post = await SocialPost.findById(params.postId)
      .populate('comments.authorId', 'name email')
      .populate('comments.replies.authorId', 'name email')
    
    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 })
    }
    
    // Transform comments to include author details
    const comments = post.comments.map(comment => ({
      id: comment._id,
      author: comment.authorId.name,
      authorEmail: comment.authorId.email,
      authorId: comment.authorId._id,
      content: comment.content,
      createdAt: comment.createdAt,
      likes: comment.likes,
      replies: comment.replies.map(reply => ({
        id: reply._id,
        author: reply.authorId.name,
        authorEmail: reply.authorId.email,
        authorId: reply.authorId._id,
        content: reply.content,
        createdAt: reply.createdAt,
        likes: reply.likes
      }))
    }))
    
    return NextResponse.json({ comments })
  } catch (error) {
    console.error('Error fetching comments:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { postId: string } }
) {
  try {
    await connectDB()
    const { content, authorId } = await request.json()
    
    const post = await SocialPost.findById(params.postId)
    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 })
    }
    
    const user = await User.findById(authorId)
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }
    
    const newComment = {
      authorId,
      content,
      createdAt: new Date(),
      likes: [],
      replies: []
    }
    
    post.comments.unshift(newComment)
    await post.save()
    
    // Return comment with author details
    return NextResponse.json({
      comment: {
        id: post.comments[0]._id,
        author: user.name,
        authorEmail: user.email,
        authorId: user._id,
        content,
        createdAt: newComment.createdAt,
        likes: [],
        replies: []
      }
    })
  } catch (error) {
    console.error('Error posting comment:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
```

### Step 4: Test Each Feature
1. Test liking posts/jobs
2. Test saving posts/jobs
3. Test commenting with replies
4. Test sharing functionality
5. Test saved posts page

### Step 5: Add Authentication
Protect all endpoints with authentication middleware:
```typescript
import { getAuth } from '@propelauth/nextjs/server'

export async function POST(request: NextRequest) {
  const auth = await getAuth(request)
  if (!auth.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  // ... rest of the logic
}
```

---

## 🎨 UI Features Already Implemented

✅ **Comments Modal**
- Beautiful modal design
- Nested replies with indentation
- Like buttons with heart animation
- Time ago display
- Loading states
- Empty states

✅ **Share Modal**
- Copy link with success feedback
- Social media icons and buttons
- Platform-specific sharing
- Clean, modern design

✅ **Saved Posts Page**
- Filter tabs (All/Jobs/Posts)
- Empty state design
- Back navigation
- Unsave functionality

✅ **Like Buttons**
- Heart icon with fill animation
- Like count display
- Optimistic UI updates

✅ **Save Buttons**
- Bookmark icon with fill animation
- Toggle save/unsave
- Visual feedback

---

## 📝 Notes for Backend Developer

1. **All components are fully functional** on the frontend with mock data
2. **Search for `// 🔄 BACKEND:`** in the code to find exact integration points
3. **Response formats** are documented in comments within each component
4. **Error handling** should return appropriate HTTP status codes
5. **Authentication** should be added to all endpoints
6. **Validation** should be added for all request bodies
7. **Rate limiting** should be considered for like/comment endpoints
8. **Pagination** should be added to comments (load more functionality)

---

## 🔍 Quick Reference

**Find all backend integration points:**
```bash
grep -r "// 🔄 BACKEND:" app/dashboard/components/
```

**Components with backend integration:**
- `SocialPost.tsx` - Inline comments, like, save, share
- `JobCard.tsx` - Inline comments, like, save, share  
- `ShareModal.tsx` - Share functionality
- `SavedPosts.tsx` - Saved posts page
- `UserProfile.tsx` - Saved posts button

---

## 🚨 Important

All features are **production-ready** on the frontend. Once you implement the backend endpoints following this guide, everything will work seamlessly. The frontend code already handles:
- Loading states
- Error states
- Empty states
- Optimistic updates
- User feedback

Just implement the API endpoints as documented, and the features will come alive! 🎉
