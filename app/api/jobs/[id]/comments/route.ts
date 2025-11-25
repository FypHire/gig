import { NextRequest, NextResponse } from 'next/server'
import mongoose from 'mongoose'
import connectDB from '../../../../../lib/mongodb'
import JobPost from '../../../../../models/JobPost'
import Comment from '../../../../../models/Comment'
import User from '../../../../../models/User'
import Notification from '../../../../../models/Notification'

export const dynamic = 'force-dynamic'

// GET /api/jobs/[id]/comments - Get comments for a job post with pagination
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const params = await context.params
    await connectDB()
    
    const jobId = params.id
    const searchParams = request.nextUrl.searchParams
    const limit = parseInt(searchParams.get('limit') || '20', 10)
    const skip = parseInt(searchParams.get('skip') || '0', 10)
    
    if (!jobId) {
      return NextResponse.json({ error: 'Job ID is required' }, { status: 400 })
    }

    // 1. OPTIMIZATION: Query specifically for Top-Level Comments only
    // This prevents replies from ever appearing in the main list
    // CRITICAL: Use $or to check for null OR missing field, but also explicitly exclude any non-null values
    const topLevelQuery = { 
      postId: jobId,
      $or: [
        { parentCommentId: null },
        { parentCommentId: { $exists: false } }
      ],
      // Double-check: ensure parentCommentId is not an ObjectId (replies have ObjectId values)
      // This catches any edge cases where parentCommentId might be set but not null
      $expr: {
        $or: [
          { $eq: ['$parentCommentId', null] },
          { $eq: [{ $type: '$parentCommentId' }, 'null'] },
          { $eq: [{ $ifNull: ['$parentCommentId', null] }, null] }
        ]
      }
    }
    
    // Actually, let's simplify - just check for null or missing, and explicitly exclude ObjectId types
    // The simplest and most reliable approach:
    const simpleTopLevelQuery = {
      postId: jobId,
      $or: [
        { parentCommentId: null },
        { parentCommentId: { $exists: false } }
      ]
    }

    // Get total count of threads (conversations), not individual comments
    const totalThreads = await Comment.countDocuments(simpleTopLevelQuery)

    // Fetch the parent comments - ONLY top-level comments (no replies)
    let topLevelComments = await Comment.find(simpleTopLevelQuery)
      .populate('userId', 'name email profilePicture')
      .sort({ createdAt: -1 }) // Newest threads first
      .skip(skip)
      .limit(limit)
      .lean()
    
    // Filter out any replies that might have slipped through (safety check)
    const finalTopLevelComments = topLevelComments.filter((c: any) => {
      const hasParentId = c.parentCommentId !== null && c.parentCommentId !== undefined
      return !hasParentId
    })

    // 2. Fetch replies ONLY for the comments we just fetched
    // This saves memory by not fetching replies for comments on page 5, 6, etc.
    // Convert to ObjectIds to ensure proper type matching (handles both ObjectId and string parentCommentIds)
    const parentIds = finalTopLevelComments.map((c: any) => {
      // If _id is already an ObjectId, use it; otherwise convert string to ObjectId
      const id = c._id instanceof mongoose.Types.ObjectId 
        ? c._id 
        : new mongoose.Types.ObjectId(c._id)
      return id
    })
    
    const replies = await Comment.find({
      postId: jobId,
      parentCommentId: { $in: parentIds }
    })
      .populate('userId', 'name email profilePicture')
      .sort({ createdAt: 1 }) // Oldest first (chronological for chat flow)
      .lean()

    // 3. Group replies by their parent ID in a Map for O(1) lookup
    const repliesMap = new Map()
    
    replies.forEach((reply: any) => {
      // Ensure parentCommentId is converted to string for consistent comparison
      const parentId = reply.parentCommentId ? reply.parentCommentId.toString() : null
      if (!parentId) {
        return
      }
      
      if (!repliesMap.has(parentId)) {
        repliesMap.set(parentId, [])
      }
      repliesMap.get(parentId).push(reply)
    })

    // 4. Attach replies to parents
    const formattedComments = finalTopLevelComments.map((comment: any) => {
      const commentIdStr = comment._id.toString()
      const commentReplies = repliesMap.get(commentIdStr) || []
      
      return {
        _id: comment._id,
        id: comment._id.toString(),
        postedBy: {
          _id: comment.userId?._id,
          name: comment.userId?.name || 'Unknown',
          email: comment.userId?.email,
          profilePicture: comment.userId?.profilePicture
        },
        author: comment.userId?.name || 'Unknown',
        authorEmail: comment.userId?.email,
        authorId: comment.userId?._id,
        content: comment.content,
        createdAt: comment.createdAt,
        likeCount: comment.likeCount || 0,
        // Map the replies
        replies: commentReplies.map((reply: any) => ({
          id: reply._id.toString(),
          _id: reply._id,
          author: reply.userId?.name || 'Unknown',
          authorEmail: reply.userId?.email,
          authorId: reply.userId?._id,
          content: reply.content,
          createdAt: reply.createdAt,
          likes: reply.likeCount || 0
        }))
      }
    })

    return NextResponse.json({
      success: true,
      comments: formattedComments,
      count: formattedComments.length,
      totalCount: totalThreads, // Total number of threads
      hasMore: skip + limit < totalThreads
    })

  } catch (error) {
    console.error('Error fetching job comments:', error)
    return NextResponse.json({ error: 'Failed to fetch comments' }, { status: 500 })
  }
}

