import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../lib/mongodb'
import SocialPost from '../../../../models/SocialPost'
import User from '../../../../models/User'

export const dynamic = 'force-dynamic'

// DELETE /api/posts/[id] - Delete a post
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()

    const postId = params.id
    const { userId } = await request.json()

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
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

    // Check if the user is the post author
    if (post.postedBy.toString() !== userId) {
      return NextResponse.json(
        { error: 'You can only delete your own posts' },
        { status: 403 }
      )
    }

    // Delete the post
    await SocialPost.findByIdAndDelete(postId)

    // Remove post from users' saved posts
    await User.updateMany(
      { savedPosts: postId },
      { $pull: { savedPosts: postId } }
    )

    return NextResponse.json({
      success: true,
      message: 'Post deleted successfully'
    })

  } catch (error) {
    console.error('Error deleting post:', error)
    return NextResponse.json(
      { error: 'Failed to delete post' },
      { status: 500 }
    )
  }
}
