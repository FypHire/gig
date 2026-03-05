import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../lib/mongodb'
import SocialPost from '../../../../../models/SocialPost'
import Organization from '../../../../../models/Organization'

// GET /api/organizations/[orgId]/posts - Get organization posts
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ orgId: string }> }
) {
  try {
    await connectDB()
    
    const { orgId } = await params
    // Find organization by organizationId (PropelAuth ID)
    const organization = await Organization.findOne({ 
      organizationId: orgId 
    })
    
    if (!organization) {
      return NextResponse.json(
        { error: 'Organization not found' },
        { status: 404 }
      )
    }
    
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '20')
    const page = parseInt(searchParams.get('page') || '1')
    const skip = (page - 1) * limit
    
    // Get posts by organization (using counters)
    const posts = await SocialPost.find({
      postedByOrganization: organization._id
    })
      .populate('postedBy', 'name email profilePicture')
      .populate('postedByOrganization', 'name profilePicture')
      .select('postedBy postedByOrganization content images hashtags likeCount commentCount reposts type postType commentsEnabled location createdAt')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip)
      .lean()
    
    const total = await SocialPost.countDocuments({
      postedByOrganization: organization._id
    })
    
    return NextResponse.json({
      success: true,
      posts,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error fetching organization posts:', error)
    return NextResponse.json(
      { error: 'Failed to fetch organization posts' },
      { status: 500 }
    )
  }
}

// POST /api/organizations/[orgId]/posts - Create organization post
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ orgId: string }> }
) {
  try {
    await connectDB()
    
    const { orgId } = await params
    const body = await request.json()
    const {
      postedBy, // User ID who is creating the post on behalf of org
      content,
      images,
      hashtags,
      type,
      postType,
      commentsEnabled,
      location
    } = body
    
    // Find organization by organizationId (PropelAuth ID)
    const organization = await Organization.findOne({ 
      organizationId: orgId 
    })
    
    if (!organization) {
      return NextResponse.json(
        { error: 'Organization not found' },
        { status: 404 }
      )
    }
    
    const post = new SocialPost({
      postedBy, // User who created the post
      postedByOrganization: organization._id, // Organization that posted
      content,
      images: images || [],
      hashtags: hashtags || [],
      type: type || 'social',
      postType: postType || 'post',
      commentsEnabled: commentsEnabled !== false,
      location,
      likeCount: 0,
      commentCount: 0,
      reposts: []
    })
    
    await post.save()
    
    const populatedPost = await SocialPost.findById(post._id)
      .populate('postedBy', 'name email profilePicture')
      .populate('postedByOrganization', 'name profilePicture')
      .select('postedBy postedByOrganization content images hashtags likeCount commentCount reposts type postType commentsEnabled location createdAt')
      .lean()
    
    return NextResponse.json({
      success: true,
      message: 'Post created successfully',
      post: populatedPost
    }, { status: 201 })
  } catch (error) {
    console.error('Error creating organization post:', error)
    return NextResponse.json(
      { error: 'Failed to create post' },
      { status: 500 }
    )
  }
}

