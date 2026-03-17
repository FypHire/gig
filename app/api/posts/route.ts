import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../lib/mongodb'
import SocialPost from '../../../models/SocialPost'
import User from '../../../models/User'
import Organization from '../../../models/Organization'
import Notification from '../../../models/Notification'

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

    // Optimized query with selective field projection (using counters instead of arrays)
    const posts = await SocialPost.find(query)
      .populate('postedBy', 'name email isProfessional profilePicture username professionalDetails.organizationId professionalDetails.organizationName')
      .populate('postedByOrganization', 'name profilePicture organizationId slug')
      .select('postedBy postedByOrganization content images hashtags likeCount commentCount reposts type postType commentsEnabled location createdAt')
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
      }).select('organizationId slug name profilePicture').lean()

      organizations.forEach((org: any) => {
        organizationsMap.set(org.organizationId, org)
      })
    }

    // Add organization data to posts from professional users and ensure likeCount/commentCount exist
    const enrichedPosts = posts.map((post: any) => {
      // If post doesn't have postedByOrganization but user is professional
      if (!post.postedByOrganization && post.postedBy?.isProfessional && post.postedBy?.professionalDetails?.organizationId) {
        const orgId = post.postedBy.professionalDetails.organizationId
        const org = organizationsMap.get(orgId)
        if (org) {
          post.postedByOrganization = {
            _id: org._id,
            organizationId: org.organizationId,
            slug: org.slug,
            name: org.name,
            profilePicture: org.profilePicture
          }
        }
      }
      // Ensure likeCount and commentCount are always numbers (default to 0 if missing)
      post.likeCount = typeof post.likeCount === 'number' ? post.likeCount : 0
      post.commentCount = typeof post.commentCount === 'number' ? post.commentCount : 0
      return post
    })

    // Use estimatedDocumentCount for better performance on large collections
    // Only use countDocuments if we need exact count (e.g., when filtering)
    const total = Object.keys(query).length > 0
      ? await SocialPost.countDocuments(query)
      : await SocialPost.estimatedDocumentCount()

    const response = NextResponse.json({
      posts: enrichedPosts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })

    // Add caching headers for GET requests (5 minutes)
    response.headers.set('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600')

    return response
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
      likeCount: 0,
      commentCount: 0,
      reposts: []
    })

    await post.save()

    const populatedPost = await SocialPost.findById(post._id)
      .populate('postedBy', 'name email isProfessional profilePicture username professionalDetails.organizationId professionalDetails.organizationName')
      .populate('postedByOrganization', 'name profilePicture organizationId slug')
      .select('postedBy postedByOrganization content images hashtags likeCount commentCount reposts type postType commentsEnabled location createdAt')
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
        .select('_id organizationId name profilePicture')
        .lean()

      if (org) {
        populatedPost.postedByOrganization = {
          _id: org._id,
          organizationId: org.organizationId,
          slug: org.slug,
          name: org.name,
          profilePicture: org.profilePicture
        }
      }
    }

    // Notify synced users when someone posts
    try {
      const postAuthor = await User.findById(postedBy)
      if (postAuthor && postAuthor.syncedUsers && postAuthor.syncedUsers.length > 0) {
        const authorName = postAuthor.name || 'Someone'
        const notifications = postAuthor.syncedUsers.map((syncedUserId: string) => ({
          userId: syncedUserId.toString(),
          type: 'new_post' as const,
          title: 'New Post',
          message: `${authorName} created a new post`,
          actionUrl: `/dashboard/post/${post._id.toString()}`,
          metadata: {
            postId: post._id.toString(),
            fromUserId: postedBy,
            fromUserName: authorName
          },
          read: false
        }))

        // Create notifications in bulk
        if (notifications.length > 0) {
          await Notification.insertMany(notifications)
        }
      }

      // Extract and notify mentioned users
      const mentionRegex = /@(\w+)/g
      const mentions = content.match(mentionRegex)
      if (mentions && mentions.length > 0) {
        const mentionedUsernames = mentions.map((m: string) => m.substring(1)) // Remove @
        const mentionedUsers = await User.find({
          $or: [
            { name: { $in: mentionedUsernames } },
            { email: { $in: mentionedUsernames.map((u: string) => `${u}@`) } } // Partial match for email
          ]
        })
          .select('_id name')
          .lean()

        const authorName = postAuthor?.name || 'Someone'
        const mentionNotifications = mentionedUsers
          .filter(u => u._id.toString() !== postedBy) // Don't notify self
          .map(mentionedUser => ({
            userId: mentionedUser._id.toString(),
            type: 'mention' as const,
            title: 'You were mentioned',
            message: `${authorName} mentioned you in a post`,
            actionUrl: `/dashboard/post/${post._id.toString()}`,
            metadata: {
              postId: post._id.toString(),
              fromUserId: postedBy,
              fromUserName: authorName
            },
            read: false
          }))

        if (mentionNotifications.length > 0) {
          await Notification.insertMany(mentionNotifications)
        }
      }
    } catch (notificationError) {
      // Log error but don't fail post creation
      console.error('Error creating post notifications:', notificationError)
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

// PUT /api/posts?postId=xxx - Edit a post
export async function PUT(request: NextRequest) {
  try {
    await connectDB()

    const postId = request.nextUrl.searchParams.get('postId')
    const body = await request.json()
    const {
      userId, // User making the request
      content,
      images,
      hashtags,
      commentsEnabled
    } = body

    if (!postId) {
      return NextResponse.json(
        { error: 'Post ID is required' },
        { status: 400 }
      )
    }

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

    // Check if user is the author
    if (post.postedBy.toString() !== userId) {
      return NextResponse.json(
        { error: 'You can only edit your own posts' },
        { status: 403 }
      )
    }

    // Update fields
    if (content !== undefined) post.content = content
    if (images !== undefined) post.images = images
    if (hashtags !== undefined) post.hashtags = hashtags
    if (commentsEnabled !== undefined) post.commentsEnabled = commentsEnabled

    await post.save()

    // Populate and return updated post
    const updatedPost = await SocialPost.findById(postId)
      .populate('postedBy', 'name email isProfessional profilePicture username professionalDetails.organizationId professionalDetails.organizationName')
      .populate('postedByOrganization', 'name profilePicture organizationId slug')
      .select('postedBy postedByOrganization content images hashtags likeCount commentCount reposts type postType commentsEnabled location createdAt')
      .lean()

    return NextResponse.json({
      message: 'Post updated successfully',
      post: updatedPost
    })
  } catch (error) {
    console.error('Error updating post:', error)
    return NextResponse.json(
      { error: 'Failed to update post' },
      { status: 500 }
    )
  }
}

// DELETE /api/posts?postId=xxx - Delete a post
export async function DELETE(request: NextRequest) {
  try {
    await connectDB()

    const postId = request.nextUrl.searchParams.get('postId')
    const userId = request.nextUrl.searchParams.get('userId')

    if (!postId) {
      return NextResponse.json(
        { error: 'Post ID is required' },
        { status: 400 }
      )
    }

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

    // Check if user is the author
    if (post.postedBy.toString() !== userId) {
      return NextResponse.json(
        { error: 'You can only delete your own posts' },
        { status: 403 }
      )
    }

    // Delete the post
    await SocialPost.findByIdAndDelete(postId)

    // Delete related data: likes, comments, and their likes
    try {
      // Import models
      const Like = (await import('../../../models/Like')).default
      const Comment = (await import('../../../models/Comment')).default

      // Delete all likes on this post
      await Like.deleteMany({
        targetId: postId,
        targetType: 'post'
      })

      // Get all comment IDs for this post
      const comments = await Comment.find({ postId }).select('_id').lean()
      const commentIds = comments.map(c => c._id)

      // Delete all comments
      await Comment.deleteMany({ postId })

      // Delete all likes on those comments
      if (commentIds.length > 0) {
        await Like.deleteMany({
          targetId: { $in: commentIds },
          targetType: 'comment'
        })
      }
    } catch (cleanupError) {
      console.error('Error cleaning up post-related data:', cleanupError)
    }

    // Delete related notifications
    try {
      await Notification.deleteMany({
        'metadata.postId': postId
      })
    } catch (notificationError) {
      console.error('Error deleting post notifications:', notificationError)
    }

    return NextResponse.json({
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