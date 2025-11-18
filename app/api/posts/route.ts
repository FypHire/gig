import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../lib/mongodb'
import SocialPost from '../../../models/SocialPost'
import User from '../../../models/User'
import Organization from '../../../models/Organization'

export const dynamic = 'force-dynamic'

// GET /api/posts - Get all social posts with filtering
export async function GET(request: NextRequest) {
  try {
    await connectDB()
    
    const search = request.nextUrl.searchParams.get('search')
    const type = request.nextUrl.searchParams.get('type')
    const postType = request.nextUrl.searchParams.get('postType')
    const postedBy = request.nextUrl.searchParams.get('postedBy')
    const limit = parseInt(request.nextUrl.searchParams.get('limit') || '10')
    const page = parseInt(request.nextUrl.searchParams.get('page') || '1')
    
    let query: any = {}
    
    if (search) {
      query.$or = [
        { content: { $regex: search, $options: 'i' } },
        { hashtags: { $in: [new RegExp(search, 'i')] } }
      ]
    }
    
    if (type) {
      query.type = type
    }
    
    if (postType) {
      query.postType = postType
    }
    
    if (postedBy) {
      query.postedBy = postedBy
    }
    
    const skip = (page - 1) * limit
    
    const posts = await SocialPost.find(query)
      .populate('postedBy', 'name email isProfessional profilePicture professionalDetails')
      .populate('postedByOrganization', 'name profilePicture')
      .populate('likes', 'name email')
      .populate('comments.postedBy', 'name email profilePicture')
      .select('-__v')
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 })
      .lean()
    
    // For professional users without postedByOrganization, fetch their organization
    const organizationIds = new Set<string>()
    posts.forEach((post: any) => {
      // If post doesn't have postedByOrganization but user is professional
      if (!post.postedByOrganization && post.postedBy?.isProfessional && post.postedBy?.professionalDetails?.organizationId) {
        organizationIds.add(post.postedBy.professionalDetails.organizationId)
      }
    })
    
    // Fetch all organizations in one query
    let organizationsMap = new Map()
    if (organizationIds.size > 0) {
      const organizations = await Organization.find({
        organizationId: { $in: Array.from(organizationIds) }
      }).select('organizationId name profilePicture').lean()
      
      organizations.forEach((org: any) => {
        organizationsMap.set(org.organizationId, org)
      })
    }
    
    // Add organization data to posts from professional users
    const enrichedPosts = posts.map((post: any) => {
      // If post doesn't have postedByOrganization but user is professional
      if (!post.postedByOrganization && post.postedBy?.isProfessional && post.postedBy?.professionalDetails?.organizationId) {
        const orgId = post.postedBy.professionalDetails.organizationId
        const org = organizationsMap.get(orgId)
        if (org) {
          post.postedByOrganization = {
            _id: org._id,
            name: org.name,
            profilePicture: org.profilePicture
          }
        }
      }
      return post
    })
    
    const total = await SocialPost.countDocuments(query)
    
    return NextResponse.json({
      posts: enrichedPosts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error fetching posts:', error)
    return NextResponse.json(
      { error: 'Failed to fetch posts' },
      { status: 500 }
    )
  }
}

// POST /api/posts - Create a new social post
export async function POST(request: NextRequest) {
  try {
    await connectDB()
    
    const body = await request.json()
    const {
      postedBy,
      postedByOrganizationId,
      content,
      images,
      hashtags,
      type,
      postType,
      commentsEnabled
    } = body
    
    const post = new SocialPost({
      postedBy,
      postedByOrganization: postedByOrganizationId || undefined,
      content,
      images: images || [],
      hashtags: hashtags || [],
      type: type || 'social',
      postType: postType || 'post',
      commentsEnabled: commentsEnabled !== false,
      likes: [],
      comments: [],
      reposts: []
    })
    
    await post.save()
    
    const populatedPost = await SocialPost.findById(post._id)
      .populate('postedBy', 'name email isProfessional profilePicture professionalDetails')
      .populate('postedByOrganization', 'name profilePicture')
      .select('-__v')
      .lean() as any
    
    if (!populatedPost) {
      return NextResponse.json(
        { error: 'Failed to fetch created post' },
        { status: 500 }
      )
    }
    
    // If user is professional and post doesn't have postedByOrganization, fetch organization
    if (!populatedPost.postedByOrganization && populatedPost.postedBy?.isProfessional && populatedPost.postedBy?.professionalDetails?.organizationId) {
      const orgId = populatedPost.postedBy.professionalDetails.organizationId
      const org = await Organization.findOne({ organizationId: orgId })
        .select('organizationId name profilePicture')
        .lean()
      
      if (org) {
        populatedPost.postedByOrganization = {
          _id: org._id,
          name: org.name,
          profilePicture: org.profilePicture
        }
      }
    }
    
    return NextResponse.json({
      message: 'Post created successfully',
      post: populatedPost
    }, { status: 201 })
  } catch (error) {
    console.error('Error creating post:', error)
    return NextResponse.json(
      { error: 'Failed to create post' },
      { status: 500 }
    )
  }
}