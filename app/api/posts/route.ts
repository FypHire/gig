import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../lib/mongodb'
import SocialPost from '../../../models/SocialPost'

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
      .populate('postedBy', 'name email isProfessional profilePicture')
      .populate('likes', 'name email')
      .populate('comments.postedBy', 'name email profilePicture')
      .select('-__v')
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 })
      .lean()
    
    const total = await SocialPost.countDocuments(query)
    
    return NextResponse.json({
      posts,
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
      content,
      images,
      hashtags,
      type,
      postType,
      commentsEnabled
    } = body
    
    const post = new SocialPost({
      postedBy,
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
      .populate('postedBy', 'name email isProfessional profilePicture')
      .select('-__v')
      .lean()
    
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