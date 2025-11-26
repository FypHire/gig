# Neo4j Knowledge Graph Integration Guide

## 🎯 Overview

This integration adds **Neo4j knowledge graph** capabilities to FYPHire, enabling powerful graph-based recommendations for jobs, courses, skills, and connections.

## 📦 What's Included

### Core Files
- `lib/neo4j.ts` - Neo4j driver connection management
- `lib/knowledgeGraph.ts` - Knowledge graph operations and algorithms
- `app/services/graphRecommendationService.ts` - High-level recommendation service
- `scripts/init-neo4j.ts` - Schema initialization script
- `scripts/sync-to-neo4j.ts` - Data sync script

### API Endpoints
- `GET /api/graph/recommendations` - Get recommendations by type
- `POST /api/graph/recommendations` - Get comprehensive recommendations
- `POST /api/graph/sync` - Sync data to Neo4j
- `GET /api/graph/sync/status` - Check graph statistics
- `GET /api/graph/skill-gap` - Analyze skill gaps
- `GET /api/graph/trending` - Get trending skills

## 🚀 Setup Instructions

### Step 1: Create Neo4j Instance

**Option A: Neo4j AuraDB (Recommended - Free Tier)**
1. Go to https://neo4j.com/cloud/aura/
2. Sign up for a free account
3. Create a new AuraDB Free instance
4. Save the connection URI, username, and password

**Option B: Local Neo4j**
```bash
# Using Docker
docker run -d \
  --name neo4j \
  -p 7474:7474 -p 7687:7687 \
  -e NEO4J_AUTH=neo4j/your-password \
  neo4j:latest
```

### Step 2: Update Environment Variables

Add to your `.env` file:
```env
NEO4J_URI=neo4j+s://xxxxx.databases.neo4j.io
NEO4J_USERNAME=neo4j
NEO4J_PASSWORD=your-password-here
```

### Step 3: Install Dependencies

```bash
npm install
```

This will install `neo4j-driver@^5.15.0`

### Step 4: Initialize Schema

```bash
npm run init-neo4j
```

This creates:
- Constraints for unique IDs
- Indexes for faster queries
- Optimized query patterns

### Step 5: Sync Existing Data

```bash
npm run sync-graph
```

This syncs all MongoDB data to Neo4j:
- Users with skills and experience
- Jobs with required skills
- Roadmaps with courses and skills

## 🧠 Graph Schema

### Nodes
```
User
  - id (unique)
  - name
  - email
  - isProfessional

Skill
  - name (unique)
  - category

Job
  - id (unique)
  - title
  - jobType
  - salary
  - location

Course
  - id (unique)
  - title
  - platform

Company
  - name (unique)

Roadmap
  - id (unique)
  - title
  - goal
```

### Relationships
```
(User)-[:HAS_SKILL]->(Skill)
(User)-[:WORKED_AT]->(Company)
(User)-[:APPLIED_TO]->(Job)
(User)-[:COMPLETED]->(Course)
(User)-[:CONNECTED_WITH]->(User)
(User)-[:HAS_ROADMAP]->(Roadmap)
(User)-[:POSTED]->(Job)

(Job)-[:REQUIRES_SKILL]->(Skill)

(Roadmap)-[:TEACHES_SKILL]->(Skill)
(Roadmap)-[:INCLUDES_COURSE]->(Course)
```

## 💡 Usage Examples

### 1. Get Job Recommendations

```typescript
// In your component
const response = await fetch(
  `/api/graph/recommendations?userId=${userId}&type=jobs&limit=10`
)
const { data } = await response.json()

// Returns jobs with match scores based on user's skills
data.forEach(job => {
  console.log(`${job.title}: ${Math.round(job.matchScore * 100)}% match`)
  console.log('Matched skills:', job.matchedSkills)
  console.log('Missing skills:', 
    job.allRequiredSkills.filter(s => !job.matchedSkills.includes(s))
  )
})
```

### 2. Get Comprehensive Recommendations

