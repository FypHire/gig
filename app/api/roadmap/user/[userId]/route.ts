import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Roadmap from '@/models/Roadmap'

// GET - Fetch user's roadmaps
export async function GET(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    await dbConnect()

    const roadmaps = await Roadmap.find({ userId: params.userId })
      .sort({ lastAccessedAt: -1 })
      .lean()

    return NextResponse.json({
      success: true,
      data: roadmaps
    })

  } catch (error: any) {
    console.error('Error fetching roadmaps:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch roadmaps' },
      { status: 500 }
    )
  }
}
