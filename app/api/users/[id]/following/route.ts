import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../lib/mongodb'
import User from '../../../../../models/User'

export const dynamic = 'force-dynamic'

// GET /api/users/[id]/following - Get users that a user is following
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()
    
    const userId = params.id
    const limit = parseInt(request.nextUrl.searchParams.get('limit') || '20')
    const page = parseInt(request.nextUrl.searchParams.get('page') || '1')
    
    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    // Find the user and populate following
    const user = await User.findById(userId)
      .populate('following', 'name email profilePicture isProfessional professionalDetails')
      .select('following')
      .lean()

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    const following = user.following || []
    const total = following.length
    const skip = (page - 1) * limit
    const paginatedFollowing = following.slice(skip, skip + limit)

    return NextResponse.json({
      success: true,
      following: paginatedFollowing,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error fetching following:', error)
    return NextResponse.json(
      { error: 'Failed to fetch following' },
      { status: 500 }
    )
  }
}
