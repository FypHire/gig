import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../lib/mongodb'
import User from '../../../../../models/User'
import SocialPost from '../../../../../models/SocialPost'

export const dynamic = 'force-dynamic'

// GET /api/users/[id]/saved - Get user's saved posts
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()
    
    const userId = params.id
    const limit = parseInt(request.nextUrl.searchParams.get('limit') || '20')
    const page = parseInt(request.nextUrl.searchParams.get('page') || '1')
    
    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    // Find the user and populate saved posts
    const user = await User.findById(userId)
      .populate({
        path: 'savedPosts',
        populate: {
          path: 'postedBy',
          select: 'name email profilePicture isProfessional'
        }
      })
      .select('savedPosts')
      .lean()

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    const savedPosts = user.savedPosts || []
    const total = savedPosts.length
    const skip = (page - 1) * limit
    const paginatedPosts = savedPosts.slice(skip, skip + limit)

    // Transform posts for frontend
    const transformedPosts = paginatedPosts.map((post: any) => ({
      id: post._id,
      author: post.postedBy?.name || 'Unknown User',
      username: post.postedBy?.email?.split('@')[0] || 'unknown',
      content: post.content,
      postType: post.postType,
      commentsEnabled: post.commentsEnabled,
      createdAt: new Date(post.createdAt),
      likes: post.likes?.length || 0,
      comments: post.comments?.length || 0,
      image: post.images?.[0],
      hashtags: post.hashtags || [],
      // Job-specific fields
      title: post.title,
      company: post.company,
      location: post.location,
      salary: post.salary,
      type: post.type,
      description: post.description
    }))

    return NextResponse.json({
      success: true,
      posts: transformedPosts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error fetching saved posts:', error)
    return NextResponse.json(
      { error: 'Failed to fetch saved posts' },
      { status: 500 }
    )
  }
}

// POST /api/users/[id]/saved - Save or unsave a post
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()
    
    const userId = params.id
    const body = await request.json()
    const { postId } = body
    
    if (!userId || !postId) {
      return NextResponse.json(
        { error: 'User ID and post ID are required' },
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

    // Verify post exists
    const post = await SocialPost.findById(postId)
    if (!post) {
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404 }
      )
    }

    // Check if post is already saved
    const isSaved = user.savedPosts?.includes(postId)
    
    if (isSaved) {
      // Unsave the post
      user.savedPosts = user.savedPosts?.filter(id => id.toString() !== postId) || []
    } else {
      // Save the post
      user.savedPosts = [...(user.savedPosts || []), postId]
    }

    await user.save()

    return NextResponse.json({
      success: true,
      message: isSaved ? 'Post unsaved successfully' : 'Post saved successfully',
      isSaved: !isSaved,
      savedCount: user.savedPosts?.length || 0
    })
  } catch (error) {
    console.error('Error toggling saved post:', error)
    return NextResponse.json(
      { error: 'Failed to toggle saved post' },
      { status: 500 }
    )
  }
}
