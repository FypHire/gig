import { NextRequest, NextResponse } from 'next/server'
import { KnowledgeGraph } from '@/lib/knowledgeGraph'

export const dynamic = 'force-dynamic'

/**
 * GET /api/graph/skill-gap
 * Analyze skill gaps for a user against a specific job
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const userId = searchParams.get('userId')
    const jobId = searchParams.get('jobId')

    if (!userId || !jobId) {
      return NextResponse.json(
        { success: false, error: 'userId and jobId are required' },
        { status: 400 }
      )
    }

    const analysis = await KnowledgeGraph.analyzeSkillGap(userId, jobId)

    if (!analysis) {
      return NextResponse.json(
        { success: false, error: 'Job not found or analysis failed' },
        { status: 404 }
      )
    }

    // Get course recommendations for missing skills
    const missingSkills = analysis.missingSkills || []
    let courseRecommendations = []

    if (missingSkills.length > 0) {
      // Use existing course recommendation system
      courseRecommendations = await KnowledgeGraph.getCourseRecommendations(userId, 5)
    }

    return NextResponse.json({
      success: true,
      data: {
        ...analysis,
        matchPercentage: Math.round((analysis.matchPercentage || 0) * 100),
        courseRecommendations
      }
    })

  } catch (error: any) {
    console.error('Error analyzing skill gap:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to analyze skill gap' },
      { status: 500 }
    )
  }
}
