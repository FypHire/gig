import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../lib/mongodb'
import User from '../../../../../models/User'

export const dynamic = 'force-dynamic'

// GET /api/users/[id]/followers - Get followers of a user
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

    // Find the user and populate followers
    const user = await User.findById(userId)
      .populate('followers', 'name email profilePicture isProfessional professionalDetails')
      .select('followers')
      .lean()

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    const followers = user.followers || []
    const total = followers.length
    const skip = (page - 1) * limit
    const paginatedFollowers = followers.slice(skip, skip + limit)

    return NextResponse.json({
      success: true,
      followers: paginatedFollowers,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error fetching followers:', error)
    return NextResponse.json(
      { error: 'Failed to fetch followers' },
      { status: 500 }
    )
  }
}
