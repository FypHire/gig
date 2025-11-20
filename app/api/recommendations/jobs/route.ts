import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import { findSimilar } from '@/lib/vectorSearch'
import { generateEmbedding, prepareTextForEmbedding } from '@/lib/vectorEmbeddings'
import User from '@/models/User'
import JobOpening from '@/models/JobOpening'

/**
 * GET /api/recommendations/jobs?userId=xxx
 * Get personalized job recommendations based on user profile
 */
export async function GET(request: NextRequest) {
  try {
    await connectDB()

    const searchParams = request.nextUrl.searchParams
    const userId = searchParams.get('userId')
    const limit = parseInt(searchParams.get('limit') || '10')

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'userId is required' },
        { status: 400 }
      )
    }

    // Get user profile
    const user = await User.findById(userId)
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      )
    }

    // Generate or use existing user profile embedding
    let userEmbedding = user.profileEmbedding

    if (!userEmbedding || userEmbedding.length === 0) {
      // Generate embedding from user profile
      const profileText = prepareTextForEmbedding({
        name: user.name,
        bio: user.bio,
        skills: user.skills,
        aiSkills: user.aiSkills,
        aiSummary: user.aiSummary,
        experience: user.experience,
        education: user.education,
        aiEducation: user.aiEducation
      })

      userEmbedding = await generateEmbedding(profileText)

      // Save embedding to user profile for future use
      user.profileEmbedding = userEmbedding
      await user.save()
    }

    // Find similar job openings
    const recommendations = await findSimilar(
      JobOpening,
      userEmbedding,
      'contentEmbedding',
      {
        limit,
        minScore: 0.6,
        filter: { 
          status: { $in: ['active', 'closing-soon'] }
        }
      }
    )

    return NextResponse.json({
      success: true,
      userId,
      recommendations: recommendations.map(r => ({
        ...r.document,
        matchScore: r.score,
        matchReason: getMatchReason(r.score)
      }))
    })

  } catch (error: any) {
    console.error('Job recommendations error:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/recommendations/jobs
 * Get job recommendations based on custom criteria (without user profile)
 */
export async function POST(request: NextRequest) {
  try {
    await connectDB()

    const body = await request.json()
    const {
      skills = [],
      experience = '',
      location = '',
      jobType = '',
      limit = 10
    } = body

    // Create search text from criteria
    const searchText = prepareTextForEmbedding({
      skills,
      experience,
      location,
      jobType
    })

    if (!searchText) {
      return NextResponse.json(
        { success: false, error: 'At least one search criterion is required' },
        { status: 400 }
      )
    }

    // Generate embedding
    const queryEmbedding = await generateEmbedding(searchText)

    // Find similar jobs
    const filter: any = { status: { $in: ['active', 'closing-soon'] } }
    
    if (location) {
      filter.location = { $regex: location, $options: 'i' }
    }
    
    if (jobType) {
      filter.jobType = jobType
    }

    const recommendations = await findSimilar(
      JobOpening,
      queryEmbedding,
      'contentEmbedding',
      {
        limit,
        minScore: 0.6,
        filter
      }
    )

    return NextResponse.json({
      success: true,
      criteria: { skills, experience, location, jobType },
      recommendations: recommendations.map(r => ({
        ...r.document,
        matchScore: r.score,
        matchReason: getMatchReason(r.score)
      }))
    })

  } catch (error: any) {
    console.error('Job recommendations error:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}

function getMatchReason(score: number): string {
  if (score >= 0.9) return 'Excellent match'
  if (score >= 0.8) return 'Great match'
  if (score >= 0.7) return 'Good match'
  if (score >= 0.6) return 'Decent match'
  return 'Potential match'
}
