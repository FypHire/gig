# 🚀 Neo4j Knowledge Graph - Quick Start

## Installation (2 minutes)

### 1. Install Package
```bash
npm install
```

### 2. Get Neo4j Instance (Choose one)

**Option A: Free Cloud (Recommended)**
1. Go to https://neo4j.com/cloud/aura/
2. Sign up (free, no credit card)
3. Create AuraDB Free instance
4. Copy credentials

**Option B: Local Docker**
```bash
docker run -d --name neo4j \
  -p 7474:7474 -p 7687:7687 \
  -e NEO4J_AUTH=neo4j/password123 \
  neo4j:latest
```

### 3. Configure Environment
Update `.env`:
```env
NEO4J_URI=neo4j+s://xxxxx.databases.neo4j.io  # Your instance URI
NEO4J_USERNAME=neo4j
NEO4J_PASSWORD=your-password
```

### 4. Initialize & Sync
```bash
# Create schema
npm run init-neo4j

# Sync existing data
npm run sync-graph
```

✅ Done! Your knowledge graph is ready.

---

## Usage Examples

### 1. Add to Dashboard

```tsx
// app/dashboard/page.tsx
import SmartRecommendations from './components/SmartRecommendations'

export default function Dashboard() {
  return (
    <div className="grid grid-cols-3 gap-6">
      <div className="col-span-2">
        {/* Your existing feed */}
      </div>
      <div className="col-span-1">
        <SmartRecommendations />
      </div>
    </div>
  )
}
```

### 2. Show Match Percentage on Jobs

```tsx
// app/dashboard/components/JobCard.tsx
const [matchScore, setMatchScore] = useState(null)

useEffect(() => {
  // Get match score from graph
  fetch(`/api/graph/recommendations?userId=${user._id}&type=jobs&limit=50`)
    .then(r => r.json())
    .then(({ data }) => {
      const match = data.find(j => j.jobId === job._id)
      if (match) setMatchScore(match.matchScore)
    })
}, [job._id])

return (
  <div className="job-card">
    {matchScore && (
      <span className="match-badge">
        {Math.round(matchScore * 100)}% Match
      </span>
    )}
    {/* Rest of job card */}
  </div>
)
```

### 3. Skill Gap Analysis on Job Details

```tsx
// app/dashboard/components/JobDetailsPage.tsx
const [skillGap, setSkillGap] = useState(null)

useEffect(() => {
  fetch(`/api/graph/skill-gap?userId=${user._id}&jobId=${job._id}`)
    .then(r => r.json())
    .then(({ data }) => setSkillGap(data))
}, [job._id])

return (
  <div>
    {/* Job details */}
    
    {skillGap && (
      <div className="skill-gap">
        <h3>You're {skillGap.matchPercentage}% ready!</h3>
        
        <div>
          <h4>✅ You have:</h4>
          {skillGap.matchedSkills.map(s => <Tag key={s}>{s}</Tag>)}
        </div>
        
        <div>
          <h4>📚 Learn these:</h4>
          {skillGap.missingSkills.map(s => <Tag key={s}>{s}</Tag>)}
        </div>
        
        <div>
          <h4>Recommended Courses:</h4>
          {skillGap.courseRecommendations.map(course => (
            <CourseCard key={course.courseId} course={course} />
          ))}
        </div>
      </div>
    )}
  </div>
)
```

### 4. Trending Skills Widget

```tsx
// app/dashboard/components/TrendingSkills.tsx
const [trending, setTrending] = useState([])

useEffect(() => {
  fetch('/api/graph/trending?limit=10')
    .then(r => r.json())
    .then(({ data }) => setTrending(data))
}, [])

return (
  <div className="widget">
    <h3>🔥 Trending Skills</h3>
    {trending.map(skill => (
      <div key={skill.skill}>
        <span>{skill.skill}</span>
        <span>{skill.demand} jobs</span>
      </div>
    ))}
  </div>
)
```

---

## Auto-Sync on Updates

