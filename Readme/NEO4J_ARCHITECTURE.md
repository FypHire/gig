# 🧠 Neo4j Knowledge Graph Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        FYPHIRE PLATFORM                         │
│                                                                 │
│  ┌──────────────┐         ┌──────────────┐                    │
│  │   Next.js    │         │   MongoDB    │                    │
│  │  Frontend    │◄────────┤   (Primary   │                    │
│  │              │         │    Store)    │                    │
│  └──────┬───────┘         └──────┬───────┘                    │
│         │                        │                             │
│         │                        │ Sync                        │
│         │                        ▼                             │
│         │                 ┌──────────────┐                     │
│         │                 │    Neo4j     │                     │
│         └────────────────►│  Knowledge   │                     │
│           API Calls       │    Graph     │                     │
│                           └──────────────┘                     │
│                                  │                             │
│                                  │                             │
│                           ┌──────▼───────┐                     │
│                           │ AI-Powered   │                     │
│                           │Recommendations│                    │
│                           └──────────────┘                     │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow

### 1. Write Operations (Create/Update)
```
User Action → MongoDB (Save) → Neo4j (Sync) → Update Graph
    ↓
Frontend ← API Response ← Success
```

### 2. Read Operations (Recommendations)
```
User Request → Neo4j (Query Graph) → Process Results → Return
    ↓
Frontend ← Enriched Recommendations ← Format Data
```

## Graph Schema

### Nodes
```
┌─────────┐     ┌─────────┐     ┌─────────┐     ┌─────────┐
│  User   │     │  Skill  │     │   Job   │     │ Company │
├─────────┤     ├─────────┤     ├─────────┤     ├─────────┤
│ id      │     │ name    │     │ id      │     │ name    │
│ name    │     │ category│     │ title   │     └─────────┘
│ email   │     └─────────┘     │ type    │
│ isPro   │                     │ salary  │     ┌─────────┐
└─────────┘     ┌─────────┐     └─────────┘     │ Course  │
                │ Roadmap │                     ├─────────┤
                ├─────────┤     ┌─────────┐     │ id      │
                │ id      │     │ Project │     │ title   │
                │ title   │     ├─────────┤     │ platform│
                │ goal    │     │ name    │     └─────────┘
                └─────────┘     └─────────┘
```

### Relationships
```
User ──HAS_SKILL──► Skill
User ──WORKED_AT──► Company
User ──APPLIED_TO──► Job
User ──COMPLETED──► Course
User ──CONNECTED_WITH──► User
User ──HAS_ROADMAP──► Roadmap
User ──POSTED──► Job

Job ──REQUIRES_SKILL──► Skill
Roadmap ──TEACHES_SKILL──► Skill
Roadmap ──INCLUDES_COURSE──► Course
```

## Recommendation Algorithms

### 1. Job Matching
```cypher
MATCH (u:User {id: $userId})-[:HAS_SKILL]->(s:Skill)
MATCH (j:Job)-[:REQUIRES_SKILL]->(s)
WHERE NOT (u)-[:APPLIED_TO]->(j)
WITH j, COUNT(DISTINCT s) as matches
RETURN j ORDER BY matches DESC
```

**How it works:**
1. Find user's skills
2. Find jobs requiring those skills
3. Count skill overlap
4. Calculate match percentage
5. Sort by relevance

### 2. Course Recommendations
```cypher
MATCH (u:User {id: $userId})
OPTIONAL MATCH (u)-[:HAS_SKILL]->(userSkills:Skill)
WITH u, COLLECT(userSkills.name) as currentSkills

// Find missing skills in job market
MATCH (j:Job)-[:REQUIRES_SKILL]->(s:Skill)
WHERE NOT s.name IN currentSkills
WITH s, COUNT(DISTINCT j) as demand

// Find courses teaching these skills
MATCH (c:Course)<-[:INCLUDES_COURSE]-(r:Roadmap)-[:TEACHES_SKILL]->(s)
RETURN c, s, demand ORDER BY demand DESC
```

**How it works:**
1. Identify user's current skills
2. Find high-demand skills user lacks
3. Recommend courses teaching those skills
4. Prioritize by job market demand

### 3. Skill Gap Analysis
```cypher
MATCH (u:User {id: $userId})-[:HAS_SKILL]->(userSkills:Skill)
MATCH (j:Job {id: $jobId})-[:REQUIRES_SKILL]->(jobSkills:Skill)
WITH 
  COLLECT(DISTINCT userSkills.name) as has,
  COLLECT(DISTINCT jobSkills.name) as needs
RETURN 
  [s IN needs WHERE s IN has] as matched,
  [s IN needs WHERE NOT s IN has] as missing
```

**How it works:**
1. Get user's skills
2. Get job's required skills
3. Find intersection (matched)
4. Find difference (missing)
5. Calculate match percentage

