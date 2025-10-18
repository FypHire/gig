# Backend Integration Guide

This guide explains how to transform FYPHire from a demo with mock data to a production-ready application with a real backend.

## 📋 Overview

The current codebase uses mock data from `app/utils/mockData.ts`. All components are structured to make backend integration straightforward by following the comments marked with `// 🔄 BACKEND:`.

## 🗄️ Database Setup

### Recommended Stack
- **Database**: MongoDB (flexible schema) or PostgreSQL (relational)
- **ORM**: Prisma (TypeScript-first) or Mongoose (MongoDB)
- **API**: Next.js API Routes (built-in)
- **Real-time**: Socket.io or Pusher (for chat)
- **File Storage**: AWS S3 or Cloudinary (for images/resumes)

### Database Schema

#### Users Collection/Table
```typescript
{
  _id: string
  email: string
  name: string
  username: string
  bio?: string
  profilePicture?: string
  bannerImage?: string
  bioVideoUrl?: string
  location?: string
  website?: string
  skills: string[]
  experience: Array<{
    title: string
    company: string
    duration: string
    description: string
  }>
  education: Array<{
    degree: string
    school: string
    year: string
  }>
  openSourceContributions: Array<{
    name: string
    description: string
    stars: number
    url: string
  }>
  isProfessional: boolean
  professionalDetails?: {
    companyName: string
    designation: string
    verificationStatus: string
  }
  followers: string[] // user IDs
  following: string[] // user IDs
  createdAt: Date
  updatedAt: Date
}
```

#### Jobs Collection/Table
```typescript
{
  _id: string
  postedBy: string // user ID
  title: string
  company: string
  type: 'Full-time' | 'Part-time' | 'Contract' | 'Internship'
  location: string
  shortDescription: string
  detailedDescription: string
  skillsRequired: string[]
  salary?: string
  hashtags: string[]
  commentsEnabled: boolean
  matchPercentage?: number // calculated field
  applicants: string[] // user IDs
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}
```

#### Posts Collection/Table
```typescript
{
  _id: string
  author: string // user ID
  content: string
  postType: 'post' | 'job' | 'gig'
  commentsEnabled: boolean
  likes: string[] // user IDs who liked
  comments: Array<{
    id: string
    author: string // user ID
    content: string
    createdAt: Date
    likes: string[]
  }>
  createdAt: Date
  updatedAt: Date
}
```

#### Applications Collection/Table
```typescript
{
  _id: string
  userId: string
  jobId: string
  status: 'under_review' | 'interview_scheduled' | 'accepted' | 'rejected'
  currentStep: number
  totalSteps: number
  steps: Array<{
    name: string
    completed: boolean
    date: Date | null
    scheduled?: boolean
    rejected?: boolean
    inProgress?: boolean
  }>
  appliedDate: Date
  updatedAt: Date
}
```

#### Messages Collection/Table
```typescript
{
  _id: string
  chatId: string
  sender: string // user ID
  receiver: string // user ID
  text: string
  read: boolean
  timestamp: Date
}
```

#### Chats Collection/Table
```typescript
{
  _id: string
  participants: string[] // user IDs
  lastMessage: string
  lastMessageTime: Date
  unreadCount: { [userId: string]: number }
}
```

## 🔌 API Routes to Create

Create these files in `app/api/`:

### Jobs API
```
app/api/jobs/
├── route.ts              # GET (list), POST (create)
├── [id]/
│   ├── route.ts         # GET (single), PUT (update), DELETE
│   └── apply/
│       └── route.ts     # POST (apply to job)
```

### Users API
```
app/api/users/
├── route.ts              # GET (list), POST (create)
├── [id]/
│   ├── route.ts         # GET (profile), PUT (update)
│   ├── posts/
│   │   └── route.ts     # GET (user's posts)
│   ├── applications/
│   │   └── route.ts     # GET (user's applications)
│   └── follow/
│       └── route.ts     # POST (follow/unfollow)
```

### Posts API
```
app/api/posts/
├── route.ts              # GET (feed), POST (create)
├── [id]/
│   ├── route.ts         # GET (single), PUT (update), DELETE
│   ├── like/
│   │   └── route.ts     # POST (like/unlike)
│   └── comments/
│       └── route.ts     # GET (list), POST (create)
```

### Applications API
```
app/api/applications/
├── route.ts              # GET (list user's applications)
├── [id]/
│   └── route.ts         # GET (single), PUT (update status)
```

### Messages API
```
app/api/messages/
├── route.ts              # GET (list chats)
├── [chatId]/
│   ├── route.ts         # GET (messages), POST (send)
│   └── read/
│       └── route.ts     # PUT (mark as read)
```

### News API
```
app/api/news/
└── route.ts              # GET (list news/job openings)
```

## 🔄 Component-by-Component Migration

### 1. JobFeed.tsx

**Current (Mock):**
```typescript
import { mockJobs } from '@/utils/mockData'
const [jobs, setJobs] = useState(mockJobs)
```

**Backend-Ready:**
```typescript
// 🔄 BACKEND: Replace mock data with API call
const [jobs, setJobs] = useState([])
const [loading, setLoading] = useState(true)

useEffect(() => {
  async function fetchJobs() {
    try {
      const response = await fetch('/api/jobs')
      const data = await response.json()
      setJobs(data)
    } catch (error) {
      console.error('Failed to fetch jobs:', error)
    } finally {
      setLoading(false)
    }
  }
  fetchJobs()
}, [])
```

