import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../../lib/mongodb'
import User from '../../../../../../models/User'

export const dynamic = 'force-dynamic'

// GET /api/users/[id]/saved/[postId] - Check if a specific post is saved by the user
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; postId: string }> }
) {
  try {
    await connectDB()

    const { id: userId, postId } = await params

    if (!userId || !postId) {
      return NextResponse.json(
        { error: 'User ID and Post ID are required' },
        { status: 400 }
      )
    }

    // Find the user and check if post is in savedPosts or savedJobs
    const user = await User.findById(userId)
      .select('savedPosts savedJobs')
      .lean() as any

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Check both savedPosts and savedJobs arrays
    const savedPostIds = (user.savedPosts || []).map((id: any) => id.toString())
    const savedJobIds = (user.savedJobs || []).map((id: any) => id.toString())
    
    const isSaved = savedPostIds.includes(postId) || savedJobIds.includes(postId)

    return NextResponse.json({
      success: true,
      isSaved,
      postId
    })

  } catch (error) {
    console.error('Error checking saved status:', error)
    return NextResponse.json(
      { error: 'Failed to check saved status' },
      { status: 500 }
    )
  }
}
