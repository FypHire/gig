import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../../../lib/mongodb'
import Comment from '../../../../../../../models/Comment'
import Like from '../../../../../../../models/Like'
import User from '../../../../../../../models/User'

export const dynamic = 'force-dynamic'

// POST /api/posts/[id]/comments/[commentId]/like - Toggle like on a comment
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string; commentId: string } }
) {
  try {
    await connectDB()
    
    const { id: postId, commentId } = params
    const body = await request.json()
    const { userId } = body
    
    if (!postId || !commentId || !userId) {
      return NextResponse.json(
        { error: 'Post ID, comment ID, and user ID are required' },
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

    // Verify comment exists and belongs to this post
    const comment = await Comment.findById(commentId)
    if (!comment) {
      return NextResponse.json(
        { error: 'Comment not found' },
        { status: 404 }
      )
    }

    if (comment.postId && comment.postId.toString() !== postId) {
      return NextResponse.json(
        { error: 'Comment does not belong to this post' },
        { status: 400 }
      )
    }

    // Check if user has already liked the comment
    const existingLike = await Like.findOne({
      userId,
      targetId: commentId,
      targetType: 'comment'
    })

    const isLiked = !!existingLike
    
    if (isLiked) {
      // Unlike: Remove from Like collection and decrement counter
      await Like.deleteOne({ _id: existingLike._id })
      await Comment.updateOne(
        { _id: commentId },
        { $inc: { likeCount: -1 } }
      )
    } else {
      // Like: Add to Like collection and increment counter
      await Like.create({
        userId,
        targetId: commentId,
        targetType: 'comment'
      })
      await Comment.updateOne(
        { _id: commentId },
        { $inc: { likeCount: 1 } }
      )
    }

    // Get updated like count
    const updatedComment = await Comment.findById(commentId).select('likeCount').lean() as { likeCount?: number } | null
    const likeCount = updatedComment?.likeCount || 0

    return NextResponse.json({
      success: true,
      message: isLiked ? 'Comment unliked successfully' : 'Comment liked successfully',
      isLiked: !isLiked,
      likeCount
    })
  } catch (error) {
    console.error('Error toggling comment like:', error)
    return NextResponse.json(
      { error: 'Failed to toggle comment like' },
      { status: 500 }
    )
  }
}

// GET /api/posts/[id]/comments/[commentId]/like - Check if user has liked the comment
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string; commentId: string } }
) {
  try {
    await connectDB()
    
    const { id: postId, commentId } = params
    const userId = request.nextUrl.searchParams.get('userId')
    
    if (!postId || !commentId) {
      return NextResponse.json(
        { error: 'Post ID and comment ID are required' },
        { status: 400 }
      )
    }

    // Verify comment exists
    const comment = await Comment.findById(commentId)
      .select('likeCount postId')
      .lean() as { postId: any; likeCount?: number } | null

    if (!comment) {
      return NextResponse.json(
        { error: 'Comment not found' },
        { status: 404 }
      )
    }

    if (comment.postId && comment.postId.toString() !== postId) {
      return NextResponse.json(
        { error: 'Comment does not belong to this post' },
        { status: 400 }
      )
    }

    // Check if user has liked the comment
    let isLiked = false
    if (userId) {
      const like = await Like.findOne({
        userId,
        targetId: commentId,
        targetType: 'comment'
      }).lean()
      isLiked = !!like
    }

    return NextResponse.json({
      success: true,
      isLiked,
      likeCount: comment.likeCount || 0
    })
  } catch (error) {
    console.error('Error checking comment like status:', error)
    return NextResponse.json(
      { error: 'Failed to check comment like status' },
      { status: 500 }
    )
  }
}

