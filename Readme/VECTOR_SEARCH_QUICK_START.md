# Vector Search - Quick Start Guide

## 🎯 What You Get

✅ **AI-Powered Semantic Search** - Search by meaning, not just keywords  
✅ **Personalized Job Recommendations** - Match users with relevant opportunities  
✅ **Similar Content Discovery** - Find related items automatically  
✅ **Hybrid Search** - Combine traditional + AI search for best results  

## 📦 Files Created

```
lib/
  ├── vectorEmbeddings.ts      # Generate embeddings using OpenRouter
  └── vectorSearch.ts           # Vector search utilities

app/api/
  ├── search/vector/route.ts    # Universal search endpoint
  └── recommendations/jobs/route.ts  # Job recommendations

app/dashboard/components/
  └── SmartSearch.tsx           # Example UI component

scripts/
  └── generate-embeddings.js    # Batch generate embeddings

VECTOR_SEARCH_SETUP.md          # Complete setup guide
```

## ⚡ 3-Step Setup

### Step 1: Update Your Models

Add embedding fields to `models/User.ts`:
```typescript
profileEmbedding: {
  type: [Number],
  select: false
}
```

Add to `models/JobOpening.ts`:
```typescript
contentEmbedding: {
  type: [Number],
  select: false
}
```

### Step 2: Create Vector Indexes in MongoDB Atlas

1. Go to Atlas Dashboard → Your Cluster → "Search" tab
2. Click "Create Search Index" → "JSON Editor"
3. Create two indexes:

**For Users:**
- Index Name: `users_vector_index`
- Collection: `users`
- Definition:
```json
{
  "mappings": {
    "dynamic": true,
    "fields": {
      "profileEmbedding": {
        "type": "knnVector",
        "dimensions": 1536,
        "similarity": "cosine"
      }
    }
  }
}
```

**For Job Openings:**
- Index Name: `jobopenings_vector_index`
- Collection: `jobopenings`
- Definition:
```json
{
  "mappings": {
    "dynamic": true,
    "fields": {
      "contentEmbedding": {
        "type": "knnVector",
        "dimensions": 1536,
        "similarity": "cosine"
      }
    }
  }
}
```

### Step 3: Generate Embeddings

Run the script to generate embeddings for existing data:
```bash
node scripts/generate-embeddings.js
```

## 🚀 Usage Examples

### 1. Smart Search (Frontend)

```typescript
import SmartSearch from '@/app/dashboard/components/SmartSearch'

// In your component
<SmartSearch />
```

### 2. Search API (Backend)

```typescript
// POST /api/search/vector
const response = await fetch('/api/search/vector', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    query: 'React developer with TypeScript',
    collections: ['users', 'jobOpenings'],
    searchType: 'hybrid',
    limit: 10
  })
})
```

### 3. Job Recommendations

```typescript
// GET /api/recommendations/jobs?userId=xxx
const response = await fetch(`/api/recommendations/jobs?userId=${userId}`)
const { recommendations } = await response.json()
```

### 4. Direct Vector Search

```typescript
import { vectorSearch } from '@/lib/vectorSearch'
import JobOpening from '@/models/JobOpening'

const results = await vectorSearch(
  JobOpening,
  'senior backend developer',
  'contentEmbedding',
  { limit: 10, minScore: 0.7 }
)
```

## 🎨 Example Searches

Try these natural language queries:
- "Remote React developer with TypeScript experience"
- "Senior backend engineer who loves Python"
- "Entry-level frontend position for recent graduates"
- "Full-stack developer interested in AI"
- "Designer with UX research background"

## 🔄 Auto-Generate Embeddings

Add to your model's pre-save hook:

```typescript
// models/JobOpening.ts
JobOpeningSchema.pre('save', async function(next) {
  if (this.isModified('title') || this.isModified('content')) {
    const { generateEmbedding, prepareTextForEmbedding } = 
      require('@/lib/vectorEmbeddings')
    
    const text = prepareTextForEmbedding({
      title: this.title,
      content: this.content,
      requirements: this.requirements
    })
    
    this.contentEmbedding = await generateEmbedding(text)
  }
  next()
})
```

## 💡 Key Features

### Semantic Search
Understands meaning and context:
- "remote work" matches "work from home"
- "junior developer" matches "entry-level engineer"
- "AI engineer" matches "machine learning specialist"

### Hybrid Search
Combines vector + text search for best results:
- Vector search finds semantically similar content
- Text search ensures keyword matches
- Results are merged and ranked

### Personalized Recommendations
Matches users with relevant content based on:
- Skills and experience
- Interests and preferences
- Profile information
- Past interactions

## 🐛 Troubleshooting

**"Index not found" error:**
- Wait 2-3 minutes after creating the index
- Verify index name matches: `{collection}_vector_index`

**Slow embedding generation:**
- Add delays between API calls (100ms)
- Process in batches for large datasets

**Low quality results:**
- Increase `numCandidates` to 100-200
- Lower `minScore` to 0.6
- Use hybrid search instead of pure vector

## 📊 Performance

- **Embedding Generation**: ~100-200ms per item
- **Vector Search**: ~50-100ms per query
- **Hybrid Search**: ~100-200ms per query
- **Batch Processing**: ~10-20 items/second

## 🎯 Next Steps

1. ✅ Update models with embedding fields
2. ✅ Create vector indexes in Atlas
3. ✅ Run embedding generation script
4. ✅ Test search APIs
5. ✅ Add SmartSearch component to your UI
6. ✅ Implement auto-embedding in model hooks

## 📚 Full Documentation

See `VECTOR_SEARCH_SETUP.md` for complete documentation.

---

**Need Help?** Check the troubleshooting section or review the example code in the created files.
