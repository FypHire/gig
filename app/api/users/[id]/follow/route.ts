import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../lib/mongodb'
import User from '../../../../../models/User'
import Notification from '../../../../../models/Notification'

export const dynamic = 'force-dynamic'

// POST /api/users/[id]/follow - Follow or unfollow a user
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()
    
    const targetUserId = params.id
    const body = await request.json()
    const { userId } = body
    
    if (!targetUserId || !userId) {
      return NextResponse.json(
        { error: 'Target user ID and user ID are required' },
        { status: 400 }
      )
    }

    if (targetUserId === userId) {
      return NextResponse.json(
        { error: 'You cannot follow yourself' },
        { status: 400 }
      )
    }

    // Verify both users exist
    const [follower, targetUser] = await Promise.all([
      User.findById(userId),
      User.findById(targetUserId)
    ])

    if (!follower) {
      return NextResponse.json(
        { error: 'Follower user not found' },
        { status: 404 }
      )
    }

    if (!targetUser) {
      return NextResponse.json(
        { error: 'Target user not found' },
        { status: 404 }
      )
    }

    // Check if already following
    const isFollowing = follower.following?.includes(targetUserId)
    
    if (isFollowing) {
      // Unfollow: Remove from following and followers lists
      follower.following = follower.following?.filter(id => id.toString() !== targetUserId) || []
      targetUser.followers = targetUser.followers?.filter(id => id.toString() !== userId) || []
    } else {
      // Follow: Add to following and followers lists
      follower.following = [...(follower.following || []), targetUserId]
      targetUser.followers = [...(targetUser.followers || []), userId]
    }

    await Promise.all([follower.save(), targetUser.save()])

    // Create notification when someone follows (only on follow, not unfollow)
    try {
      if (!isFollowing) {
        const followerName = follower.name || 'Someone'
        
        await Notification.create({
          userId: targetUserId,
          type: 'follow',
          title: 'New Follower',
          message: `${followerName} started following you`,
          actionUrl: `/dashboard?tab=profile&userId=${userId}`,
          metadata: {
            fromUserId: userId,
            fromUserName: followerName
          },
          read: false
        })
      }
    } catch (notificationError) {
      // Log error but don't fail the follow action
      console.error('Error creating follow notification:', notificationError)
    }

    return NextResponse.json({
      success: true,
      message: isFollowing ? 'User unfollowed successfully' : 'User followed successfully',
      isFollowing: !isFollowing,
      followerCount: targetUser.followers?.length || 0,
      followingCount: follower.following?.length || 0
    })
  } catch (error) {
    console.error('Error toggling follow:', error)
    return NextResponse.json(
      { error: 'Failed to toggle follow' },
      { status: 500 }
    )
  }
}

// GET /api/users/[id]/follow - Check if user is following target user
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()
    
    const targetUserId = params.id
    const userId = request.nextUrl.searchParams.get('userId')
    
    if (!targetUserId) {
      return NextResponse.json(
        { error: 'Target user ID is required' },
        { status: 400 }
      )
    }

    if (!userId) {
      return NextResponse.json({
        success: true,
        isFollowing: false,
        followerCount: 0,
        followingCount: 0
      })
    }

    // Get both users
    const [follower, targetUser] = await Promise.all([
      User.findById(userId).select('following'),
      User.findById(targetUserId).select('followers following')
    ])

    if (!follower || !targetUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    const isFollowing = follower.following?.includes(targetUserId) || false

    return NextResponse.json({
      success: true,
      isFollowing,
      followerCount: targetUser.followers?.length || 0,
      followingCount: targetUser.following?.length || 0
    })
  } catch (error) {
    console.error('Error checking follow status:', error)
    return NextResponse.json(
      { error: 'Failed to check follow status' },
      { status: 500 }
    )
  }
}
