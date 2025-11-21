# Vector Search - Quick Reference Card

## ✅ Code Setup Status: COMPLETE

All code is ready. You just need to create 2 indexes in MongoDB Atlas.

---

## 🎯 Create These 2 Indexes in Atlas

### Index 1: Users
```
Name: users_vector_index
Collection: users
Definition:
{
  "mappings": {
    "dynamic": true,
    "fields": {
      "profileEmbedding": {
        "type": "knnVector",
        "dimensions": 384,
        "similarity": "cosine"
      }
    }
  }
}
```

### Index 2: Job Openings
```
Name: jobopenings_vector_index
Collection: jobopenings
Definition:
{
  "mappings": {
    "dynamic": true,
    "fields": {
      "contentEmbedding": {
        "type": "knnVector",
        "dimensions": 384,
        "similarity": "cosine"
      }
    }
  }
}
```

---

## 🧪 Test Commands

```bash
# Test embedding generation
node scripts/test-vector-search.js

# Generate embeddings for existing data
node scripts/generate-embeddings.js
```

---

## 🔌 API Endpoints

### Search
```javascript
POST /api/search/vector
{
  "query": "React developer",
  "searchType": "hybrid",
  "limit": 10
}
```

### Recommendations
```javascript
GET /api/recommendations/jobs?userId=xxx&limit=10

POST /api/recommendations/jobs
{
  "skills": ["React", "TypeScript"],
  "location": "Remote"
}
```

---

## 💻 Code Usage

### Import and Use
```typescript
import { vectorSearch } from '@/lib/vectorSearch'
import JobOpening from '@/models/JobOpening'

const results = await vectorSearch(
  JobOpening,
  'React developer',
  'contentEmbedding',
  { limit: 10 }
)
```

### UI Component
```typescript
import SmartSearch from '@/app/dashboard/components/SmartSearch'

<SmartSearch />
```

---

## 🔄 Auto-Embedding

Embeddings are automatically generated when you save:

```typescript
// User
user.bio = 'React developer...'
await user.save() // ✅ Embedding auto-generated

// Job
job.title = 'Senior Developer'
await job.save() // ✅ Embedding auto-generated
```

---

## 📁 Files Modified/Created

### Modified
- ✅ `models/User.ts` - Added profileEmbedding + middleware
- ✅ `models/JobOpening.ts` - Added contentEmbedding + middleware

### Created
- ✅ `lib/vectorEmbeddings.ts` - Embedding utilities
- ✅ `lib/vectorSearch.ts` - Search utilities
- ✅ `app/api/search/vector/route.ts` - Search API
- ✅ `app/api/recommendations/jobs/route.ts` - Recommendations API
- ✅ `app/dashboard/components/SmartSearch.tsx` - UI component
- ✅ `scripts/generate-embeddings.js` - Batch script
- ✅ `scripts/test-vector-search.js` - Test script

---

## 🎉 Next Steps

1. Create 2 indexes in MongoDB Atlas (see above)
2. Wait 2-3 minutes for indexes to build
3. Run: `node scripts/test-vector-search.js`
4. Run: `node scripts/generate-embeddings.js`
5. Test the APIs or use the SmartSearch component

That's it! 🚀
