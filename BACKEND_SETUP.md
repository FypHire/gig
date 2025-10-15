# Backend Setup Guide

This guide will help you set up the backend with MongoDB and transition from mock data to real data.

## Prerequisites

- Node.js (v18 or higher)
- MongoDB (local installation or MongoDB Atlas account)

## Step 1: Environment Configuration

1. Create a `.env.local` file in the root directory:

```bash
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/gig-app

# For MongoDB Atlas (cloud), use:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/gig-app?retryWrites=true&w=majority
```

## Step 2: Install Dependencies

The required dependencies are already installed:
- `mongoose` - MongoDB object modeling
- `mongodb` - MongoDB driver

## Step 3: Database Setup

### Option A: Local MongoDB

1. Install MongoDB locally:
   - **Windows**: Download from [MongoDB Community Server](https://www.mongodb.com/try/download/community)
   - **macOS**: `brew install mongodb-community`
   - **Linux**: Follow [MongoDB installation guide](https://docs.mongodb.com/manual/installation/)

2. Start MongoDB service:
   ```bash
   # Windows
   net start MongoDB
   
   # macOS/Linux
   brew services start mongodb-community
   # or
   sudo systemctl start mongod
   ```

### Option B: MongoDB Atlas (Cloud)

1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Get your connection string and update `.env.local`

## Step 4: Seed the Database

Run the seed script to populate the database with sample data:

```bash
npm run seed
```

This will create:
- Sample users (including a professional user)
- Sample job posts
- Sample social posts

## Step 5: Start the Development Server

```bash
npm run dev
```

## API Endpoints

The following API endpoints are now available:

### Users
- `GET /api/users` - Get all users
- `GET /api/users/[id]` - Get user by ID
- `GET /api/users/email/[email]` - Get user by email
- `POST /api/users` - Create new user
- `PUT /api/users/[id]` - Update user
- `DELETE /api/users/[id]` - Delete user

### Jobs
- `GET /api/jobs` - Get all job posts
- `GET /api/jobs/[id]` - Get job by ID
- `POST /api/jobs` - Create new job post
- `PUT /api/jobs/[id]` - Update job post
- `DELETE /api/jobs/[id]` - Delete job post
- `POST /api/jobs/[id]/apply` - Apply to job

### Posts
- `GET /api/posts` - Get all social posts
- `POST /api/posts` - Create new social post

### Professional Verification
- `GET /api/professionals/verify` - Get pending verifications
- `PUT /api/professionals/verify/[id]` - Update verification status

## What's Been Updated

### ✅ Completed
1. **Backend Dependencies** - MongoDB and Mongoose installed
2. **Database Models** - User, JobPost, SocialPost, Admin models created
3. **API Routes** - Complete CRUD operations for all entities
4. **UserContext** - Now uses real API calls instead of mock data
5. **JobFeed** - Loads real jobs and posts from the database
6. **Database Seeding** - Sample data creation script

### 🔄 In Progress
- Professional Dashboard mock data replacement
- Admin Panel mock data replacement

### 📋 Next Steps
1. Replace remaining mock data in Professional Dashboard
2. Replace remaining mock data in Admin Panel
3. Test end-to-end functionality
4. Add error handling and validation
5. Add authentication middleware for API routes

## Database Schema

### User Model
```typescript
{
  _id: string
  name: string
  email: string
  bio?: string
  isProfessional: boolean
  professionalDetails?: {
    companyName: string
    companyWebsite?: string
    designation: string
    companyEmail?: string
    proofLink?: string
    status: 'pending' | 'approved' | 'rejected'
    submittedAt?: string
    reviewedAt?: string
    reviewedBy?: string
  }
  createdAt: string
  profilePicture?: string
  followers?: string[]
  following?: string[]
}
```

### JobPost Model
```typescript
{
  _id: string
  postedBy: string (User ID)
  title: string
  shortDescription: string
  detailedDescription: string
  jobType: 'Full-time' | 'Internship' | 'Freelance' | 'Contract'
  tags: string[]
  salary?: string
  location?: string
  skillsRequired?: string[]
  createdAt: string
  applicants?: string[]
  isActive: boolean
  company?: string
  hashtags?: string[]
  matchPercentage?: number
  commentsEnabled?: boolean
}
```

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running
- Check your connection string in `.env.local`
- Verify network access if using MongoDB Atlas

### API Errors
- Check browser console for error messages
- Verify API routes are accessible
- Ensure database is seeded with sample data

### Build Issues
- Run `npm install` to ensure all dependencies are installed
- Check TypeScript errors with `npm run lint`