# 💾 MongoDB Storage - Where Resume Analysis is Saved

## Database Location

**Connection String** (from `.env`):
```
MONGODB_URI=mongodb+srv://fyp_dev_database:fyphire@fyphire-dev.hhijlmg.mongodb.net/gig-app?retryWrites=true&w=majority&appName=FYPHire-dev
```

**Database**: `gig-app`
**Collection**: `users`

---

## Exact Save Location in Code

**File**: `app/api/resume/analyze/route.ts`
**Lines**: ~70-85

```javascript
// Update user profile with AI-generated data (if valid user ID)
let user = null
try {
  console.log('💾 Updating user profile...')
  user = await User.findByIdAndUpdate(
    userId,  // Your user ID: "68fd0039756b2a46781c87ac"
    {
      $set: {
        aiSummary: analysis.summary,
        aiTags: analysis.tags,
        aiSkills: analysis.skills,
        aiExperience: analysis.experience,
        aiEducation: analysis.education,
        lastResumeAnalysis: new Date()
      }
    },
    { new: true }  // Return updated document
  )
```

---

## What Gets Saved

### Before Analysis:
```json
{
  "_id": "68fd0039756b2a46781c87ac",
  "authId": "...",
  "name": "Your Name",
  "email": "your@email.com",
  "bio": "...",
  "skills": [],
  "resumes": []
  // ... other fields
}
```

### After Analysis:
```json
{
  "_id": "68fd0039756b2a46781c87ac",
  "authId": "...",
  "name": "Your Name",
  "email": "your@email.com",
  "bio": "...",
  "skills": [],
  "resumes": [],
  
  // ✨ NEW FIELDS ADDED BY AI:
  "aiSummary": "Experienced Software Engineer with 5+ years of hands-on expertise in designing and developing scalable web applications...",
  "aiSkills": [
    "React",
    "Node.js",
    "Docker",
    "Kubernetes",
    "AWS",
    "Python",
    "JavaScript",
    "REST APIs",
    "Git",
    "Jenkins",
    "Agile Methodology",
    "Microservices",
    "PostgreSQL",
    "TypeScript"
  ],
  "aiTags": [
    "Full-Stack Development",
    "Cloud Computing",
    "DevOps",
    "API Design",
    "Agile",
    "Microservices",
    "Containerization",
    "Backend Development",
    "TypeScript",
    "CI/CD"
  ],
  "aiExperience": "mid",
  "aiEducation": [
    "Computer Science",
    "Software Engineering"
  ],
  "lastResumeAnalysis": "2024-01-15T10:30:00.000Z"
}
```

---

## MongoDB Operations

### 1. Find User by ID
```javascript
User.findByIdAndUpdate(userId, ...)
```
- Searches in `users` collection
- Finds document with `_id: "68fd0039756b2a46781c87ac"`

### 2. Update with $set
```javascript
{
  $set: {
    aiSummary: "...",
    aiSkills: [...],
    aiTags: [...],
    aiExperience: "...",
    aiEducation: [...],
    lastResumeAnalysis: new Date()
  }
}
```
- `$set` operator updates/adds these fields
- Doesn't remove existing fields
- Creates new fields if they don't exist

### 3. Return Updated Document
```javascript
{ new: true }
```
- Returns the document AFTER update
- Used to verify the save was successful

---

## How to View in MongoDB

### Option 1: MongoDB Compass (GUI)
1. Open MongoDB Compass
2. Connect with your connection string
3. Navigate to: `gig-app` → `users`
4. Find your user by email
5. Look for these fields:
   - `aiSummary`
   - `aiSkills`
   - `aiTags`
   - `aiExperience`
   - `aiEducation`
   - `lastResumeAnalysis`

### Option 2: MongoDB Shell
```javascript
// Connect to database
use gig-app

// Find your user
db.users.findOne({ email: "your@email.com" })

// Or by ID
db.users.findOne({ _id: ObjectId("68fd0039756b2a46781c87ac") })

// View only AI fields
db.users.findOne(
  { email: "your@email.com" },
  { 
    aiSummary: 1, 
    aiSkills: 1, 
    aiTags: 1, 
    aiExperience: 1, 
    aiEducation: 1,
    lastResumeAnalysis: 1
  }
)
```

