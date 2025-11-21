# MongoDB Atlas Vector Search Setup Guide

This guide will help you implement AI-powered semantic search and recommendations using MongoDB Atlas Vector Search.

## 📋 Overview

Vector search enables:
- **Semantic Search**: Find content by meaning, not just keywords
- **Personalized Recommendations**: Match users with relevant jobs, content, or people
- **Similar Item Discovery**: Find related content automatically
- **Hybrid Search**: Combine traditional text search with AI-powered semantic search

## 🚀 Quick Start

### Step 1: Update Your Models

Add vector embedding fields to your Mongoose models:

#### User Model
```javascript
// In models/User.ts
profileEmbedding: {
  type: [Number],
  select: false // Don't return by default (large array)
}
```

#### JobOpening Model
```javascript
// In models/JobOpening.ts
contentEmbedding: {
  type: [Number],
  select: false
}
```

### Step 2: Create Vector Search Indexes in MongoDB Atlas

1. **Go to MongoDB Atlas Dashboard**
   - Navigate to your cluster
   - Click "Search" tab
   - Click "Create Search Index"

2. **Create Index for Users Collection**
   ```json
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
   - Index Name: `users_vector_index`
   - Collection: `users`

3. **Create Index for JobOpenings Collection**
   ```json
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
   - Index Name: `jobopenings_vector_index`
   - Collection: `jobopenings`

### Step 3: Generate Embeddings for Existing Data

Run the embedding generation script:

```bash
node scripts/generate-embeddings.js
```

This will:
- Generate embeddings for all existing users
- Generate embeddings for all existing job openings
- Skip items that already have embeddings
- Show progress and error reporting

### Step 4: Auto-Generate Embeddings for New Data

Add middleware to your models to automatically generate embeddings:

#### User Model Middleware
```javascript
// In models/User.ts
UserSchema.pre('save', async function(next) {
  // Only generate if profile fields changed
  if (this.isModified('name') || this.isModified('bio') || 
      this.isModified('skills') || this.isModified('interests')) {
    
    try {
      const { generateEmbedding, prepareTextForEmbedding } = require('@/lib/vectorEmbeddings')
      
      const profileText = prepareTextForEmbedding({
        name: this.name,
        bio: this.bio,
        skills: this.skills,
        interests: this.interests,
        experience: this.experience,
        education: this.education
      })
      
      if (profileText) {
        this.profileEmbedding = await generateEmbedding(profileText)
      }
    } catch (error) {
      console.error('Error generating user embedding:', error)
      // Don't fail the save if embedding generation fails
    }
  }
  next()
})
```

#### JobOpening Model Middleware
```javascript
// In models/JobOpening.ts
JobOpeningSchema.pre('save', async function(next) {
  if (this.isModified('title') || this.isModified('content') || 
      this.isModified('requirements') || this.isModified('tags')) {
    
    try {
      const { generateEmbedding, prepareTextForEmbedding } = require('@/lib/vectorEmbeddings')
      
      const jobText = prepareTextForEmbedding({
        title: this.title,
        company: this.company,
        content: this.content,
        excerpt: this.excerpt,
        location: this.location,
        jobType: this.jobType,
        requirements: this.requirements,
        benefits: this.benefits,
        tags: this.tags
      })
      
      if (jobText) {
        this.contentEmbedding = await generateEmbedding(jobText)
      }
    } catch (error) {
      console.error('Error generating job embedding:', error)
    }
  }
  next()
})
```

## 🔍 Usage Examples

### 1. Vector Search API

Search across multiple collections:

```javascript
// POST /api/search/vector
const response = await fetch('/api/search/vector', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    query: 'React developer with TypeScript experience',
    collections: ['users', 'jobOpenings'],
    searchType: 'hybrid', // or 'vector'
    limit: 10,
    minScore: 0.7
  })
})

const data = await response.json()
// Returns: { users: [...], jobOpenings: [...] }
```

### 2. Job Recommendations

Get personalized job recommendations:

```javascript
// GET /api/recommendations/jobs?userId=xxx&limit=10
const response = await fetch(`/api/recommendations/jobs?userId=${userId}&limit=10`)
const data = await response.json()
// Returns: { recommendations: [...] }
```

Or search by criteria:

