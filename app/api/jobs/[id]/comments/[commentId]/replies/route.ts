import { NextRequest, NextResponse } from 'next/server'
import mongoose from 'mongoose'
import connectDB from '../../../../../../../lib/mongodb'
import JobPost from '../../../../../../../models/JobPost'
import Comment from '../../../../../../../models/Comment'
import User from '../../../../../../../models/User'
import Notification from '../../../../../../../models/Notification'

export const dynamic = 'force-dynamic'

// POST /api/jobs/[id]/comments/[commentId]/replies - Add a reply to a comment
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string; commentId: string }> }
) {
  try {
    const params = await context.params
    await connectDB()
    
    const { id: jobId, commentId } = params
    
    // Convert commentId string to ObjectId to ensure proper type matching
    const parentCommentObjectId = new mongoose.Types.ObjectId(commentId)
    
    const body = await request.json()
    const { userId, content } = body
    
    if (!jobId || !commentId || !userId || !content) {
      return NextResponse.json(
        { error: 'Job ID, comment ID, user ID, and content are required' },
        { status: 400 }
      )
    }

    // Validate content length
    if (content.trim().length === 0) {
      return NextResponse.json(
        { error: 'Reply content cannot be empty' },
        { status: 400 }
      )
    }

    if (content.length > 500) {
      return NextResponse.json(
        { error: 'Reply content cannot exceed 500 characters' },
        { status: 400 }
      )
    }

    // Verify job exists
    const job = await JobPost.findById(jobId)
    if (!job) {
      return NextResponse.json(
        { error: 'Job post not found' },
        { status: 404 }
      )
    }

    // Verify parent comment exists and belongs to this job
    // Use the ObjectId version for the query
    const parentComment = await Comment.findById(parentCommentObjectId)
    if (!parentComment) {
      return NextResponse.json(
        { error: 'Comment not found' },
        { status: 404 }
      )
    }

    if (parentComment.postId.toString() !== jobId) {
      return NextResponse.json(
        { error: 'Comment does not belong to this job' },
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

    // CRITICAL: Verify parentCommentObjectId is valid before creating
    if (!parentCommentObjectId || !mongoose.Types.ObjectId.isValid(parentCommentObjectId)) {
      return NextResponse.json(
        { error: 'Invalid parent comment ID' },
        { status: 400 }
      )
    }

    // Prepare the data object explicitly
    const replyData: any = {
      postId: new mongoose.Types.ObjectId(jobId),
      userId: new mongoose.Types.ObjectId(userId),
      parentCommentId: parentCommentObjectId, // Use the converted ObjectId
      content: content.trim(),
      likeCount: 0
    }

    // Create reply (a comment with parentCommentId)
    // CRITICAL: Use direct MongoDB update to ensure parentCommentId is saved
    let reply
    try {
      // First create the comment without parentCommentId (to avoid schema issues)
      reply = await Comment.create({
        postId: replyData.postId,
        userId: replyData.userId,
        content: replyData.content,
        likeCount: replyData.likeCount
      })
      
      // CRITICAL: Use direct MongoDB collection update to ensure parentCommentId is saved
      // Mongoose updateOne/findOneAndUpdate might not work due to schema issues
      const mongoose = require('mongoose')
      const db = mongoose.connection.db
      const commentsCollection = db.collection('comments')
      
      // Use direct MongoDB update to bypass Mongoose schema
      await commentsCollection.updateOne(
        { _id: reply._id },
        { $set: { parentCommentId: parentCommentObjectId } }
      )
      
      // Re-fetch the document after update
      reply = await Comment.findById(reply._id)
      
      if (!reply) {
        throw new Error('Failed to fetch reply after update')
      }
      
      // Verify it was saved using native MongoDB (most reliable)
      const rawDoc = await commentsCollection.findOne({ _id: reply._id })
      
      if (!rawDoc?.parentCommentId) {
        throw new Error('parentCommentId was not saved to database!')
      }
      
    } catch (createError: any) {
      console.error('Error creating reply:', createError)
      throw createError
    }

    // Populate the reply with user details
    const populatedReply = await Comment.findById(reply._id)
      .populate('userId', 'name email profilePicture')
      .lean() as any

    // Format reply for response
    const formattedReply = {
      _id: populatedReply?._id,
      id: populatedReply?._id.toString(),
      postedBy: {
        _id: populatedReply?.userId._id,
        name: populatedReply?.userId.name,
        email: populatedReply?.userId.email,
        profilePicture: populatedReply?.userId.profilePicture
      },
      author: populatedReply?.userId.name,
      authorEmail: populatedReply?.userId.email,
      authorId: populatedReply?.userId._id,
      content: populatedReply?.content,
      createdAt: populatedReply?.createdAt,
      likeCount: populatedReply?.likeCount || 0
    }

    // Create notification for comment author when someone replies
    try {
      if (parentComment.userId && parentComment.userId.toString() !== userId) {
        const replier = await User.findById(userId).select('name')
        const replierName = replier?.name || 'Someone'
        
        await Notification.create({
          userId: parentComment.userId.toString(),
          type: 'comment',
          title: 'New Reply',
          message: `${replierName} replied to your comment`,
          actionUrl: `/dashboard/job/${jobId}`,
          metadata: {
            jobId: jobId,
            commentId: parentCommentObjectId.toString(),
            replyId: reply._id.toString(),
            fromUserId: userId,
            fromUserName: replierName
          },
          read: false
        })
      }
    } catch (notificationError) {
      // Log error but don't fail the reply action
      console.error('Error creating reply notification:', notificationError)
    }

    return NextResponse.json({
      success: true,
      message: 'Reply added successfully',
      data: formattedReply
    }, { status: 201 })
  } catch (error) {
    console.error('Error adding reply:', error)
    return NextResponse.json(
      { error: 'Failed to add reply' },
      { status: 500 }
    )
  }
}

