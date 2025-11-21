import { NextRequest, NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import SocialPost from '@/models/SocialPost'
import User from '@/models/User'

// GET - Fetch single post with details
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const params = await context.params
    await dbConnect()

    const post = await SocialPost.findById(params.id)
      .populate('postedBy', 'name email profilePicture')
      .populate('postedByOrganization', 'name logo')
      .select('postedBy postedByOrganization content images hashtags likeCount commentCount reposts type postType commentsEnabled location createdAt')
      .lean()

    if (!post) {
      return NextResponse.json(
        { success: false, error: 'Post not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: post
    })

  } catch (error: any) {
    console.error('Error fetching post:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch post' },
      { status: 500 }
    )
  }
}
