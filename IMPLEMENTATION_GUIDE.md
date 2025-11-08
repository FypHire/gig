# AI Resume Analysis Implementation Guide

## Overview
This system analyzes uploaded resumes using AI to generate:
- Professional summary
- Skills extraction
- Experience level
- Education highlights
- Tags for job matching

## Architecture

### 1. **Upload Flow**
```
User uploads PDF → Store file → Trigger AI analysis → Update profile
```

### 2. **Components Created**

#### Backend API
- **`/api/resume/analyze/route.ts`** - Main analysis endpoint
  - Accepts: userId, resumeText, resumeUrl
  - Returns: summary, skills, tags, experience, education

#### Database Schema
- **`models/User.ts`** - Added AI fields:
  - `aiSummary`: Professional summary
  - `aiTags`: Array of tags for matching
  - `aiSkills`: Extracted skills
  - `aiExperience`: Experience level
  - `aiEducation`: Education highlights
  - `lastResumeAnalysis`: Timestamp

#### Utilities
- **`app/utils/resumeAnalyzer.ts`** - Client-side helper functions

## Setup Instructions

### 1. Install Required Packages

```bash
# For PDF text extraction (backend)
npm install pdf-parse

# For client-side PDF parsing (optional)
npm install pdfjs-dist
```

### 2. Configure AI Provider

#### OpenRouter (Recommended - FREE!)
Add to `.env`:
```env
OPENROUTER_API_KEY=sk-or-v1-your-key-here
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

**Get your free API key**: https://openrouter.ai/keys

**Free Models Available**:
- `google/gemini-flash-1.5` - Fast, free, excellent quality ✅
- `meta-llama/llama-3.2-3b-instruct:free` - Good for general tasks
- `mistralai/mistral-7b-instruct:free` - Balanced performance
- `qwen/qwen-2-7b-instruct:free` - Good multilingual support

**Cost**: **$0.00** (completely free!)

### 3. Update Environment Variables

```env
# OpenRouter API (FREE!)
OPENROUTER_API_KEY=sk-or-v1-your-key-here
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Optional: Fallback to OpenAI if needed
OPENAI_API_KEY=sk-...
```

## Usage

### Automatic Analysis
When a user uploads a resume in EditProfileModal, the system:
1. Uploads the file
2. Triggers background AI analysis
3. Updates user profile with extracted data

### Manual Trigger
```typescript
import { analyzeResume } from '@/app/utils/resumeAnalyzer'

const analysis = await analyzeResume(userId, resumeText, resumeUrl)
console.log(analysis.summary)
console.log(analysis.skills)
console.log(analysis.tags)
```

## AI Providers Comparison

| Provider | Cost/Resume | Speed | Quality | Setup |
|----------|-------------|-------|---------|-------|
| **OpenRouter (Gemini Flash)** | **$0.00** | **Very Fast** | **Excellent** | **Easy** ✅ |
| OpenRouter (Llama 3.2) | $0.00 | Fast | Good | Easy |
| OpenAI GPT-4o-mini | $0.001 | Fast | Excellent | Easy |
| Anthropic Claude | $0.002 | Fast | Excellent | Easy |
| Local (Ollama) | Free | Slow | Good | Medium |
| Fallback (Keywords) | Free | Instant | Basic | None |

**Recommended**: OpenRouter with Gemini Flash 1.5 - Free, fast, and excellent quality!

## Recommendation Algorithm

Use the AI-generated data for:

### 1. Job Matching
```typescript
// Match jobs based on AI tags and skills
const matchingJobs = jobs.filter(job => 
  job.requiredSkills.some(skill => 
    user.aiSkills.includes(skill) || 
    user.aiTags.includes(skill)
  )
)
```

### 2. User Recommendations
```typescript
// Find similar users
const similarUsers = users.filter(u => 
  u.aiTags.some(tag => user.aiTags.includes(tag))
)
```

### 3. Content Personalization
```typescript
// Show relevant content based on experience level
if (user.aiExperience === 'senior') {
  showSeniorLevelJobs()
} else if (user.aiExperience === 'entry') {
  showEntryLevelJobs()
}
```

## Advanced Features (Future)

### 1. Real-time Analysis
- Use WebSockets to show progress
- Stream AI responses

### 2. Multi-language Support
- Detect resume language
- Translate to English for analysis

### 3. Resume Scoring
- Score resume quality (1-100)
- Suggest improvements

### 4. Skills Gap Analysis
- Compare user skills with job requirements
- Suggest courses/certifications

### 5. Career Path Prediction
- Predict next career move
- Suggest relevant positions

## Performance Optimization

### 1. Caching
```typescript
// Cache analysis results for 30 days
const cacheKey = `resume_analysis_${userId}`
const cached = await redis.get(cacheKey)
if (cached) return JSON.parse(cached)
```

### 2. Queue System
```typescript
// Use Bull or BullMQ for background processing
import Queue from 'bull'

const resumeQueue = new Queue('resume-analysis')
resumeQueue.process(async (job) => {
  await analyzeResume(job.data.userId, job.data.resumeText)
})
```

### 3. Batch Processing
- Process multiple resumes in parallel
- Use worker threads for CPU-intensive tasks

## Security Considerations

1. **Data Privacy**
   - Don't store raw resume text
   - Only keep extracted metadata
   - Comply with GDPR/CCPA

2. **Rate Limiting**
   - Limit analysis requests per user
   - Prevent API abuse

3. **Input Validation**
   - Sanitize resume text
   - Validate file types
   - Check file sizes

## Monitoring

Track these metrics:
- Analysis success rate
- Average processing time
- AI API costs
- User satisfaction with recommendations

## Testing

```typescript
// Test the analysis endpoint
const testResume = `
John Doe
Senior Software Engineer
Skills: JavaScript, React, Node.js, Python
Experience: 5 years at Tech Corp
Education: BS Computer Science
`

const result = await analyzeResume('test-user-id', testResume)
expect(result.skills).toContain('JavaScript')
expect(result.experience).toBe('senior')
```

## Troubleshooting

### Issue: PDF text extraction fails
**Solution**: Install pdf-parse: `npm install pdf-parse`

### Issue: AI API timeout
**Solution**: Increase timeout or use streaming

### Issue: Poor quality analysis
**Solution**: Improve prompt engineering or use better model

### Issue: High costs
**Solution**: Use gpt-4o-mini or local model

## Next Steps

1. ✅ Install pdf-parse
2. ✅ Add OpenAI API key
3. ✅ Test with sample resume
4. ✅ Monitor costs and performance
5. ✅ Implement recommendation algorithm
6. ✅ Add user feedback mechanism