// POST /api/jobs/[id]/comments - Add a new comment to a job post
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const params = await context.params
    await connectDB()
    
    const jobId = params.id
    const body = await request.json()
    const { userId, content } = body
    
    if (!jobId || !userId || !content) {
      return NextResponse.json(
        { error: 'Job ID, user ID, and content are required' },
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

    // Check if job exists and comments are enabled
    const job = await JobPost.findById(jobId)
    if (!job) {
      return NextResponse.json(
        { error: 'Job post not found' },
        { status: 404 }
      )
    }

    if (job.commentsEnabled === false) {
      return NextResponse.json(
        { error: 'Comments are disabled for this job post' },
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

    // Create new comment in separate Comment collection (use jobId as postId)
    // Explicitly set parentCommentId to null for top-level comments to ensure consistency
    const newComment = await Comment.create({
      postId: jobId,
      userId,
      parentCommentId: null, // Explicitly set to null for top-level comments
      content: content.trim(),
      likeCount: 0
    })

    // Increment comment count on job (atomic operation)
    await JobPost.updateOne(
      { _id: jobId },
      { $inc: { commentCount: 1 } }
    )

    // Populate the comment with user details
    const populatedComment = await Comment.findById(newComment._id)
      .populate('userId', 'name email profilePicture')
      .lean() as any

    // Format comment for response
    const addedComment = {
      _id: populatedComment?._id,
      id: populatedComment?._id.toString(),
      postedBy: {
        _id: populatedComment?.userId._id,
        name: populatedComment?.userId.name,
        email: populatedComment?.userId.email,
        profilePicture: populatedComment?.userId.profilePicture
      },
      author: populatedComment?.userId.name,
      authorEmail: populatedComment?.userId.email,
      authorId: populatedComment?.userId._id,
      content: populatedComment?.content,
      createdAt: populatedComment?.createdAt,
      likeCount: populatedComment?.likeCount || 0
    }

    // Create notification for job author when someone comments
    try {
      if (job.postedBy && job.postedBy.toString() !== userId) {
        const commenter = await User.findById(userId).select('name')
        const commenterName = commenter?.name || 'Someone'
        
        await Notification.create({
          userId: job.postedBy.toString(),
          type: 'comment',
          title: 'New Comment',
          message: `${commenterName} commented on your job post`,
          actionUrl: `/dashboard/job/${jobId}`,
          metadata: {
            jobId: jobId,
            commentId: newComment._id.toString(),
            fromUserId: userId,
            fromUserName: commenterName
          },
          read: false
        })
      }
    } catch (notificationError) {
      // Log error but don't fail the comment action
      console.error('Error creating comment notification:', notificationError)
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