```typescript
const response = await fetch('/api/graph/recommendations', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    userId: userId,
    types: ['jobs', 'courses', 'skills', 'users'],
    limits: { jobs: 10, courses: 10, skills: 10, users: 5 }
  })
})

const { data } = await response.json()
// Returns: { jobs: [...], courses: [...], skills: [...], similarUsers: [...] }
```

### 3. Analyze Skill Gap

```typescript
const response = await fetch(
  `/api/graph/skill-gap?userId=${userId}&jobId=${jobId}`
)
const { data } = await response.json()

console.log(`Match: ${data.matchPercentage}%`)
console.log('You have:', data.matchedSkills)
console.log('You need:', data.missingSkills)
console.log('Recommended courses:', data.courseRecommendations)
```

### 4. Get Trending Skills

```typescript
const response = await fetch('/api/graph/trending?limit=20')
const { data } = await response.json()

data.forEach(skill => {
  console.log(`${skill.skill}: ${skill.demand} jobs`)
})
```

### 5. Using the Service Directly

```typescript
import { graphRecommendationService } from '@/app/services/graphRecommendationService'

// Get all recommendations at once
const recommendations = await graphRecommendationService.getAllRecommendations(userId)

// Get enriched job recommendations
const jobs = await graphRecommendationService.getEnrichedJobRecommendations(userId, 10)

// Get learning recommendations
const learning = await graphRecommendationService.getLearningRecommendations(userId, 10)

// Get skill gap with courses
const gap = await graphRecommendationService.getSkillGapWithRecommendations(userId, jobId)
```

## 🔄 Auto-Sync on Updates

Add to your existing API routes:

**When user updates profile:**
```typescript
// app/api/users/[id]/route.ts
import { KnowledgeGraph } from '@/lib/knowledgeGraph'

export async function PUT(request: NextRequest) {
  // ... existing update logic
  
  // Sync to Neo4j
  await KnowledgeGraph.syncUser(updatedUser)
  
  // ... return response
}
```

**When job is posted:**
```typescript
// app/api/jobs/route.ts
import { KnowledgeGraph } from '@/lib/knowledgeGraph'

export async function POST(request: NextRequest) {
  // ... existing creation logic
  
  // Sync to Neo4j
  await KnowledgeGraph.syncJob(newJob)
  
  // ... return response
}
```

**When roadmap is created:**
```typescript
// app/api/roadmap/generate/route.ts
import { KnowledgeGraph } from '@/lib/knowledgeGraph'

export async function POST(request: NextRequest) {
  // ... existing creation logic
  
  // Sync to Neo4j
  await KnowledgeGraph.syncRoadmap(roadmap)
  
  // ... return response
}
```

## 📊 Recommendation Algorithms

### 1. Job Recommendations
- **Skill Matching**: Finds jobs requiring skills the user has
- **Match Score**: Percentage of required skills user possesses
- **Filters**: Excludes jobs user already applied to
- **Sorting**: By match score and skill overlap

### 2. Course Recommendations
- **Skill Gap Analysis**: Finds skills user doesn't have but jobs require
- **Job Demand**: Prioritizes courses for high-demand skills
- **Filters**: Excludes completed courses
- **Sorting**: By job demand

### 3. Skill Recommendations
- **Peer Analysis**: Finds users with similar skills
- **Additional Skills**: Identifies skills these peers have
- **Market Demand**: Checks job market for these skills
- **Sorting**: By job demand and peer adoption

### 4. Similar Users
- **Skill Overlap**: Finds users with shared skills
- **Company Connections**: Considers shared work experience
- **Sorting**: By number of shared skills

### 5. Network Jobs
- **1st Degree**: Jobs posted by direct connections
- **2nd Degree**: Jobs posted by connections of connections
- **Sorting**: By connection proximity and recency

### 6. Roadmap Recommendations
- **Skill Gap**: Identifies skills user needs
- **Market Relevance**: Checks job market demand
- **Sorting**: By market demand and skill coverage

## 🎨 UI Integration Examples

### Job Feed with Match Scores