### User Profile Updates
```tsx
// app/api/users/[id]/route.ts
import { KnowledgeGraph } from '@/lib/knowledgeGraph'

export async function PUT(request: NextRequest) {
  // ... update user in MongoDB
  
  // Sync to Neo4j
  await KnowledgeGraph.syncUser(updatedUser)
  
  return NextResponse.json({ success: true, user: updatedUser })
}
```

### Job Posting
```tsx
// app/api/jobs/route.ts
import { KnowledgeGraph } from '@/lib/knowledgeGraph'

export async function POST(request: NextRequest) {
  // ... create job in MongoDB
  
  // Sync to Neo4j
  await KnowledgeGraph.syncJob(newJob)
  
  return NextResponse.json({ success: true, job: newJob })
}
```

### Roadmap Creation
```tsx
// app/api/roadmap/generate/route.ts
import { KnowledgeGraph } from '@/lib/knowledgeGraph'

export async function POST(request: NextRequest) {
  // ... create roadmap in MongoDB
  
  // Sync to Neo4j
  await KnowledgeGraph.syncRoadmap(roadmap)
  
  return NextResponse.json({ success: true, data: roadmap })
}
```

---

## What You Get

### 🎯 Smart Job Matching
- Automatic skill matching
- Match percentage calculation
- Missing skills identification
- Course recommendations for gaps

### 📊 Skill Insights
- Trending skills in job market
- Skill demand analysis
- Peer skill comparison
- Learning priorities

### 🎓 Learning Recommendations
- Courses for missing skills
- Roadmaps based on career goals
- Market-relevant learning paths
- Job-aligned skill development

### 👥 Network Intelligence
- Similar professionals
- Jobs from connections
- Shared skill analysis
- Company connections

---

## API Reference

### Get Recommendations
```typescript
GET /api/graph/recommendations?userId=XXX&type=jobs&limit=10

Types: jobs, courses, skills, users, roadmaps, network-jobs
```

### Comprehensive Recommendations
```typescript
POST /api/graph/recommendations
{
  "userId": "xxx",
  "types": ["jobs", "courses", "skills"],
  "limits": { "jobs": 10, "courses": 10 }
}
```

### Skill Gap Analysis
```typescript
GET /api/graph/skill-gap?userId=XXX&jobId=YYY
```

### Trending Skills
```typescript
GET /api/graph/trending?limit=20
```

### Sync Data
```typescript
POST /api/graph/sync
{
  "type": "user",  // or "job", "roadmap", "all"
  "id": "xxx"
}
```

### Graph Statistics
```typescript
GET /api/graph/sync/status
```

---

## Recommendation Algorithms

### Jobs
- Matches user skills with job requirements
- Calculates percentage match
- Filters already applied jobs
- Sorts by relevance

### Courses
- Identifies skill gaps
- Checks market demand
- Prioritizes high-impact skills
- Filters completed courses

### Skills
- Analyzes peer skills
- Checks job market demand
- Identifies learning priorities
- Suggests career-aligned skills

### Network Jobs
- Finds jobs from 1st/2nd degree connections
- Higher success probability
- Warm introduction opportunities

---

## Performance Notes

- **Connection Pooling**: 50 max connections
- **Indexes**: Auto-created on init
- **Batch Operations**: Use Promise.all()
- **Caching**: Consider Redis for hot data
- **Incremental Sync**: Update individual records

---

## Monitoring

```bash
# Check graph status
curl http://localhost:3000/api/graph/sync/status

# Expected output:
{
  "totalNodes": 800,
  "totalRelationships": 1400,
  "nodes": [
    { "type": "User", "count": 150 },
    { "type": "Skill", "count": 450 },
    { "type": "Job", "count": 200 }
  ]
}
```

---

## Next Steps

1. ✅ Add `<SmartRecommendations />` to dashboard
2. ✅ Show match percentages on job cards
3. ✅ Add skill gap analysis to job details
4. ✅ Create trending skills widget
5. ✅ Add network job recommendations
6. ✅ Implement auto-sync on data changes

---

## Need Help?

- 📖 Full guide: `Readme/NEO4J_INTEGRATION_GUIDE.md`
- 🐛 Issues: Check console logs
- 💬 Questions: Open GitHub issue

**Happy coding! 🚀**
