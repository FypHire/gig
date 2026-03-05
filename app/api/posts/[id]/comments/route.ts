import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../lib/mongodb'
import SocialPost from '../../../../../models/SocialPost'
import Comment from '../../../../../models/Comment'
import User from '../../../../../models/User'
import Notification from '../../../../../models/Notification'

export const dynamic = 'force-dynamic'

// GET /api/posts/[id]/comments - Get comments for a post with pagination
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB()

    const { id: postId } = await params
    const searchParams = request.nextUrl.searchParams
    const limit = parseInt(searchParams.get('limit') || '20', 10)
    const skip = parseInt(searchParams.get('skip') || '0', 10)
    const before = searchParams.get('before') // For cursor-based pagination (timestamp)

    if (!postId) {
      return NextResponse.json(
        { error: 'Post ID is required' },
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

    // Build query for pagination - only fetch top-level comments (no parentCommentId)
    const query: any = { postId, $or: [{ parentCommentId: null }, { parentCommentId: { $exists: false } }] }
    if (before) {
      query.createdAt = { $lt: new Date(before) }
    }

    // Fetch top-level comments with pagination (newest first)
    const comments = await Comment.find(query)
      .populate('userId', 'name email profilePicture')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip)
      .lean()

    // Get total count of top-level comments for this post
    const totalCount = await Comment.countDocuments({ postId, $or: [{ parentCommentId: null }, { parentCommentId: { $exists: false } }] })

    // Get reply counts for each comment
    const commentIds = comments.map((c: any) => c._id)
    const replyCounts = await Comment.aggregate([
      { $match: { parentCommentId: { $in: commentIds } } },
      { $group: { _id: '$parentCommentId', count: { $sum: 1 } } }
    ])
    const replyCountMap = new Map(replyCounts.map((r: any) => [r._id.toString(), r.count]))

    // Format comments for response
    const formattedComments = comments.map((comment: any) => ({
      _id: comment._id,
      postedBy: {
        _id: comment.userId._id,
        name: comment.userId.name,
        email: comment.userId.email,
        profilePicture: comment.userId.profilePicture
      },
      content: comment.content,
      createdAt: comment.createdAt,
      likeCount: comment.likeCount || 0,
      replyCount: replyCountMap.get(comment._id.toString()) || 0
    }))

    return NextResponse.json({
      success: true,
      comments: formattedComments,
      count: formattedComments.length,
      totalCount,
      hasMore: skip + limit < totalCount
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
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB()

    const { id: postId } = await params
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

    // Create new comment in separate Comment collection
    const newComment = await Comment.create({
      postId,
      userId,
      content: content.trim(),
      likeCount: 0
    })

    // Increment comment count on post (atomic operation)
    await SocialPost.updateOne(
      { _id: postId },
      { $inc: { commentCount: 1 } }
    )

    // Populate the comment with user details
    const populatedComment = await Comment.findById(newComment._id)
      .populate('userId', 'name email profilePicture')
      .lean()

    // Format comment for response
    const addedComment = {
      _id: populatedComment?._id,
      postedBy: {
        _id: populatedComment?.userId._id,
        name: populatedComment?.userId.name,
        email: populatedComment?.userId.email,
        profilePicture: populatedComment?.userId.profilePicture
      },
      content: populatedComment?.content,
      createdAt: populatedComment?.createdAt,
      likeCount: populatedComment?.likeCount || 0
    }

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
      data: addedComment
    }, { status: 201 })
  } catch (error) {
    console.error('Error adding comment:', error)
    return NextResponse.json(
      { error: 'Failed to add comment' },
      { status: 500 }
    )
  }
}
