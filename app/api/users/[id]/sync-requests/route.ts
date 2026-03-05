import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../lib/mongodb'
import SyncRequest from '../../../../../models/SyncRequest'
import User from '../../../../../models/User'

export const dynamic = 'force-dynamic'

// GET /api/users/[id]/sync-requests - Get pending sync requests (incoming and outgoing)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB()
    
    const { id: userId } = await params
    const type = request.nextUrl.searchParams.get('type') || 'incoming' // 'incoming' | 'outgoing' | 'all'
    
    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    let query: any = {}

    if (type === 'incoming') {
      query = { recipientId: userId, status: 'pending' }
    } else if (type === 'outgoing') {
      query = { requesterId: userId, status: 'pending' }
    } else {
      query = {
        $or: [
          { requesterId: userId, status: 'pending' },
          { recipientId: userId, status: 'pending' }
        ]
      }
    }

    const syncRequests = await SyncRequest.find(query)
      .populate('requesterId', 'name email profilePicture isProfessional professionalDetails')
      .populate('recipientId', 'name email profilePicture isProfessional professionalDetails')
      .sort({ createdAt: -1 })
      .lean()

    const incoming = syncRequests.filter(req => req.recipientId.toString() === userId)
    const outgoing = syncRequests.filter(req => req.requesterId.toString() === userId)

    return NextResponse.json({
      success: true,
      incoming: incoming.map(req => ({
        _id: req._id,
        requester: req.requesterId,
        createdAt: req.createdAt
      })),
      outgoing: outgoing.map(req => ({
        _id: req._id,
        recipient: req.recipientId,
        createdAt: req.createdAt
      })),
      all: syncRequests.map(req => ({
        _id: req._id,
        requester: req.requesterId,
        recipient: req.recipientId,
        status: req.status,
        createdAt: req.createdAt,
        isIncoming: req.recipientId.toString() === userId
      }))
    })
  } catch (error) {
    console.error('Error fetching sync requests:', error)
    return NextResponse.json(
      { error: 'Failed to fetch sync requests' },
      { status: 500 }
    )
  }
}