```tsx
// app/dashboard/components/JobFeed.tsx
const [graphRecommendations, setGraphRecommendations] = useState([])

useEffect(() => {
  if (user) {
    fetch(`/api/graph/recommendations?userId=${user._id}&type=jobs&limit=20`)
      .then(r => r.json())
      .then(({ data }) => setGraphRecommendations(data))
  }
}, [user])

// Show match percentage badge
{graphRecommendations.map(rec => (
  <div key={rec.jobId}>
    <span className="badge">{Math.round(rec.matchScore * 100)}% Match</span>
    <div>Matched: {rec.matchedSkills.join(', ')}</div>
  </div>
))}
```

### Skill Gap Analysis Modal

```tsx
const [skillGap, setSkillGap] = useState(null)

async function analyzeJob(jobId) {
  const response = await fetch(
    `/api/graph/skill-gap?userId=${user._id}&jobId=${jobId}`
  )
  const { data } = await response.json()
  setSkillGap(data)
}

// Show in modal
{skillGap && (
  <Modal>
    <h3>You're {skillGap.matchPercentage}% ready!</h3>
    <div>
      <h4>You have:</h4>
      <Tags items={skillGap.matchedSkills} color="green" />
    </div>
    <div>
      <h4>Learn these:</h4>
      <Tags items={skillGap.missingSkills} color="orange" />
    </div>
    <div>
      <h4>Recommended Courses:</h4>
      <CourseList courses={skillGap.courseRecommendations} />
    </div>
  </Modal>
)}
```

### Trending Skills Widget

```tsx
const [trendingSkills, setTrendingSkills] = useState([])

useEffect(() => {
  fetch('/api/graph/trending?limit=10')
    .then(r => r.json())
    .then(({ data }) => setTrendingSkills(data))
}, [])

return (
  <div className="trending-skills">
    <h3>🔥 Trending Skills</h3>
    {trendingSkills.map(skill => (
      <div key={skill.skill}>
        <span>{skill.skill}</span>
        <span>{skill.demand} jobs</span>
      </div>
    ))}
  </div>
)
```

## 🔧 Performance Tips

1. **Indexing**: Schema initialization creates all necessary indexes
2. **Connection Pooling**: Driver maintains 50 connections max
3. **Batch Operations**: Use `Promise.all()` for parallel syncs
4. **Caching**: Consider Redis for frequently accessed recommendations
5. **Incremental Sync**: Sync individual updates, not entire database

## 📈 Monitoring

Check graph statistics:
```bash
curl http://localhost:3000/api/graph/sync/status
```

Returns:
```json
{
  "success": true,
  "data": {
    "nodes": [
      { "type": "User", "count": 150 },
      { "type": "Skill", "count": 450 },
      { "type": "Job", "count": 200 }
    ],
    "relationships": [
      { "type": "HAS_SKILL", "count": 800 },
      { "type": "REQUIRES_SKILL", "count": 600 }
    ],
    "totalNodes": 800,
    "totalRelationships": 1400
  }
}
```

## 🐛 Troubleshooting

**Connection Error:**
- Check NEO4J_URI, username, password in .env
- Verify Neo4j instance is running
- For AuraDB, check if IP is whitelisted

**Slow Queries:**
- Run `npm run init-neo4j` to ensure indexes exist
- Check query complexity in Neo4j Browser
- Consider limiting result sets

**Data Not Syncing:**
- Check MongoDB connection
- Verify user/job/roadmap IDs are valid
- Check console for error messages

## 🚀 Next Steps

1. **Add to JobFeed**: Show match percentages on job cards
2. **Skill Gap Badge**: "You're 85% ready for this job!"
3. **Trending Section**: Display hot skills in sidebar
4. **Similar Users**: "Connect with people like you"
5. **Learning Path**: "Complete these courses to qualify"
6. **Network Jobs**: "Jobs from your connections"

## 📚 Resources

- [Neo4j Cypher Docs](https://neo4j.com/docs/cypher-manual/)
- [Graph Data Modeling](https://neo4j.com/developer/guide-data-modeling/)
- [Neo4j Driver API](https://neo4j.com/docs/javascript-manual/current/)

---

**Built for FYPHire** - Powerful recommendations through knowledge graphs 🚀
