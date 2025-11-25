import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../lib/mongodb'
import JobPost from '../../../../../models/JobPost'
import Like from '../../../../../models/Like'
import User from '../../../../../models/User'
import Notification from '../../../../../models/Notification'

export const dynamic = 'force-dynamic'

// POST /api/jobs/[id]/like - Toggle like on a job post
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const params = await context.params
    await connectDB()
    
    const jobId = params.id
    const body = await request.json()
    const { userId } = body
    
    if (!jobId || !userId) {
      return NextResponse.json(
        { error: 'Job ID and user ID are required' },
        { status: 400 }
      )
    }

    // Verify user exists
    const user = await User.findById(userId)
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Find the job post
    const job = await JobPost.findById(jobId)
    if (!job) {
      return NextResponse.json(
        { error: 'Job post not found' },
        { status: 404 }
      )
    }

    // Check if user has already liked the job (using separate Like collection)
    const existingLike = await Like.findOne({
      userId,
      targetId: jobId,
      targetType: 'job'
    })

    const isLiked = !!existingLike
    
    if (isLiked) {
      // Unlike: Remove from Like collection and decrement counter
      await Like.deleteOne({ _id: existingLike._id })
      await JobPost.updateOne(
        { _id: jobId },
        { $inc: { likeCount: -1 } }
      )
    } else {
      // Like: Add to Like collection and increment counter
      await Like.create({
        userId,
        targetId: jobId,
        targetType: 'job'
      })
      await JobPost.updateOne(
        { _id: jobId },
        { $inc: { likeCount: 1 } }
      )
    }

    // Get updated like count
    const updatedJob = await JobPost.findById(jobId).select('likeCount').lean() as any
    const likeCount = updatedJob?.likeCount || 0

    // Create notification for job author when someone likes (only on like, not unlike)
    try {
      if (!isLiked && job.postedBy && job.postedBy.toString() !== userId) {
        const liker = await User.findById(userId).select('name')
        const likerName = liker?.name || 'Someone'
        
        await Notification.create({
          userId: job.postedBy.toString(),
          type: 'like',
          title: 'New Like',
          message: `${likerName} liked your job post`,
          actionUrl: `/dashboard/job/${jobId}`,
          metadata: {
            jobId: jobId,
            fromUserId: userId,
            fromUserName: likerName
          },
          read: false
        })
      }
    } catch (notificationError) {
      // Log error but don't fail the like action
      console.error('Error creating like notification:', notificationError)
    }

    return NextResponse.json({
      success: true,
      message: isLiked ? 'Job unliked successfully' : 'Job liked successfully',
      isLiked: !isLiked,
      likeCount
    })
  } catch (error) {
    console.error('Error toggling job like:', error)
    return NextResponse.json(
      { error: 'Failed to toggle like' },
      { status: 500 }
    )
  }
}

// GET /api/jobs/[id]/like - Check if user has liked the job and get like count
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const params = await context.params
    await connectDB()
    
    const jobId = params.id
    const userId = request.nextUrl.searchParams.get('userId')
    
    if (!jobId) {
      return NextResponse.json(
        { error: 'Job ID is required' },
        { status: 400 }
      )
    }

    // Find the job to get like count
    const job = await JobPost.findById(jobId)
      .select('likeCount')
      .lean() as any

    if (!job) {
      return NextResponse.json(
        { error: 'Job post not found' },
        { status: 404 }
      )
    }

    // Check if user has liked the job (using separate Like collection)
    let isLiked = false
    if (userId) {
      const like = await Like.findOne({
        userId,
        targetId: jobId,
        targetType: 'job'
      }).lean()
      isLiked = !!like
    }

    return NextResponse.json({
      success: true,
      isLiked,
      likeCount: job?.likeCount || 0
    })
  } catch (error) {
    console.error('Error checking job like status:', error)
    return NextResponse.json(
      { error: 'Failed to check like status' },
      { status: 500 }
    )
  }
}

