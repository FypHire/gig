import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../lib/mongodb'
import User from '../../../../../models/User'
import SocialPost from '../../../../../models/SocialPost'

export const dynamic = 'force-dynamic'

// GET /api/users/[id]/public - Get public profile data for a user
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB()

    const { id: userId } = await params
    const limit = parseInt(request.nextUrl.searchParams.get('limit') || '10')
    const page = parseInt(request.nextUrl.searchParams.get('page') || '1')

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    // Get user public data (exclude sensitive information)
    const user = await User.findById(userId)
      .populate('syncedUsers', 'name email profilePicture')
      .select('name email bio location website username profilePicture bannerImage resumes createdAt isProfessional professionalDetails.organizationId professionalDetails.organizationName syncedUsers skills projects experience education openSourceContributions')
      .lean()

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Debug: Log what we got from database
    console.log('=== PUBLIC PROFILE API DEBUG ===')
    console.log('User ID:', userId)
    console.log('Skills count:', user.skills?.length || 0)
    console.log('Projects count:', user.projects?.length || 0)
    console.log('Experience count:', user.experience?.length || 0)
    console.log('Education count:', user.education?.length || 0)
    console.log('Skills data:', user.skills)
    console.log('================================')

    // Get user's public posts with optimized query (using counters)
    const skip = (page - 1) * limit
    const posts = await SocialPost.find({ postedBy: userId })
      .populate('postedBy', 'name email profilePicture isProfessional username')
      .select('postedBy content images hashtags likeCount commentCount postType commentsEnabled type createdAt')
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 })
      .lean()

    const totalPosts = await SocialPost.countDocuments({ postedBy: userId })

    // Transform posts for frontend
    const transformedPosts = posts.map((post: any) => ({
      id: post._id,
      author: post.postedBy?.name || 'Unknown User',
      username: post.postedBy?.username || post.postedBy?.email?.split('@')[0] || 'unknown',
      content: post.content,
      postType: post.postType,
      commentsEnabled: post.commentsEnabled,
      createdAt: new Date(post.createdAt),
      likes: post.likeCount || 0,
      comments: post.commentCount || 0,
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

    const response = NextResponse.json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        bio: user.bio,
        location: user.location,
        website: user.website,
        username: user.username,
        profilePicture: user.profilePicture,
        bannerImage: user.bannerImage,
        resumes: user.resumes || [],
        joinedDate: user.createdAt,
        isProfessional: user.isProfessional,
        professionalDetails: user.professionalDetails,
        // Portfolio fields
        skills: user.skills || [],
        projects: user.projects || [],
        experience: user.experience || [],
        education: user.education || [],
        openSourceContributions: user.openSourceContributions || [],
        stats: {
          synced: user.syncedUsers?.length || 0,
          posts: totalPosts
        }
      },
      posts: transformedPosts,
      pagination: {
        page,
        limit,
        total: totalPosts,
        pages: Math.ceil(totalPosts / limit)
      }
    })

    // Add caching headers (2 minutes for user profiles)
    response.headers.set('Cache-Control', 'public, s-maxage=120, stale-while-revalidate=300')

    return response
  } catch (error) {
    console.error('Error fetching public profile:', error)
    return NextResponse.json(
      { error: 'Failed to fetch public profile' },
      { status: 500 }
    )
  }
}