### 4. Network-Based Recommendations
```cypher
MATCH (u:User {id: $userId})-[:CONNECTED_WITH*1..2]-(conn:User)
MATCH (conn)-[:POSTED]->(j:Job)
WHERE NOT (u)-[:APPLIED_TO]->(j)
RETURN j, conn, LENGTH(path) as degrees
ORDER BY degrees ASC
```

**How it works:**
1. Find user's 1st and 2nd degree connections
2. Get jobs posted by those connections
3. Exclude already-applied jobs
4. Prioritize by connection proximity

## Performance Optimizations

### Indexes Created
```cypher
CREATE CONSTRAINT user_id FOR (u:User) REQUIRE u.id IS UNIQUE
CREATE CONSTRAINT skill_name FOR (s:Skill) REQUIRE s.name IS UNIQUE
CREATE INDEX skill_category FOR (s:Skill) ON (s.category)
CREATE INDEX job_title FOR (j:Job) ON (j.title)
```

### Connection Pooling
- Max connections: 50
- Acquisition timeout: 30s
- Automatic reconnection

### Query Optimization
- Use LIMIT on large result sets
- Index all ID fields
- Cache frequently accessed data
- Batch operations when possible

## Integration Points

### 1. User Profile Updates
```typescript
// app/api/users/[id]/route.ts
await User.findByIdAndUpdate(id, updates)
await KnowledgeGraph.syncUser(updatedUser) // ← Neo4j sync
```

### 2. Job Posting
```typescript
// app/api/jobs/route.ts
await JobPost.create(jobData)
await KnowledgeGraph.syncJob(newJob) // ← Neo4j sync
```

### 3. Roadmap Generation
```typescript
// app/api/roadmap/generate/route.ts
await Roadmap.create(roadmapData)
await KnowledgeGraph.syncRoadmap(roadmap) // ← Neo4j sync
```

### 4. Application Tracking
```typescript
// When user applies to a job
await KnowledgeGraph.recordJobApplication(userId, jobId, 'applied')
```

### 5. Course Completion
```typescript
// When user completes a course
await KnowledgeGraph.recordCourseCompletion(userId, courseId)
```

## Recommendation Engine Flow

```
┌───────────────────────────────────────────────────────────────┐
│ 1. User Requests Recommendations                             │
└───────────────┬───────────────────────────────────────────────┘
                │
                ▼
┌───────────────────────────────────────────────────────────────┐
│ 2. API Endpoint: /api/graph/recommendations                  │
│    - Parse request (userId, type, limit)                     │
│    - Validate parameters                                     │
└───────────────┬───────────────────────────────────────────────┘
                │
                ▼
┌───────────────────────────────────────────────────────────────┐
│ 3. Knowledge Graph Query                                     │
│    - Execute Cypher queries                                  │
│    - Calculate match scores                                  │
│    - Apply filters and sorting                               │
└───────────────┬───────────────────────────────────────────────┘
                │
                ▼
┌───────────────────────────────────────────────────────────────┐
│ 4. Enrich Results                                            │
│    - Add metadata from MongoDB                               │
│    - Calculate percentages                                   │
│    - Format for frontend                                     │
└───────────────┬───────────────────────────────────────────────┘
                │
                ▼
┌───────────────────────────────────────────────────────────────┐
│ 5. Return to Frontend                                        │
│    - JSON response                                           │
│    - Cached for 5 minutes (optional)                         │
└───────────────────────────────────────────────────────────────┘
```

## Scalability Considerations

### Current Scale
- Up to 10K users: ✅ Works great
- Up to 100K jobs: ✅ Performant
- Up to 1M relationships: ✅ Fast queries

### Future Enhancements
- **Caching**: Redis for hot recommendations
- **Batch Processing**: Background job for bulk syncs
- **Sharding**: For 100K+ users
- **Read Replicas**: For high-traffic scenarios

## Monitoring & Maintenance

### Health Checks
```typescript
GET /api/graph/sync/status
// Returns node counts, relationship counts
```

### Regular Tasks
1. **Weekly**: Check graph statistics
2. **Monthly**: Optimize indexes
3. **Quarterly**: Review query performance
4. **As needed**: Resync data if drift detected

### Troubleshooting
```typescript
// Re-initialize schema
npm run init-neo4j

// Full data resync
npm run sync-graph

// Check connection
curl http://localhost:3000/api/graph/sync/status
```

## Security

### Authentication
- All API routes require user authentication
- Neo4j credentials in environment variables
- No direct Neo4j access from frontend

### Data Privacy
- Only sync public profile data
- Sensitive fields excluded
- User controls data visibility

## Cost Analysis

### Neo4j AuraDB Free Tier
- ✅ Up to 50K nodes
- ✅ Up to 175K relationships
- ✅ 1GB storage
- ✅ Perfect for MVP and small-medium apps

### Upgrade Path
- **Professional**: $65/month (200K nodes)
- **Enterprise**: Custom pricing

---

**Built with ❤️ for FYPHire**