```javascript
// POST /api/recommendations/jobs
const response = await fetch('/api/recommendations/jobs', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    skills: ['React', 'TypeScript', 'Node.js'],
    interests: ['Web Development', 'AI'],
    experience: 'Mid-level',
    location: 'Remote',
    limit: 10
  })
})
```

### 3. Direct Vector Search in Code

```javascript
import { vectorSearch, findSimilar, hybridSearch } from '@/lib/vectorSearch'
import JobOpening from '@/models/JobOpening'

// Simple vector search
const results = await vectorSearch(
  JobOpening,
  'Looking for remote React jobs',
  'contentEmbedding',
  { limit: 10, minScore: 0.7 }
)

// Find similar to a specific job
const similarJobs = await findSimilar(
  JobOpening,
  referenceJob.contentEmbedding,
  'contentEmbedding',
  { limit: 5 }
)

// Hybrid search (vector + text)
const hybridResults = await hybridSearch(
  JobOpening,
  'senior frontend developer',
  ['title', 'content', 'requirements'],
  'contentEmbedding',
  { limit: 10 }
)
```

## 🎯 Use Cases

### 1. Smart Job Search
Users can search for jobs using natural language:
- "Remote React jobs for beginners"
- "Senior backend position with good work-life balance"
- "Startup looking for full-stack developers"

### 2. Personalized Recommendations
Match users with relevant opportunities based on their profile:
- Skills and experience
- Interests and preferences
- Past applications and interactions

### 3. Similar Content Discovery
- "Jobs similar to this one"
- "Users with similar profiles"
- "Related articles and resources"

### 4. Intelligent Matching
- Match freelancers with projects
- Connect mentors with mentees
- Suggest networking connections

## 📊 Performance Tips

1. **Index Configuration**
   - Use `cosine` similarity for most cases
   - Adjust `numCandidates` based on your data size
   - Set appropriate `minScore` thresholds

2. **Embedding Generation**
   - Generate embeddings asynchronously when possible
   - Cache embeddings (don't regenerate unnecessarily)
   - Use batch generation for multiple items

3. **Query Optimization**
   - Combine vector search with filters for better results
   - Use hybrid search for best accuracy
   - Adjust `limit` and `numCandidates` for performance

## 🔧 Troubleshooting

### "Index not found" Error
- Ensure you created the vector search index in Atlas
- Check the index name matches the convention: `{collection}_vector_index`
- Wait a few minutes after creating the index

### Slow Embedding Generation
- The free embedding model may have rate limits
- Add delays between requests (100-200ms)
- Consider batch processing for large datasets

### Low Quality Results
- Increase `numCandidates` (try 100-200)
- Lower `minScore` threshold (try 0.6-0.7)
- Use hybrid search instead of pure vector search
- Ensure embeddings are generated from relevant text

## 💡 Advanced Features

### Custom Similarity Scoring
```javascript
import { cosineSimilarity } from '@/lib/vectorEmbeddings'

const similarity = cosineSimilarity(embedding1, embedding2)
// Returns: 0.0 to 1.0 (higher = more similar)
```

### Multi-Field Embeddings
```javascript
import { prepareTextForEmbedding } from '@/lib/vectorEmbeddings'

const text = prepareTextForEmbedding({
  title: job.title,
  description: job.content,
  skills: job.requirements,
  tags: job.tags
})
```

### Filtered Vector Search
```javascript
const results = await vectorSearch(
  JobOpening,
  'React developer',
  'contentEmbedding',
  {
    limit: 10,
    filter: {
      status: 'active',
      jobType: 'Full-time',
      location: { $regex: 'Remote', $options: 'i' }
    }
  }
)
```

## 📚 Resources

- [MongoDB Atlas Vector Search Docs](https://www.mongodb.com/docs/atlas/atlas-vector-search/vector-search-overview/)
- [OpenRouter Embeddings API](https://openrouter.ai/docs#embeddings)
- [Vector Search Best Practices](https://www.mongodb.com/docs/atlas/atlas-vector-search/vector-search-best-practices/)

## 🎉 Next Steps

1. Update your models with embedding fields
2. Create vector search indexes in Atlas
3. Run the embedding generation script
4. Test the search and recommendation APIs
5. Integrate into your UI components

Happy searching! 🚀
