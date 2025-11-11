# AI Semantic Search Implementation Guide

## Overview
AI-powered semantic search has been implemented in the Job Feed to understand natural language queries and provide more relevant results.

## How It Works

### 1. **Natural Language Understanding**
- Uses OpenRouter's Llama 3.2 model (free tier)
- Converts queries like "show me latest react developer roles" into structured search parameters
- Extracts: keywords, job type, seniority, location, salary, recency

### 2. **Intelligent Filtering**
- **Job Posts**: Filters based on title, description, skills, tags, location, salary
- **Social Posts**: Filters job-related posts only (excludes casual posts like "hey")
  - Must contain job keywords OR be marked as job/gig post
  - Must mention job-related terms (hiring, position, developer, etc.)
- Matches across multiple fields
- Applies context-aware filtering (e.g., "senior" matches job titles)

### 3. **Relevance Ranking**
- Scores both jobs and social posts based on keyword matches
- Boosts exact matches and recent posts
- Prioritizes job/gig posts over regular social posts
- Considers engagement (likes, comments) for social posts
- Sorts by relevance score

## Usage

### For Users:
1. Type a natural language query (minimum 10 characters)
2. Click the ✨ Sparkles icon to activate AI search
3. See "AI Search Active" badge when enabled
4. Results are filtered and ranked by relevance

### Example Queries:
- "show me latest react developer roles"
- "senior backend engineer jobs in London paying over 80k"
- "remote python internships"
- "full-time frontend positions posted this week"
- "junior data scientist roles"
- "people hiring for react developers" (finds both job posts AND social posts about hiring)

## Technical Details

### Files Created:
1. **`app/api/search/semantic/route.ts`** - API endpoint for AI query analysis
2. **`app/utils/semanticSearch.ts`** - Utility functions for filtering and ranking
3. **Updated `app/dashboard/components/JobFeed.tsx`** - UI integration

### API Endpoint:
```
POST /api/search/semantic
Body: { query: string }
Response: { searchParams: SemanticSearchParams }
```

### Search Parameters:
```typescript
interface SemanticSearchParams {
  keywords: string[]        // Extracted job-related keywords
  jobType: string | null    // Full-time, Part-time, Contract, etc.
  seniority: string | null  // Junior, Mid, Senior, Lead, Executive
  location: string | null   // Location preference
  salary: string | null     // Minimum salary expectation
  recency: string | null    // today, week, month, all
  intent: string            // Brief description of search intent
}
```

## Configuration

### Environment Variables Required:
- `OPENROUTER_API_KEY` - Your OpenRouter API key (already configured)
- `NEXT_PUBLIC_SITE_URL` - Your site URL (optional)

### Model Used:
- **meta-llama/llama-3.2-3b-instruct:free** (Free tier, no cost)
- Temperature: 0.3 (for consistent results)
- Max tokens: 500

## Features

### ✅ Implemented:
- Natural language query parsing
- Multi-field keyword matching
- Job type filtering
- Seniority level detection
- Location-based filtering
- Salary range filtering
- Recency filtering (today/week/month)
- **Dual search**: Job posts + Job-related social posts
- **Smart filtering**: Excludes casual posts (e.g., "hey", "how are you")
- Relevance scoring and ranking
- Visual indicators (Sparkles icon, badge)
- Loading states

### 🎯 Benefits:
- Better search results for complex queries
- Understands user intent
- No need to remember exact keywords
- Contextual understanding (e.g., "latest" = recent posts)
- Improved user experience

## Fallback Behavior

If AI search fails or query is too short:
- Falls back to regular keyword search
- No error shown to user
- Seamless experience

## Performance

- AI analysis: ~1-2 seconds
- Filtering: Instant (client-side)
- No impact on regular search
- Caches results until query changes

## Future Enhancements

Possible improvements:
1. Save search history
2. Suggested queries
3. Search analytics
4. Multi-language support
5. Company-specific search
6. Skill-based matching with user profile
7. Salary negotiation insights

## Troubleshooting

### AI Search Not Working:
1. Check OPENROUTER_API_KEY is set
2. Verify query is at least 10 characters
3. Check browser console for errors
4. Ensure OpenRouter API is accessible

### Poor Results:
1. Try more specific queries
2. Include job titles, skills, or locations
3. Use complete sentences
4. Avoid very short queries

## Cost

- **FREE** - Uses OpenRouter's free tier
- No additional costs
- No rate limits for reasonable usage

---

**Implementation Date:** November 8, 2025
**Status:** ✅ Production Ready
