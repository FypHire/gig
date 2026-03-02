import { NextRequest, NextResponse } from 'next/server'
import mongoose from 'mongoose'
import connectDB from '../../../../../../../lib/mongodb'
import SocialPost from '../../../../../../../models/SocialPost'
import Comment from '../../../../../../../models/Comment'
import User from '../../../../../../../models/User'
import Notification from '../../../../../../../models/Notification'

export const dynamic = 'force-dynamic'

// GET /api/posts/[id]/comments/[commentId]/replies - Get replies for a comment
export async function GET(
    request: NextRequest,
    context: { params: Promise<{ id: string; commentId: string }> }
) {
    try {
        const params = await context.params
        await connectDB()

        const { id: postId, commentId } = params
        const searchParams = request.nextUrl.searchParams
        const limit = parseInt(searchParams.get('limit') || '20', 10)
        const skip = parseInt(searchParams.get('skip') || '0', 10)

        if (!postId || !commentId) {
            return NextResponse.json(
                { error: 'Post ID and comment ID are required' },
                { status: 400 }
            )
        }

        // Validate commentId
        if (!mongoose.Types.ObjectId.isValid(commentId)) {
            return NextResponse.json(
                { error: 'Invalid comment ID' },
                { status: 400 }
            )
        }

        const parentCommentObjectId = new mongoose.Types.ObjectId(commentId)

        // Fetch replies (comments with parentCommentId set to this comment)
        const replies = await Comment.find({
            postId,
            parentCommentId: parentCommentObjectId
        })
            .populate('userId', 'name email profilePicture')
            .sort({ createdAt: 1 }) // Oldest first for replies
            .limit(limit)
            .skip(skip)
            .lean()

        const totalCount = await Comment.countDocuments({
            postId,
            parentCommentId: parentCommentObjectId
        })

        const formattedReplies = (replies as any[]).map((reply) => ({
            _id: reply._id,
            id: reply._id.toString(),
            postedBy: {
                _id: reply.userId._id,
                name: reply.userId.name,
                email: reply.userId.email,
                profilePicture: reply.userId.profilePicture
            },
            author: reply.userId.name,
            authorEmail: reply.userId.email,
            authorId: reply.userId._id,
            content: reply.content,
            createdAt: reply.createdAt,
            likeCount: reply.likeCount || 0,
            parentCommentId: reply.parentCommentId
        }))

        return NextResponse.json({
            success: true,
            replies: formattedReplies,
            count: formattedReplies.length,
            totalCount,
            hasMore: skip + limit < totalCount
        })
    } catch (error) {
        console.error('Error fetching replies:', error)
        return NextResponse.json(
            { error: 'Failed to fetch replies' },
            { status: 500 }
        )
    }
}

// POST /api/posts/[id]/comments/[commentId]/replies - Add a reply to a comment
export async function POST(
    request: NextRequest,
    context: { params: Promise<{ id: string; commentId: string }> }
) {
    try {
        const params = await context.params
        await connectDB()

        const { id: postId, commentId } = params
        const parentCommentObjectId = new mongoose.Types.ObjectId(commentId)

        const body = await request.json()
        const { userId, content } = body

        if (!postId || !commentId || !userId || !content) {
            return NextResponse.json(
                { error: 'Post ID, comment ID, user ID, and content are required' },
                { status: 400 }
            )
        }

        // Validate content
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

        // Verify post exists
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

        // Verify parent comment exists and belongs to this post
        const parentComment = await Comment.findById(parentCommentObjectId)
        if (!parentComment) {
            return NextResponse.json(
                { error: 'Comment not found' },
                { status: 404 }
            )
        }

        if (parentComment.postId.toString() !== postId) {
            return NextResponse.json(
                { error: 'Comment does not belong to this post' },
                { status: 400 }
            )
        }

        // Enforce single-level nesting: don't allow replying to a reply
        if (parentComment.parentCommentId) {
            return NextResponse.json(
                { error: 'Cannot reply to a reply. Only one level of nesting is allowed.' },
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

        // Create the reply comment
        let reply = await Comment.create({
            postId: new mongoose.Types.ObjectId(postId),
            userId: new mongoose.Types.ObjectId(userId),
            content: content.trim(),
            likeCount: 0
        })

        // Set parentCommentId via direct MongoDB update (mirrors the working jobs pattern)
        const db = mongoose.connection.db
        const commentsCollection = db!.collection('comments')

        await commentsCollection.updateOne(
            { _id: reply._id },
            { $set: { parentCommentId: parentCommentObjectId } }
        )

        // Re-fetch with populated user
        const populatedReply = await Comment.findById(reply._id)
            .populate('userId', 'name email profilePicture')
            .lean() as any

        const formattedReply = {
            _id: populatedReply._id,
            id: populatedReply._id.toString(),
            postedBy: {
                _id: populatedReply.userId._id,
                name: populatedReply.userId.name,
                email: populatedReply.userId.email,
                profilePicture: populatedReply.userId.profilePicture
            },
            author: populatedReply.userId.name,
            authorEmail: populatedReply.userId.email,
            authorId: populatedReply.userId._id,
            content: populatedReply.content,
            createdAt: populatedReply.createdAt,
            likeCount: populatedReply.likeCount || 0,
            parentCommentId: parentCommentObjectId
        }

        // Increment comment count on the post
        await SocialPost.updateOne(
            { _id: postId },
            { $inc: { commentCount: 1 } }
        )

        // Create notification for comment author when someone replies
        try {
            if (parentComment.userId && parentComment.userId.toString() !== userId) {
                await Notification.create({
                    userId: parentComment.userId.toString(),
                    type: 'comment',
                    title: 'New Reply',
                    message: `${user.name || 'Someone'} replied to your comment`,
                    actionUrl: `/dashboard/post/${postId}`,
                    metadata: {
                        postId,
                        commentId: parentCommentObjectId.toString(),
                        replyId: reply._id.toString(),
                        fromUserId: userId,
                        fromUserName: user.name || 'Someone'
                    },
                    read: false
                })
            }
        } catch (notificationError) {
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
