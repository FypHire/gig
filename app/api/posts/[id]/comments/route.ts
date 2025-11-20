import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../lib/mongodb'
import SocialPost from '../../../../../models/SocialPost'
import User from '../../../../../models/User'
import Notification from '../../../../../models/Notification'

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

    // Create notifications
    try {
      const commenter = await User.findById(userId).select('name')
      const commenterName = commenter?.name || 'Someone'
      
      // Notify post author (if commenter is not the author)
      if (post.postedBy && post.postedBy.toString() !== userId) {
        await Notification.create({
          userId: post.postedBy.toString(),
          type: 'comment',
          title: 'New Comment',
          message: `${commenterName} commented on your post`,
          actionUrl: `/dashboard/post/${postId}`,
          metadata: {
            postId: postId,
            fromUserId: userId,
            fromUserName: commenterName
          },
          read: false
        })
      }
      
      // Extract and notify mentioned users in comment
      const mentionRegex = /@(\w+)/g
      const mentions = content.match(mentionRegex)
      if (mentions && mentions.length > 0) {
        const mentionedUsernames = mentions.map(m => m.substring(1)) // Remove @
        const mentionedUsers = await User.find({
          $or: [
            { name: { $in: mentionedUsernames } },
            { email: { $in: mentionedUsernames.map(u => `${u}@`) } } // Partial match for email
          ]
        }).select('_id name')
        
        const mentionNotifications = mentionedUsers
          .filter(u => u._id.toString() !== userId && u._id.toString() !== post.postedBy?.toString()) // Don't notify commenter or post author (already notified above)
          .map(mentionedUser => ({
            userId: mentionedUser._id.toString(),
            type: 'mention' as const,
            title: 'You were mentioned',
            message: `${commenterName} mentioned you in a comment`,
            actionUrl: `/dashboard/post/${postId}`,
            metadata: {
              postId: postId,
              fromUserId: userId,
              fromUserName: commenterName
            },
            read: false
          }))
        
        if (mentionNotifications.length > 0) {
          await Notification.insertMany(mentionNotifications)
        }
      }
    } catch (notificationError) {
      // Log error but don't fail comment creation
      console.error('Error creating comment notifications:', notificationError)
    }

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
