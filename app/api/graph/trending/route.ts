import { NextRequest, NextResponse } from 'next/server'
import { KnowledgeGraph } from '@/lib/knowledgeGraph'

export const dynamic = 'force-dynamic'

/**
 * GET /api/graph/trending
 * Get trending skills and market insights
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const limit = parseInt(searchParams.get('limit') || '20')

    const trendingSkills = await KnowledgeGraph.getTrendingSkills(limit)

    return NextResponse.json({
      success: true,
      data: trendingSkills
    })

  } catch (error: any) {
    console.error('Error getting trending skills:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to get trending skills' },
      { status: 500 }
    )
  }
}
