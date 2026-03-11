import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../lib/mongodb'
import User from '../../../../../models/User'
import SocialPost from '../../../../../models/SocialPost'

export const dynamic = 'force-dynamic'

// GET /api/users/username/[username] - Get public profile data by username
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    await connectDB()

    const { username } = await params
    const limit = parseInt(request.nextUrl.searchParams.get('limit') || '10')
    const page = parseInt(request.nextUrl.searchParams.get('page') || '1')

    if (!username) {
      return NextResponse.json(
        { error: 'Username is required' },
        { status: 400 }
      )
    }

    // Get user public data by username or email prefix (exclude sensitive information)
    // First try to find by username field
    let user = await User.findOne({ username })
      .populate('syncedUsers', 'name email profilePicture')
      .select('name email bio location website username profilePicture bannerImage resumes createdAt isProfessional professionalDetails.organizationId professionalDetails.organizationName syncedUsers skills projects experience education openSourceContributions')
      .lean()

    // If not found, try to find by email prefix (email starts with username@)
    if (!user) {
      // Escape special regex characters in username
      const escapedUsername = username.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const emailPattern = new RegExp(`^${escapedUsername}@`, 'i')
      user = await User.findOne({ email: emailPattern })
        .populate('syncedUsers', 'name email profilePicture')
        .select('name email bio location website username profilePicture bannerImage resumes createdAt isProfessional professionalDetails.organizationId professionalDetails.organizationName syncedUsers skills projects experience education openSourceContributions')
        .lean()
    }

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Debug: Log what we got from database
    console.log('=== PUBLIC PROFILE BY USERNAME API DEBUG ===')
    console.log('Username:', username)
    console.log('User ID:', user._id)
    console.log('Skills count:', user.skills?.length || 0)
    console.log('Projects count:', user.projects?.length || 0)
    console.log('Experience count:', user.experience?.length || 0)
    console.log('Education count:', user.education?.length || 0)
    console.log('=============================================')

    // Get user's public posts with optimized query (using counters)
    const skip = (page - 1) * limit
    const posts = await SocialPost.find({ postedBy: user._id })
      .populate('postedBy', 'name email profilePicture isProfessional username')
      .select('postedBy content images hashtags likeCount commentCount postType commentsEnabled type createdAt')
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 })
      .lean()

    const totalPosts = await SocialPost.countDocuments({ postedBy: user._id })

    // Transform posts for frontend - use profile user's data for consistency
    const transformedPosts = posts.map((post: any) => ({
      id: post._id,
      author: user.name || 'Unknown User',
      username: user.username || user.email?.split('@')[0] || 'unknown',
      authorId: user._id,
      profilePicture: user.profilePicture || '',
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

    // Debug log
    console.log('=== PUBLIC USERNAME API RESPONSE DEBUG ===')
    console.log('Username param:', username)
    console.log('User name:', user.name)
    console.log('User username:', user.username)
    console.log('First transformed post:', transformedPosts[0])
    console.log('==========================================')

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
    console.error('Error fetching public profile by username:', error)
    return NextResponse.json(
      { error: 'Failed to fetch public profile' },
      { status: 500 }
    )
  }
}
