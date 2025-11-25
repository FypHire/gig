import { NextRequest, NextResponse } from 'next/server'
import { KnowledgeGraph } from '@/lib/knowledgeGraph'

/**
 * GET /api/graph/recommendations
 * Get personalized recommendations based on knowledge graph analysis
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const userId = searchParams.get('userId')
    const type = searchParams.get('type') || 'jobs' // jobs, courses, skills, roadmaps, users
    const limit = parseInt(searchParams.get('limit') || '10')

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'userId is required' },
        { status: 400 }
      )
    }

    let recommendations

    switch (type) {
      case 'jobs':
        recommendations = await KnowledgeGraph.getJobRecommendations(userId, limit)
        break
      
      case 'courses':
        recommendations = await KnowledgeGraph.getCourseRecommendations(userId, limit)
        break
      
      case 'skills':
        recommendations = await KnowledgeGraph.getSkillRecommendations(userId, limit)
        break
      
      case 'roadmaps':
        recommendations = await KnowledgeGraph.getRoadmapRecommendations(userId, limit)
        break
      
      case 'users':
        recommendations = await KnowledgeGraph.getSimilarUsers(userId, limit)
        break
      
      case 'network-jobs':
        recommendations = await KnowledgeGraph.getNetworkJobRecommendations(userId, limit)
        break
      
      default:
        return NextResponse.json(
          { success: false, error: 'Invalid recommendation type' },
          { status: 400 }
        )
    }

    return NextResponse.json({
      success: true,
      type,
      data: recommendations,
      count: recommendations.length
    })

  } catch (error: any) {
    console.error('Error getting recommendations:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to get recommendations' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/graph/recommendations
 * Get comprehensive recommendations (all types)
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, types = ['jobs', 'courses', 'skills'], limits = {} } = body

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'userId is required' },
        { status: 400 }
      )
    }

    const recommendations: any = {}

    // Fetch all requested recommendation types in parallel
    const promises = types.map(async (type: string) => {
      const limit = limits[type] || 10
      
      switch (type) {
        case 'jobs':
          recommendations.jobs = await KnowledgeGraph.getJobRecommendations(userId, limit)
          break
        case 'courses':
          recommendations.courses = await KnowledgeGraph.getCourseRecommendations(userId, limit)
          break
        case 'skills':
          recommendations.skills = await KnowledgeGraph.getSkillRecommendations(userId, limit)
          break
        case 'roadmaps':
          recommendations.roadmaps = await KnowledgeGraph.getRoadmapRecommendations(userId, limit)
          break
        case 'users':
          recommendations.similarUsers = await KnowledgeGraph.getSimilarUsers(userId, limit)
          break
        case 'network-jobs':
          recommendations.networkJobs = await KnowledgeGraph.getNetworkJobRecommendations(userId, limit)
          break
      }
    })

    await Promise.all(promises)

    return NextResponse.json({
      success: true,
      data: recommendations
    })

  } catch (error: any) {
    console.error('Error getting comprehensive recommendations:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to get recommendations' },
      { status: 500 }
    )
  }
}
