import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../lib/mongodb'
import User from '../../../../../models/User'

export const dynamic = 'force-dynamic'

// GET /api/users/[id]/synced - Get synced users
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB()
    
    const { id: userId } = await params
    const limit = parseInt(request.nextUrl.searchParams.get('limit') || '20')
    const page = parseInt(request.nextUrl.searchParams.get('page') || '1')
    
    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    // Find the user and populate syncedUsers
    const user = await User.findById(userId)
      .populate('syncedUsers', 'name email profilePicture isProfessional professionalDetails')
      .select('syncedUsers')
      .lean()

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    const syncedUsers = user.syncedUsers || []
    const total = syncedUsers.length
    const skip = (page - 1) * limit
    const paginatedSyncedUsers = syncedUsers.slice(skip, skip + limit)

    return NextResponse.json({
      success: true,
      syncedUsers: paginatedSyncedUsers,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error fetching synced users:', error)
    return NextResponse.json(
      { error: 'Failed to fetch synced users' },
      { status: 500 }
    )
  }
}

