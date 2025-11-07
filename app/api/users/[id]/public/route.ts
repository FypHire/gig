import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../lib/mongodb'
import User from '../../../../../models/User'
import SocialPost from '../../../../../models/SocialPost'

export const dynamic = 'force-dynamic'

// GET /api/users/[id]/public - Get public profile data for a user
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()
    
    const userId = params.id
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
      .populate('followers', 'name email profilePicture')
      .populate('following', 'name email profilePicture')
      .select('name email bio location website profilePicture bannerImage resumes createdAt isProfessional professionalDetails followers following')
      .lean()

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Get user's public posts
    const skip = (page - 1) * limit
    const posts = await SocialPost.find({ postedBy: userId })
      .populate('postedBy', 'name email profilePicture isProfessional')
      .populate('likes', 'name email')
      .populate('comments.postedBy', 'name email profilePicture')
      .select('-__v')
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 })
      .lean()

    const totalPosts = await SocialPost.countDocuments({ postedBy: userId })

    // Transform posts for frontend
    const transformedPosts = posts.map(post => ({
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
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        bio: user.bio,
        location: user.location,
        website: user.website,
        profilePicture: user.profilePicture,
        bannerImage: user.bannerImage,
        resumes: user.resumes || [],
        joinedDate: user.createdAt,
        isProfessional: user.isProfessional,
        professionalDetails: user.professionalDetails,
        stats: {
          followers: user.followers?.length || 0,
          following: user.following?.length || 0,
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
  } catch (error) {
    console.error('Error fetching public profile:', error)
    return NextResponse.json(
      { error: 'Failed to fetch public profile' },
      { status: 500 }
    )
  }
}