### 2. UserProfile.tsx

**Current (Mock):**
```typescript
const [profile, setProfile] = useState({ name: 'Alex Rivera', ... })
```

**Backend-Ready:**
```typescript
// 🔄 BACKEND: Fetch user profile from API
const { user } = useUser() // from auth context
const [profile, setProfile] = useState(null)

useEffect(() => {
  async function fetchProfile() {
    const response = await fetch(`/api/users/${user.id}`)
    const data = await response.json()
    setProfile(data)
  }
  if (user) fetchProfile()
}, [user])
```

### 3. Chats.tsx

**Current (Mock):**
```typescript
import { mockChats, mockMessages } from '@/utils/mockData'
```

**Backend-Ready:**
```typescript
// 🔄 BACKEND: Replace with API + WebSocket
const [chats, setChats] = useState([])
const [messages, setMessages] = useState([])

// Fetch chats
useEffect(() => {
  async function fetchChats() {
    const response = await fetch('/api/messages')
    const data = await response.json()
    setChats(data)
  }
  fetchChats()
}, [])

// Fetch messages for selected chat
useEffect(() => {
  if (!selectedChat) return
  async function fetchMessages() {
    const response = await fetch(`/api/messages/${selectedChat.id}`)
    const data = await response.json()
    setMessages(data)
  }
  fetchMessages()
}, [selectedChat])

// Real-time updates with WebSocket
useEffect(() => {
  const socket = io()
  socket.on('new-message', (message) => {
    setMessages(prev => [...prev, message])
  })
  return () => socket.disconnect()
}, [])
```

### 4. JobPosting.tsx

**Current (Mock):**
```typescript
const handleSubmit = async (e) => {
  console.log('Posting job:', jobPost)
  alert('Job posted successfully!')
}
```

**Backend-Ready:**
```typescript
// 🔄 BACKEND: POST to API
const handleSubmit = async (e) => {
  e.preventDefault()
  setIsSubmitting(true)
  
  try {
    const response = await fetch('/api/jobs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(jobPost)
    })
    
    if (!response.ok) throw new Error('Failed to post job')
    
    const data = await response.json()
    toast('Job posted successfully!', 'success')
    router.push(`/dashboard/jobs/${data.id}`)
  } catch (error) {
    toast('Failed to post job', 'error')
  } finally {
    setIsSubmitting(false)
  }
}
```

### 5. CreatePost.tsx

**Current (Mock):**
```typescript
const handleCreatePost = (content, postType, commentsEnabled) => {
  const newPost = { id: Date.now(), content, ... }
  setSocialPosts([newPost, ...socialPosts])
}
```

**Backend-Ready:**
```typescript
// 🔄 BACKEND: POST to API
const handleCreatePost = async (content, postType, commentsEnabled) => {
  try {
    const response = await fetch('/api/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content, postType, commentsEnabled })
    })
    
    const newPost = await response.json()
    setSocialPosts([newPost, ...socialPosts])
    toast('Post created!', 'success')
  } catch (error) {
    toast('Failed to create post', 'error')
  }
}
```

## 🔐 Authentication Integration

The app already uses PropelAuth. Extend it to work with your backend:

```typescript
// In API routes
import { getAuth } from '@propelauth/nextjs/server'

export async function GET(request: Request) {
  const auth = await getAuth(request)
  
  if (!auth.user) {
    return new Response('Unauthorized', { status: 401 })
  }
  
  // Use auth.user.userId to query your database
  const user = await db.users.findOne({ _id: auth.user.userId })
  return Response.json(user)
}
```

## 🚀 Deployment Checklist

- [ ] Set up database (MongoDB Atlas, Supabase, etc.)
- [ ] Create all API routes
- [ ] Replace mock data imports with API calls
- [ ] Add error handling and loading states
- [ ] Implement authentication in API routes
- [ ] Set up file upload (S3, Cloudinary)
- [ ] Add WebSocket for real-time features
- [ ] Set up environment variables
- [ ] Test all features end-to-end
- [ ] Deploy to Vercel/Netlify
- [ ] Set up monitoring (Sentry, LogRocket)

## 📚 Recommended Libraries

```bash
# Database
npm install mongoose # for MongoDB
npm install @prisma/client prisma # for SQL databases

# API & Real-time
npm install socket.io socket.io-client # for real-time chat
npm install swr # for data fetching

# File Upload
npm install @aws-sdk/client-s3 # for AWS S3
npm install cloudinary # for Cloudinary

# Utilities
npm install zod # for validation
npm install date-fns # for date formatting
```

## 🎯 Quick Start

1. **Choose your database** and set it up
2. **Create API routes** starting with `/api/jobs` and `/api/users`
3. **Update one component at a time**, starting with JobFeed
4. **Test thoroughly** before moving to the next component
5. **Add real-time features** last (chat, notifications)

## 💡 Tips

- Keep the mock data file for testing and development
- Use environment variables for API URLs
- Implement proper error handling
- Add loading states for better UX
- Use TypeScript interfaces from `types/user.ts`
- Test with real data early and often
- Consider using React Query or SWR for data fetching
- Implement optimistic updates for better UX

---

**Need Help?** Check the comments in each component file marked with `// 🔄 BACKEND:` for specific integration points.
