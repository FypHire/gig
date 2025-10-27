import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../lib/mongodb'
import SocialPost from '../../../../../models/SocialPost'
import User from '../../../../../models/User'

export const dynamic = 'force-dynamic'

// POST /api/posts/[id]/like - Toggle like on a post
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()
    
    const postId = params.id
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

    // Check if user has already liked the post
    const isLiked = post.likes.includes(userId)
    
    if (isLiked) {
      // Unlike the post
      post.likes.pull(userId)
    } else {
      // Like the post
      post.likes.push(userId)
    }

    await post.save()

    // Populate likes with user details for response
    const populatedPost = await SocialPost.findById(postId)
      .populate('likes', 'name email profilePicture')
      .select('likes')
      .lean()

    return NextResponse.json({
      success: true,
      message: isLiked ? 'Post unliked successfully' : 'Post liked successfully',
      isLiked: !isLiked,
      likeCount: (populatedPost as any)?.likes?.length || 0,
      likes: (populatedPost as any)?.likes || []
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
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()
    
    const postId = params.id
    const userId = request.nextUrl.searchParams.get('userId')
    
    if (!postId) {
      return NextResponse.json(
        { error: 'Post ID is required' },
        { status: 400 }
      )
    }

    // Find the post
    const post = await SocialPost.findById(postId)
      .populate('likes', 'name email profilePicture')
      .select('likes')
      .lean()

    if (!post) {
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404 }
      )
    }

    const isLiked = userId ? (post as any).likes?.some((like: any) => like._id.toString() === userId) : false

    return NextResponse.json({
      success: true,
      isLiked,
      likeCount: (post as any).likes?.length || 0,
      likes: (post as any).likes || []
    })
  } catch (error) {
    console.error('Error checking like status:', error)
    return NextResponse.json(
      { error: 'Failed to check like status' },
      { status: 500 }
    )
  }
}
