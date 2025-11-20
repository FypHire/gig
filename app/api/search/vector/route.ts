import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import { vectorSearch, hybridSearch } from '@/lib/vectorSearch'
import User from '@/models/User'
import JobOpening from '@/models/JobOpening'
import JobPost from '@/models/JobPost'
import SocialPost from '@/models/SocialPost'

/**
 * POST /api/search/vector
 * Perform vector search across multiple collections
 */
export async function POST(request: NextRequest) {
  try {
    await connectDB()

    const body = await request.json()
    const {
      query,
      collections = ['users', 'jobOpenings', 'jobPosts', 'socialPosts'], // Which collections to search
      searchType = 'vector', // 'vector' or 'hybrid'
      limit = 10,
      minScore = 0.6
    } = body

    if (!query || typeof query !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Query text is required' },
        { status: 400 }
      )
    }

    const results: any = {}

    // Search users
    if (collections.includes('users')) {
      try {
        const userResults = searchType === 'hybrid'
          ? await hybridSearch(
              User,
              query,
              ['name', 'bio', 'skills', 'interests'],
              'profileEmbedding',
              { limit, minScore }
            )
          : await vectorSearch(
              User,
              query,
              'profileEmbedding',
              { limit, minScore }
            )

        results.users = userResults.map(r => ({
          ...r.document.toObject(),
          searchScore: r.score
        }))
      } catch (error: any) {
        console.error('User search error:', error)
        results.users = { error: error.message }
      }
    }

    // Search job openings (admin-created)
    if (collections.includes('jobOpenings')) {
      try {
        const jobResults = searchType === 'hybrid'
          ? await hybridSearch(
              JobOpening,
              query,
              ['title', 'company', 'content', 'requirements', 'tags'],
              'contentEmbedding',
              { 
                limit, 
                minScore,
                filter: { status: { $in: ['active', 'closing-soon'] } }
              }
            )
          : await vectorSearch(
              JobOpening,
              query,
              'contentEmbedding',
              { 
                limit, 
                minScore,
                filter: { status: { $in: ['active', 'closing-soon'] } }
              }
            )

        results.jobOpenings = jobResults.map(r => ({
          ...r.document,
          searchScore: r.score
        }))
      } catch (error: any) {
        console.error('Job opening search error:', error)
        results.jobOpenings = { error: error.message }
      }
    }

    // Search job posts (organization-created)
    if (collections.includes('jobPosts')) {
      try {
        const jobPostResults = searchType === 'hybrid'
          ? await hybridSearch(
              JobPost,
              query,
              ['title', 'shortDescription', 'detailedDescription', 'skillsRequired', 'tags'],
              'contentEmbedding',
              { 
                limit, 
                minScore,
                filter: { isActive: true }
              }
            )
          : await vectorSearch(
              JobPost,
              query,
              'contentEmbedding',
              { 
                limit, 
                minScore,
                filter: { isActive: true }
              }
            )

        results.jobPosts = jobPostResults.map(r => ({
          ...r.document,
          searchScore: r.score
        }))
      } catch (error: any) {
        console.error('Job post search error:', error)
        results.jobPosts = { error: error.message }
      }
    }

    // Search social posts (includes posts, jobs, gigs)
    if (collections.includes('socialPosts')) {
      try {
        const socialPostResults = searchType === 'hybrid'
          ? await hybridSearch(
              SocialPost,
              query,
              ['content', 'hashtags', 'location'],
              'contentEmbedding',
              { limit, minScore }
            )
          : await vectorSearch(
              SocialPost,
              query,
              'contentEmbedding',
              { limit, minScore }
            )

        results.socialPosts = socialPostResults.map(r => ({
          ...r.document,
          searchScore: r.score
        }))
      } catch (error: any) {
        console.error('Social post search error:', error)
        results.socialPosts = { error: error.message }
      }
    }

    return NextResponse.json({
      success: true,
      query,
      results,
      searchType,
      totalResults: Object.keys(results).reduce((sum, key) => {
        return sum + (Array.isArray(results[key]) ? results[key].length : 0)
      }, 0)
    })

  } catch (error: any) {
    console.error('Vector search error:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
