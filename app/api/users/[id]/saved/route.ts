import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../lib/mongodb'
import User from '../../../../../models/User'
import SocialPost from '../../../../../models/SocialPost'
import JobPost from '../../../../../models/JobPost'

export const dynamic = 'force-dynamic'

// GET /api/users/[id]/saved - Get user's saved posts
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB()

    const { id: userId } = await params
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
          select: 'name email profilePicture isProfessional username'
        }
      })
      .populate({
        path: 'savedJobs',
        populate: {
          path: 'postedBy',
          select: 'name email profilePicture isProfessional username'
        }
      })
      .select('savedPosts savedJobs')
      .lean()

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    const savedPosts = user.savedPosts || []
    const savedJobs = user.savedJobs || []

    // Combine and sort by createdAt descending
    const allSaved = [...savedPosts, ...savedJobs].sort((a: any, b: any) => {
      const dateA = new Date(a.createdAt || 0).getTime()
      const dateB = new Date(b.createdAt || 0).getTime()
      return dateB - dateA
    })

    const total = allSaved.length
    const skip = (page - 1) * limit
    const paginatedItems = allSaved.slice(skip, skip + limit)

    // Transform posts for frontend
    const transformedPosts = paginatedItems.map((post: any) => {
      const isJob = !!post.title && !!post.jobType // Distinguish job from post

      return {
        id: post._id,
        author: post.postedBy?.name || post.company || 'Unknown User',
        username: post.postedBy?.username || post.postedBy?.email?.split('@')[0] || 'company',
        content: post.content || post.shortDescription,
        postType: isJob ? 'job' : (post.postType || 'post'),
        commentsEnabled: post.commentsEnabled,
        createdAt: new Date(post.createdAt),
        likes: post.likeCount || post.likes?.length || 0,
        comments: post.commentCount || post.comments?.length || 0,
        image: post.images?.[0] || null,
        hashtags: post.hashtags || post.tags || [],
        // Job-specific fields
        title: post.title,
        company: post.company,
        location: post.location,
        salary: post.salary,
        type: post.jobType || post.type,
        description: post.detailedDescription || post.description
      }
    })
    // Already closed in the map function return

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
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB()

    const { id: userId } = await params
    const body = await request.json()
    const { postId, type = 'post' } = body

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

    const isJob = type === 'job'

    // Verify post/job exists
    if (isJob) {
      const job = await JobPost.findById(postId)
      if (!job) return NextResponse.json({ error: 'Job not found' }, { status: 404 })

      const isSaved = user.savedJobs?.includes(postId)
      if (isSaved) {
        user.savedJobs = user.savedJobs?.filter((id: any) => id.toString() !== postId) || []
      } else {
        user.savedJobs = [...(user.savedJobs || []), postId]
      }

      await user.save()
      return NextResponse.json({
        success: true,
        message: isSaved ? 'Job unsaved successfully' : 'Job saved successfully',
        isSaved: !isSaved,
        savedCount: user.savedJobs?.length || 0
      })
    } else {
      const post = await SocialPost.findById(postId)
      if (!post) return NextResponse.json({ error: 'Post not found' }, { status: 404 })

      const isSaved = user.savedPosts?.includes(postId)
      if (isSaved) {
        user.savedPosts = user.savedPosts?.filter((id: any) => id.toString() !== postId) || []
      } else {
        user.savedPosts = [...(user.savedPosts || []), postId]
      }

      await user.save()
      return NextResponse.json({
        success: true,
        message: isSaved ? 'Post unsaved successfully' : 'Post saved successfully',
        isSaved: !isSaved,
        savedCount: user.savedPosts?.length || 0
      })
    }
  } catch (error) {
    console.error('Error toggling saved post:', error)
    return NextResponse.json(
      { error: 'Failed to toggle saved post' },
      { status: 500 }
    )
  }
}
