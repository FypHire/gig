# 🎯 MongoDB Atlas Vector Search Indexes - Complete Setup Guide

## ✅ Code Implementation: COMPLETE

All code changes have been implemented. Now you just need to create the vector search indexes in MongoDB Atlas.

---

## 📊 Atlas Indexes to Create

You need to create **4 vector search indexes** in total:

### ✅ Already Created (From Before)
1. `users_vector_index` - For user profiles
2. `jobopenings_vector_index` - For admin job openings

### 🆕 NEW - Create These 2 Indexes

---

## 🔧 Index 3: Job Posts (Organization Jobs)

### Steps:
1. Go to MongoDB Atlas → Your Cluster → **"Atlas Search"** tab
2. Click **"Create Search Index"**
3. Select **"JSON Editor"**
4. Fill in:
   - **Index Name:** `jobposts_vector_index`
   - **Database:** `gig-app`
   - **Collection:** `jobposts`

5. **Paste this JSON:**
```json
{
  "fields": [
    {
      "type": "vector",
      "path": "contentEmbedding",
      "numDimensions": 384,
      "similarity": "cosine"
    }
  ]
}
```

6. Click **"Create Search Index"**

---

## 🔧 Index 4: Social Posts (Posts, Jobs, Gigs)

### Steps:
1. Click **"Create Search Index"** again
2. Select **"JSON Editor"**
3. Fill in:
   - **Index Name:** `socialposts_vector_index`
   - **Database:** `gig-app`
   - **Collection:** `socialposts`

4. **Paste this JSON:**
```json
{
  "fields": [
    {
      "type": "vector",
      "path": "contentEmbedding",
      "numDimensions": 384,
      "similarity": "cosine"
    }
  ]
}
```

5. Click **"Create Search Index"**

---

## ⏳ Wait for Indexes to Build

After creating both indexes:
- Status will show **"Building..."** or **"Initial Sync"**
- Wait **2-3 minutes**
- Both should show **"Active"** with a green checkmark ✅

---

## 🚀 After Indexes Are Active

### Step 1: Restart Your Dev Server

Stop and restart to pick up the model changes:
```bash
# Press Ctrl+C to stop
npm run dev
```

### Step 2: Generate Embeddings for All Data

Run the updated script to generate embeddings for all post types:
```bash
node scripts/generate-embeddings.js
```

This will now process:
- ✅ Users (profileEmbedding)
- ✅ Job Openings (contentEmbedding)
- ✅ Job Posts (contentEmbedding) - **NEW**
- ✅ Social Posts (contentEmbedding) - **NEW**

**Expected output:**
```
🚀 Starting embedding generation...
📡 Connecting to MongoDB...
✅ Connected to MongoDB

📊 Generating embeddings for users...
✅ Generated embedding for user: John Doe (1/10)
...
✅ Users: 10 processed, 0 skipped, 0 errors

💼 Generating embeddings for job openings...
✅ Generated embedding for job: Senior React Developer (1/5)
...
✅ Jobs: 5 processed, 0 skipped, 0 errors

💼 Generating embeddings for job posts...
✅ Generated embedding for job post: Frontend Developer (1/8)
...
✅ Job Posts: 8 processed, 0 skipped, 0 errors

📱 Generating embeddings for social posts...
✅ Generated embedding for post post: Looking for... (1/25)
...
✅ Social Posts: 25 processed, 0 skipped, 0 errors

🎉 Embedding generation complete!
```

### Step 3: Test the Search

Test the updated search API:
```bash
curl -X POST http://localhost:3000/api/search/vector \
  -H "Content-Type: application/json" \
  -d '{"query": "React developer", "collections": ["jobPosts", "socialPosts"], "searchType": "hybrid"}'
```

Or use PowerShell:
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/search/vector" -Method POST -ContentType "application/json" -Body '{"query": "React developer", "collections": ["jobPosts", "socialPosts"], "searchType": "hybrid"}'
```

---

## 📋 Summary of All 4 Indexes

| Index Name | Collection | Field | Dimensions | Status |
|------------|-----------|-------|------------|--------|
| `users_vector_index` | users | profileEmbedding | 384 | ✅ Already created |
| `jobopenings_vector_index` | jobopenings | contentEmbedding | 384 | ✅ Already created |
| `jobposts_vector_index` | jobposts | contentEmbedding | 384 | 🆕 Create now |
| `socialposts_vector_index` | socialposts | contentEmbedding | 384 | 🆕 Create now |

---

## 🎯 What's Now Searchable

After completing the setup:

### Job Feed Search Will Find:
- ✅ **Job Posts** (posted by organizations)
- ✅ **Social Posts** (posted by users)
- ✅ **Gig Posts** (posted by users)
- ✅ **Job Openings** (created by admins)

### Search Understands:
- ✅ Natural language queries
- ✅ Semantic meaning (not just keywords)
- ✅ Similar content
- ✅ Context and intent

### Example Searches:
- "remote React developer" → finds "Frontend engineer - work from home"
- "freelance gig for designers" → finds "Looking for UI/UX designer - contract"
- "Python AI job" → finds "Machine learning engineer position"

---

## 🔄 Auto-Embedding

From now on, embeddings are generated automatically when:

### Job Posts:
- Creating new job post
- Updating title, description, skills, location

### Social Posts:
- Creating new post/gig
- Updating content, hashtags, location

### No Manual Work Needed!
Just create/update posts normally, embeddings are generated in the background.

---

## ✅ Checklist

- [ ] Create `jobposts_vector_index` in Atlas
- [ ] Create `socialposts_vector_index` in Atlas
- [ ] Wait for both to show "Active" status (2-3 min)
- [ ] Restart dev server
- [ ] Run `node scripts/generate-embeddings.js`
- [ ] Test search API
- [ ] Verify JobFeed AI search button works

---

## 🎉 You're Done!

Once you complete these steps, your JobFeed will have full semantic search capabilities across all post types!

**Create the 2 new indexes in Atlas and let me know when they're active!** 🚀
