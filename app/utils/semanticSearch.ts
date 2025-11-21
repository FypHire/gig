export interface SemanticSearchParams {
  keywords: string[]
  jobType: string | null
  seniority: string | null
  location: string | null
  salary: string | null
  recency: 'today' | 'week' | 'month' | 'all' | null
  intent: string
}

export async function analyzeSearchQuery(query: string): Promise<SemanticSearchParams | null> {
  try {
    const response = await fetch('/api/search/semantic', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ query })
    })

    if (!response.ok) {
      throw new Error('Failed to analyze query')
    }

    const data = await response.json()
    return data.searchParams
  } catch (error) {
    console.error('Semantic search error:', error)
    return null
  }
}

export function filterJobsBySemanticParams(jobs: any[], params: SemanticSearchParams): any[] {
  return jobs.filter(job => {
    // Keywords matching (check title, description, skills, tags)
    const keywordMatch = params.keywords.length === 0 || params.keywords.some(keyword => {
      const kw = keyword.toLowerCase()
      return (
        job.title?.toLowerCase().includes(kw) ||
        job.shortDescription?.toLowerCase().includes(kw) ||
        job.company?.toLowerCase().includes(kw) ||
        job.skillsRequired?.some((skill: string) => skill.toLowerCase().includes(kw)) ||
        job.tags?.some((tag: string) => tag.toLowerCase().includes(kw)) ||
        job.jobType?.toLowerCase().includes(kw)
      )
    })

    if (!keywordMatch) return false

    // Job type matching
    if (params.jobType) {
      const jobTypeMatch = 
        job.jobType?.toLowerCase().includes(params.jobType.toLowerCase()) ||
        job.location?.toLowerCase().includes(params.jobType.toLowerCase())
      if (!jobTypeMatch) return false
    }

    // Seniority matching
    if (params.seniority) {
      const seniorityMatch = 
        job.title?.toLowerCase().includes(params.seniority.toLowerCase()) ||
        job.shortDescription?.toLowerCase().includes(params.seniority.toLowerCase())
      if (!seniorityMatch) return false
    }

    // Location matching
    if (params.location && params.location !== 'Remote') {
      const locationMatch = job.location?.toLowerCase().includes(params.location.toLowerCase())
      if (!locationMatch) return false
    }

    // Salary matching
    if (params.salary) {
      const salaryNum = parseInt(params.salary)
      if (job.salary) {
        // Extract numbers from salary string
        const jobSalaryMatch = job.salary.match(/\d+/)
        if (jobSalaryMatch) {
          const jobSalaryNum = parseInt(jobSalaryMatch[0])
          if (jobSalaryNum < salaryNum) return false
        }
      }
    }

    // Recency matching
    if (params.recency && params.recency !== 'all') {
      const now = new Date()
      const jobDate = new Date(job.createdAt || job.postedDate)
      const daysDiff = Math.floor((now.getTime() - jobDate.getTime()) / (1000 * 60 * 60 * 24))

      switch (params.recency) {
        case 'today':
          if (daysDiff > 1) return false
          break
        case 'week':
          if (daysDiff > 7) return false
          break
        case 'month':
          if (daysDiff > 30) return false
          break
      }
    }

    return true
  })
}

export function filterSocialPostsBySemanticParams(posts: any[], params: SemanticSearchParams): any[] {
  return posts.filter(post => {
    // Only include posts with job-related keywords (exclude casual posts like "hey")
    const hasJobKeywords = params.keywords.length === 0 || params.keywords.some(keyword => {
      const kw = keyword.toLowerCase()
      return (
        post.content?.toLowerCase().includes(kw) ||
        post.title?.toLowerCase().includes(kw) ||
        post.hashtags?.some((tag: string) => tag.toLowerCase().includes(kw))
      )
    })

    if (!hasJobKeywords) return false

    // Additional filter: post must be job-related (has job/gig postType OR mentions job keywords)
    const isJobRelated = 
      post.postType === 'job' || 
      post.postType === 'gig' ||
      /\b(job|hiring|position|role|developer|engineer|designer|manager|intern|work|opportunity|apply|career)\b/i.test(post.content || '')

    if (!isJobRelated) return false

    // Recency matching
    if (params.recency && params.recency !== 'all') {
      const now = new Date()
      const postDate = new Date(post.createdAt)
      const daysDiff = Math.floor((now.getTime() - postDate.getTime()) / (1000 * 60 * 60 * 24))

      switch (params.recency) {
        case 'today':
          if (daysDiff > 1) return false
          break
        case 'week':
          if (daysDiff > 7) return false
          break
        case 'month':
          if (daysDiff > 30) return false
          break
      }
    }

    return true
  })
}

export function rankJobsByRelevance(jobs: any[], params: SemanticSearchParams): any[] {
  return jobs.map(job => {
    let score = 0

    // Score based on keyword matches
    params.keywords.forEach(keyword => {
      const kw = keyword.toLowerCase()
      if (job.title?.toLowerCase().includes(kw)) score += 10
      if (job.shortDescription?.toLowerCase().includes(kw)) score += 5
      if (job.skillsRequired?.some((skill: string) => skill.toLowerCase().includes(kw))) score += 7
      if (job.tags?.some((tag: string) => tag.toLowerCase().includes(kw))) score += 3
    })

    // Boost for exact job type match
    if (params.jobType && job.jobType?.toLowerCase() === params.jobType.toLowerCase()) {
      score += 15
    }

    // Boost for seniority match
    if (params.seniority && job.title?.toLowerCase().includes(params.seniority.toLowerCase())) {
      score += 10
    }

    // Boost for location match
    if (params.location && job.location?.toLowerCase().includes(params.location.toLowerCase())) {
      score += 8
    }

    // Boost for recent posts
    if (job.createdAt) {
      const daysSincePosted = Math.floor((Date.now() - new Date(job.createdAt).getTime()) / (1000 * 60 * 60 * 24))
      if (daysSincePosted < 7) score += 5
      if (daysSincePosted < 1) score += 10
    }

    return { ...job, relevanceScore: score }
  }).sort((a, b) => b.relevanceScore - a.relevanceScore)
}

export function rankSocialPostsByRelevance(posts: any[], params: SemanticSearchParams): any[] {
  return posts.map(post => {
    let score = 0

    // Score based on keyword matches in content
    params.keywords.forEach(keyword => {
      const kw = keyword.toLowerCase()
      const content = (post.content || '').toLowerCase()
      
      // Count occurrences for better scoring
      const occurrences = (content.match(new RegExp(kw, 'gi')) || []).length
      score += occurrences * 5
      
      if (post.title?.toLowerCase().includes(kw)) score += 8
      if (post.hashtags?.some((tag: string) => tag.toLowerCase().includes(kw))) score += 6
    })

    // Boost for job/gig posts
    if (post.postType === 'job') score += 20
    if (post.postType === 'gig') score += 15

    // Boost for recent posts
    if (post.createdAt) {
      const daysSincePosted = Math.floor((Date.now() - new Date(post.createdAt).getTime()) / (1000 * 60 * 60 * 24))
      if (daysSincePosted < 7) score += 5
      if (daysSincePosted < 1) score += 10
    }

    // Boost for engagement (likes, comments)
    score += (post.likeCount || 0) * 0.5
    score += (post.commentCount || 0) * 1

    return { ...post, relevanceScore: score }
  }).sort((a, b) => b.relevanceScore - a.relevanceScore)
}
