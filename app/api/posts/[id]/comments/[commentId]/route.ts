import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../../lib/mongodb'
import SocialPost from '../../../../../../models/SocialPost'
import Comment from '../../../../../../models/Comment'
import User from '../../../../../../models/User'

export const dynamic = 'force-dynamic'

// PUT /api/posts/[id]/comments/[commentId] - Update a comment
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; commentId: string }> }
) {
  try {
    await connectDB()
    
    const { id: postId, commentId } = await params
    const body = await request.json()
    const { userId, content } = body
    
    if (!postId || !commentId || !userId || !content) {
      return NextResponse.json(
        { error: 'Post ID, comment ID, user ID, and content are required' },
        { status: 400 }
      )
    }

    // Validate content length
    if (content.trim().length === 0) {
      return NextResponse.json(
        { error: 'Comment content cannot be empty' },
        { status: 400 }
      )
    }

    if (content.length > 500) {
      return NextResponse.json(
        { error: 'Comment content cannot exceed 500 characters' },
        { status: 400 }
      )
    }

    // Verify post exists
    const post = await SocialPost.findById(postId).select('_id').lean()
    if (!post) {
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404 }
      )
    }

    // Find the comment in separate Comment collection
    const comment = await Comment.findById(commentId)
    if (!comment) {
      return NextResponse.json(
        { error: 'Comment not found' },
        { status: 404 }
      )
    }

    // Verify comment belongs to this post
    if (comment.postId.toString() !== postId) {
      return NextResponse.json(
        { error: 'Comment does not belong to this post' },
        { status: 400 }
      )
    }

    // Check if user is the author of the comment
    if (comment.userId.toString() !== userId) {
      return NextResponse.json(
        { error: 'You can only edit your own comments' },
        { status: 403 }
      )
    }

    // Update the comment
    comment.content = content.trim()
    await comment.save()

    // Populate and return the updated comment
    const updatedComment = await Comment.findById(commentId)
      .populate('userId', 'name email profilePicture')
      .lean() as any

    const formattedComment = {
      _id: updatedComment?._id,
      postedBy: {
        _id: updatedComment?.userId?._id,
        name: updatedComment?.userId?.name,
        email: updatedComment?.userId?.email,
        profilePicture: updatedComment?.userId?.profilePicture
      },
      content: updatedComment?.content,
      createdAt: updatedComment?.createdAt,
      likeCount: updatedComment?.likeCount || 0
    }

    return NextResponse.json({
      success: true,
      message: 'Comment updated successfully',
      comment: formattedComment
    })
  } catch (error) {
    console.error('Error updating comment:', error)
    return NextResponse.json(
      { error: 'Failed to update comment' },
      { status: 500 }
    )
  }
}

// DELETE /api/posts/[id]/comments/[commentId] - Delete a comment
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; commentId: string }> }
) {
  try {
    await connectDB()
    
    const { id: postId, commentId } = await params
    const userId = request.nextUrl.searchParams.get('userId')
    
    if (!postId || !commentId || !userId) {
      return NextResponse.json(
        { error: 'Post ID, comment ID, and user ID are required' },
        { status: 400 }
      )
    }

    // Verify post exists
    const post = await SocialPost.findById(postId).select('postedBy').lean() as any
    if (!post) {
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404 }
      )
    }

    // Find the comment in separate Comment collection
    const comment = await Comment.findById(commentId)
    if (!comment) {
      return NextResponse.json(
        { error: 'Comment not found' },
        { status: 404 }
      )
    }

    // Verify comment belongs to this post
    if (comment.postId.toString() !== postId) {
      return NextResponse.json(
        { error: 'Comment does not belong to this post' },
        { status: 400 }
      )
    }

    // Check if user is the author of the comment or the post author
    const isCommentAuthor = comment.userId.toString() === userId
    const isPostAuthor = post.postedBy?.toString() === userId

    if (!isCommentAuthor && !isPostAuthor) {
      return NextResponse.json(
        { error: 'You can only delete your own comments or comments on your posts' },
        { status: 403 }
      )
    }

    // Delete the comment from Comment collection
    await Comment.deleteOne({ _id: commentId })

    // Decrement comment count on post (atomic operation)
    await SocialPost.updateOne(
      { _id: postId },
      { $inc: { commentCount: -1 } }
    )

    // Also delete all likes associated with this comment
    const Like = (await import('../../../../../../models/Like')).default
    await Like.deleteMany({
      targetId: commentId,
      targetType: 'comment'
    })

    return NextResponse.json({
      success: true,
      message: 'Comment deleted successfully'
    })
  } catch (error) {
    console.error('Error deleting comment:', error)
    return NextResponse.json(
      { error: 'Failed to delete comment' },
      { status: 500 }
    )
  }
}
