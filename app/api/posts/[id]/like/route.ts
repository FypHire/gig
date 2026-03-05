import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../lib/mongodb'
import SocialPost from '../../../../../models/SocialPost'
import Like from '../../../../../models/Like'
import User from '../../../../../models/User'
import Notification from '../../../../../models/Notification'

export const dynamic = 'force-dynamic'

// POST /api/posts/[id]/like - Toggle like on a post
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB()
    
    const { id: postId } = await params
    const body = await request.json()
    const { userId } = body
    
    if (!postId || !userId) {
      return NextResponse.json(
        { error: 'Post ID and user ID are required' },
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

    // Find the post
    const post = await SocialPost.findById(postId)
    if (!post) {
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404 }
      )
    }

    // Check if user has already liked the post (using separate Like collection)
    const existingLike = await Like.findOne({
      userId,
      targetId: postId,
      targetType: 'post'
    })

    const isLiked = !!existingLike
    
    if (isLiked) {
      // Unlike: Remove from Like collection and decrement counter
      await Like.deleteOne({ _id: existingLike._id })
      await SocialPost.updateOne(
        { _id: postId },
        { $inc: { likeCount: -1 } }
      )
    } else {
      // Like: Add to Like collection and increment counter
      await Like.create({
        userId,
        targetId: postId,
        targetType: 'post'
      })
      await SocialPost.updateOne(
        { _id: postId },
        { $inc: { likeCount: 1 } }
      )
    }

    // Get updated like count
    const updatedPost = await SocialPost.findById(postId).select('likeCount').lean()
    const likeCount = updatedPost?.likeCount || 0

    // Create notification for post author when someone likes (only on like, not unlike)
    try {
      if (!isLiked && post.postedBy && post.postedBy.toString() !== userId) {
        const liker = await User.findById(userId).select('name')
        const likerName = liker?.name || 'Someone'
        
        await Notification.create({
          userId: post.postedBy.toString(),
          type: 'like',
          title: 'New Like',
          message: `${likerName} liked your post`,
          actionUrl: `/dashboard/post/${postId}`,
          metadata: {
            postId: postId,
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
      message: isLiked ? 'Post unliked successfully' : 'Post liked successfully',
      isLiked: !isLiked,
      likeCount
    })
  } catch (error) {
    console.error('Error toggling like:', error)
    return NextResponse.json(
      { error: 'Failed to toggle like' },
      { status: 500 }
    )
  }
}

// GET /api/posts/[id]/like - Check if user has liked the post and get like count
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB()
    
    const { id: postId } = await params
    const userId = request.nextUrl.searchParams.get('userId')
    
    if (!postId) {
      return NextResponse.json(
        { error: 'Post ID is required' },
        { status: 400 }
      )
    }

    // Find the post to get like count
    const post = await SocialPost.findById(postId)
      .select('likeCount')
      .lean()

    if (!post) {
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404 }
      )
    }

    // Check if user has liked the post (using separate Like collection)
    let isLiked = false
    if (userId) {
      const like = await Like.findOne({
        userId,
        targetId: postId,
        targetType: 'post'
      }).lean()
      isLiked = !!like
    }

    return NextResponse.json({
      success: true,
      isLiked,
      likeCount: post.likeCount || 0
    })
  } catch (error) {
    console.error('Error checking like status:', error)
    return NextResponse.json(
      { error: 'Failed to check like status' },
      { status: 500 }
    )
  }
}
