import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../lib/mongodb'
import User from '../../../../../models/User'
import SyncRequest from '../../../../../models/SyncRequest'
import Notification from '../../../../../models/Notification'

export const dynamic = 'force-dynamic'

// POST /api/users/[id]/sync - Send sync request, accept, reject, or unsync
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB()
    
    const { id: targetUserId } = await params
    const body = await request.json()
    const { userId, action } = body // action: 'request' | 'accept' | 'reject' | 'unsync'
    
    if (!targetUserId || !userId) {
      return NextResponse.json(
        { error: 'Target user ID and user ID are required' },
        { status: 400 }
      )
    }

    if (targetUserId === userId) {
      return NextResponse.json(
        { error: 'You cannot sync with yourself' },
        { status: 400 }
      )
    }

    // Verify both users exist
    const [requester, targetUser] = await Promise.all([
      User.findById(userId),
      User.findById(targetUserId)
    ])

    if (!requester) {
      return NextResponse.json(
        { error: 'Requester user not found' },
        { status: 404 }
      )
    }

    if (!targetUser) {
      return NextResponse.json(
        { error: 'Target user not found' },
        { status: 404 }
      )
    }

    const actionType = action || 'request' // Default to 'request' if not specified

    // Check if already synced
    const isSynced = requester.syncedUsers?.some(id => id.toString() === targetUserId) || false

    if (actionType === 'request') {
      // Check if already synced
      if (isSynced) {
        return NextResponse.json(
          { error: 'Users are already synced' },
          { status: 400 }
        )
      }

      // Check if there's already a pending request (in either direction)
      const existingRequest = await SyncRequest.findOne({
        $or: [
          { requesterId: userId, recipientId: targetUserId, status: 'pending' },
          { requesterId: targetUserId, recipientId: userId, status: 'pending' }
        ]
      })

      if (existingRequest) {
        // If the other user sent a request, auto-accept it
        if (existingRequest.requesterId.toString() === targetUserId) {
          // Accept the existing request
          existingRequest.status = 'accepted'
          await existingRequest.save()

          // Add to both users' syncedUsers arrays
          requester.syncedUsers = [...(requester.syncedUsers || []), targetUserId]
          targetUser.syncedUsers = [...(targetUser.syncedUsers || []), userId]

          await Promise.all([requester.save(), targetUser.save()])

          // Create notification for the original requester
          try {
            await Notification.create({
              userId: targetUserId,
              type: 'sync_request',
              title: 'Sync Accepted',
              message: `${requester.name} accepted your sync request`,
              actionUrl: `/dashboard?tab=profile&userId=${userId}`,
              metadata: {
                fromUserId: userId,
                fromUserName: requester.name
              },
              read: false
            })
          } catch (notificationError) {
            console.error('Error creating sync acceptance notification:', notificationError)
          }

          return NextResponse.json({
            success: true,
            message: 'Sync request accepted',
            isSynced: true,
            syncCount: requester.syncedUsers?.length || 0
          })
        } else {
          return NextResponse.json(
            { error: 'You already have a pending sync request with this user' },
            { status: 400 }
          )
        }
      }

      // Create new sync request
      const syncRequest = await SyncRequest.create({
        requesterId: userId,
        recipientId: targetUserId,
        status: 'pending'
      })

      // Create notification for the recipient
      try {
        await Notification.create({
          userId: targetUserId,
          type: 'sync_request',
          title: 'Sync Request',
          message: `${requester.name} wants to sync with you`,
          actionUrl: `/dashboard?tab=profile&userId=${userId}`,
          metadata: {
            fromUserId: userId,
            fromUserName: requester.name
          },
          read: false
        })
      } catch (notificationError) {
        console.error('Error creating sync request notification:', notificationError)
      }

      return NextResponse.json({
        success: true,
        message: 'Sync request sent',
        isSynced: false,
        hasPendingRequest: true
      })
    } else if (actionType === 'accept') {
      // Find the pending request
      const syncRequest = await SyncRequest.findOne({
        requesterId: targetUserId,
        recipientId: userId,
        status: 'pending'
      })

      if (!syncRequest) {
        return NextResponse.json(
          { error: 'No pending sync request found' },
          { status: 404 }
        )
      }

      // Accept the request
      syncRequest.status = 'accepted'
      await syncRequest.save()

      // Add to both users' syncedUsers arrays
      requester.syncedUsers = [...(requester.syncedUsers || []), targetUserId]
      targetUser.syncedUsers = [...(targetUser.syncedUsers || []), userId]

      await Promise.all([requester.save(), targetUser.save()])

      // Create notification for the requester
      try {
        await Notification.create({
          userId: targetUserId,
          type: 'sync_request',
          title: 'Sync Accepted',
          message: `${requester.name} accepted your sync request`,
          actionUrl: `/dashboard?tab=profile&userId=${userId}`,
          metadata: {
            fromUserId: userId,
            fromUserName: requester.name
          },
          read: false
        })
      } catch (notificationError) {
        console.error('Error creating sync acceptance notification:', notificationError)
      }

      return NextResponse.json({
        success: true,
        message: 'Sync request accepted',
        isSynced: true,
        syncCount: requester.syncedUsers?.length || 0
      })
    } else if (actionType === 'reject') {
      // Find the pending request
      const syncRequest = await SyncRequest.findOne({
        requesterId: targetUserId,
        recipientId: userId,
        status: 'pending'
      })

      if (!syncRequest) {
        return NextResponse.json(
          { error: 'No pending sync request found' },
          { status: 404 }
        )
      }

      // Reject the request
      syncRequest.status = 'rejected'
      await syncRequest.save()

      return NextResponse.json({
        success: true,
        message: 'Sync request rejected',
        isSynced: false
      })
    } else if (actionType === 'unsync') {
      // Remove from both users' syncedUsers arrays
      requester.syncedUsers = requester.syncedUsers?.filter(id => id.toString() !== targetUserId) || []
      targetUser.syncedUsers = targetUser.syncedUsers?.filter(id => id.toString() !== userId) || []

      await Promise.all([requester.save(), targetUser.save()])

      // Update or delete any related sync requests
      await SyncRequest.updateMany(
        {
          $or: [
            { requesterId: userId, recipientId: targetUserId },
            { requesterId: targetUserId, recipientId: userId }
          ]
        },
        { status: 'cancelled' }
      )

      return NextResponse.json({
        success: true,
        message: 'Users unsynced successfully',
        isSynced: false,
        syncCount: requester.syncedUsers?.length || 0
      })
    } else {
      return NextResponse.json(
        { error: 'Invalid action. Must be: request, accept, reject, or unsync' },
        { status: 400 }
      )
    }
  } catch (error) {
    console.error('Error handling sync action:', error)
    return NextResponse.json(
      { error: 'Failed to process sync action' },
      { status: 500 }
    )
  }
}

// GET /api/users/[id]/sync - Check sync status between users
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB()
    
    const { id: targetUserId } = await params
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
        isSynced: false,
        hasPendingRequest: false,
        syncCount: 0
      })
    }

    // Get both users
    const [requester, targetUser] = await Promise.all([
      User.findById(userId).select('syncedUsers'),
      User.findById(targetUserId).select('syncedUsers')
    ])

    if (!requester || !targetUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    const isSynced = requester.syncedUsers?.some(id => id.toString() === targetUserId) || false

    // Check for pending requests
    const pendingRequest = await SyncRequest.findOne({
      $or: [
        { requesterId: userId, recipientId: targetUserId, status: 'pending' },
        { requesterId: targetUserId, recipientId: userId, status: 'pending' }
      ]
    })

    const hasPendingRequest = !!pendingRequest
    const isIncomingRequest = pendingRequest?.requesterId.toString() === targetUserId

    return NextResponse.json({
      success: true,
      isSynced,
      hasPendingRequest,
      isIncomingRequest,
      syncCount: requester.syncedUsers?.length || 0
    })
  } catch (error) {
    console.error('Error checking sync status:', error)
    return NextResponse.json(
      { error: 'Failed to check sync status' },
      { status: 500 }
    )
  }
}

