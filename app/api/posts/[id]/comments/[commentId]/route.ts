import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../../lib/mongodb'
import SocialPost from '../../../../../../models/SocialPost'
import User from '../../../../../../models/User'

export const dynamic = 'force-dynamic'

// PUT /api/posts/[id]/comments/[commentId] - Update a comment
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string; commentId: string } }
) {
  try {
    await connectDB()
    
    const { id: postId, commentId } = params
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

    // Find the post
    const post = await SocialPost.findById(postId)
    if (!post) {
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404 }
      )
    }

    // Find the comment
    const comment = post.comments.id(commentId)
    if (!comment) {
      return NextResponse.json(
        { error: 'Comment not found' },
        { status: 404 }
      )
    }

    // Check if user is the author of the comment
    if (comment.postedBy.toString() !== userId) {
      return NextResponse.json(
        { error: 'You can only edit your own comments' },
        { status: 403 }
      )
    }

    // Update the comment
    comment.content = content.trim()
    await post.save()

    // Populate and return the updated comment
    const updatedPost = await SocialPost.findById(postId)
      .populate('comments.postedBy', 'name email profilePicture')
      .select('comments')
      .lean() as { comments: any[] } | null

    const updatedComment = updatedPost?.comments?.find(
      (c: any) => c._id.toString() === commentId
    )

    return NextResponse.json({
      success: true,
      message: 'Comment updated successfully',
      comment: updatedComment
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
  { params }: { params: { id: string; commentId: string } }
) {
  try {
    await connectDB()
    
    const { id: postId, commentId } = params
    const userId = request.nextUrl.searchParams.get('userId')
    
    if (!postId || !commentId || !userId) {
      return NextResponse.json(
        { error: 'Post ID, comment ID, and user ID are required' },
        { status: 400 }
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

    // Find the comment
    const comment = post.comments.id(commentId)
    if (!comment) {
      return NextResponse.json(
        { error: 'Comment not found' },
        { status: 404 }
      )
    }

    // Check if user is the author of the comment or the post author
    const isCommentAuthor = comment.postedBy.toString() === userId
    const isPostAuthor = post.postedBy.toString() === userId

    if (!isCommentAuthor && !isPostAuthor) {
      return NextResponse.json(
        { error: 'You can only delete your own comments or comments on your posts' },
        { status: 403 }
      )
    }

    // Remove the comment
    post.comments.pull(commentId)
    await post.save()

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