### Option 3: MongoDB Atlas (Web)
1. Go to https://cloud.mongodb.com/
2. Login to your account
3. Select your cluster: `FYPHire-dev`
4. Click "Browse Collections"
5. Navigate to: `gig-app` → `users`
6. Search for your user
7. View the document

---

## Schema Definition

**File**: `models/User.ts`

```typescript
export interface IUser extends Document {
  _id: string
  authId: string
  name: string
  email: string
  // ... other fields
  
  // AI-generated fields from resume analysis
  aiSummary?: string
  aiTags?: string[]
  aiSkills?: string[]
  aiExperience?: string
  aiEducation?: string[]
  lastResumeAnalysis?: Date
}

const UserSchema = new Schema<IUser>({
  // ... other fields
  
  // AI-generated fields
  aiSummary: {
    type: String,
    default: ''
  },
  aiTags: [{
    type: String
  }],
  aiSkills: [{
    type: String
  }],
  aiExperience: {
    type: String,
    default: ''
  },
  aiEducation: [{
    type: String
  }],
  lastResumeAnalysis: {
    type: Date
  }
})
```

---

## Verification Query

To check if your data was saved, run this in MongoDB:

```javascript
db.users.findOne(
  { _id: ObjectId("68fd0039756b2a46781c87ac") },
  { 
    name: 1,
    email: 1,
    aiSummary: 1, 
    aiSkills: 1, 
    aiTags: 1,
    lastResumeAnalysis: 1
  }
)
```

**Expected Output:**
```json
{
  "_id": ObjectId("68fd0039756b2a46781c87ac"),
  "name": "Your Name",
  "email": "your@email.com",
  "aiSummary": "Experienced Software Engineer...",
  "aiSkills": ["React", "Node.js", ...],
  "aiTags": ["Full-Stack Development", ...],
  "lastResumeAnalysis": ISODate("2024-01-15T10:30:00.000Z")
}
```

---

## Data Flow Summary

```
User pastes resume text
        ↓
Frontend sends to /api/resume/analyze
        ↓
Backend analyzes with AI
        ↓
MongoDB Update Operation:
  Collection: users
  Document: { _id: "68fd0039756b2a46781c87ac" }
  Operation: $set
  Fields: aiSummary, aiSkills, aiTags, aiExperience, aiEducation
        ↓
Data saved in MongoDB Atlas
        ↓
Frontend reads from user context
        ↓
Displayed in UserProfile.tsx
```

---

## Storage Size

Typical AI-generated data size:
- `aiSummary`: ~200-500 characters
- `aiSkills`: ~10-15 items × 20 chars = ~300 characters
- `aiTags`: ~10 items × 30 chars = ~300 characters
- `aiExperience`: ~10 characters
- `aiEducation`: ~2-3 items × 30 chars = ~90 characters
- `lastResumeAnalysis`: 24 bytes (Date)

**Total**: ~1-2 KB per user

For 10,000 users: ~10-20 MB (negligible!)

---

## Security

- ✅ Data stored in your MongoDB Atlas cluster
- ✅ Encrypted at rest
- ✅ Encrypted in transit (TLS)
- ✅ Access controlled by MongoDB credentials
- ✅ Only accessible via your API
- ✅ User-specific (tied to user ID)

---

## Backup & Recovery

Your data is automatically backed up by MongoDB Atlas:
- Continuous backups
- Point-in-time recovery
- Retention: 7 days (free tier)

To restore AI data:
1. Go to MongoDB Atlas
2. Select your cluster
3. Click "Backup"
4. Choose restore point
5. Restore to new cluster or download

---

## Summary

**Where**: MongoDB Atlas → `gig-app` database → `users` collection → Your user document

**What**: 6 new fields added to your existing user document

**How**: Using `User.findByIdAndUpdate()` with `$set` operator

**When**: Immediately after AI analysis completes

**Verification**: Check MongoDB Compass or run the query above
