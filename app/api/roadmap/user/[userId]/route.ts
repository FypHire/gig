import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Roadmap from '@/models/Roadmap'

// GET - Fetch user's roadmaps
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    await dbConnect()

    const { userId } = await params
    // Optimized query with selective fields (exclude large nested data)
    const roadmaps = await Roadmap.find({ userId })
      .select('userId title goal description assessmentData visualizationType currentLevel overallProgress status createdAt updatedAt lastAccessedAt')
      .sort({ lastAccessedAt: -1 })
      .lean()

    const response = NextResponse.json({
      success: true,
      data: roadmaps
    })
    
    // Add caching headers (1 minute for user roadmaps)
    response.headers.set('Cache-Control', 'private, s-maxage=60, stale-while-revalidate=120')
    
    return response

  } catch (error: any) {
    console.error('Error fetching roadmaps:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch roadmaps' },
      { status: 500 }
    )
  }
}
