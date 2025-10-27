import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../lib/mongodb'
import SocialPost from '../../../../../models/SocialPost'
import User from '../../../../../models/User'

export const dynamic = 'force-dynamic'

// GET /api/posts/[id]/comments - Get all comments for a post
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()
    
    const postId = params.id
    
    if (!postId) {
      return NextResponse.json(
        { error: 'Post ID is required' },
        { status: 400 }
      )
    }

    // Find the post and populate comments with user details
    const post = await SocialPost.findById(postId)
      .populate('comments.postedBy', 'name email profilePicture')
      .select('comments')
      .lean()

    if (!post) {
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404 }
      )
    }

    // Sort comments by creation date (newest first)
    const sortedComments = post.comments.sort((a: any, b: any) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )

    return NextResponse.json({
      success: true,
      comments: sortedComments,
      count: sortedComments.length
    })
  } catch (error) {
    console.error('Error fetching comments:', error)
    return NextResponse.json(
      { error: 'Failed to fetch comments' },
      { status: 500 }
    )
  }
}

// POST /api/posts/[id]/comments - Add a new comment to a post
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()
    
    const postId = params.id
    const body = await request.json()
    const { userId, content } = body
    
    if (!postId || !userId || !content) {
      return NextResponse.json(
        { error: 'Post ID, user ID, and content are required' },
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

    // Check if post exists and comments are enabled
    const post = await SocialPost.findById(postId)
    if (!post) {
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404 }
      )
    }

    if (post.commentsEnabled === false) {
      return NextResponse.json(
        { error: 'Comments are disabled for this post' },
        { status: 403 }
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

    // Create new comment
    const newComment = {
      postedBy: userId,
      content: content.trim(),
      likes: []
    }

    // Add comment to post
    post.comments.push(newComment)
    await post.save()

    // Populate the comment with user details
    const populatedPost = await SocialPost.findById(postId)
      .populate('comments.postedBy', 'name email profilePicture')
      .select('comments')
      .lean()

    // Find the newly added comment
    const addedComment = populatedPost?.comments.find(
      (comment: any) => comment.postedBy._id.toString() === userId && 
      comment.content === content.trim()
    )

    return NextResponse.json({
      success: true,
      message: 'Comment added successfully',
      comment: addedComment
    }, { status: 201 })
  } catch (error) {
    console.error('Error adding comment:', error)
    return NextResponse.json(
      { error: 'Failed to add comment' },
      { status: 500 }
    )
  }
}
