import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../lib/mongodb'
import Notification from '../../../models/Notification'
import { ALL_NOTIFICATION_TYPES } from '../../../types/notifications'

// GET /api/notifications?userId=xxx - Get all notifications for a user
export async function GET(request: NextRequest) {
  try {
    await connectDB()
    
    const searchParams = request.nextUrl.searchParams
    const userId = searchParams.get('userId')
    
    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }
    
    const notifications = await Notification.find({ userId })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean()
    
    return NextResponse.json({ notifications })
  } catch (error) {
    console.error('Error fetching notifications:', error)
    return NextResponse.json(
      { error: 'Failed to fetch notifications' },
      { status: 500 }
    )
  }
}

// POST /api/notifications - Create a new notification
export async function POST(request: NextRequest) {
  try {
    await connectDB()
    
    const body = await request.json()
    const { userId, type, title, message, actionUrl, metadata } = body
    
    if (!userId || !type || !title || !message) {
      return NextResponse.json(
        { error: 'Missing required fields: userId, type, title, message' },
        { status: 400 }
      )
    }

    // Validate notification type
    if (!ALL_NOTIFICATION_TYPES.includes(type)) {
      return NextResponse.json(
        { error: `Invalid notification type. Must be one of: ${ALL_NOTIFICATION_TYPES.join(', ')}` },
        { status: 400 }
      )
    }
    
    const notification = await Notification.create({
      userId,
      type,
      title,
      message,
      actionUrl,
      metadata,
      read: false
    })
    
    // Emit socket event for real-time notification (if socket.io is set up)
    // This will be handled by the socket server
    
    return NextResponse.json({ notification }, { status: 201 })
  } catch (error) {
    console.error('Error creating notification:', error)
    return NextResponse.json(
      { error: 'Failed to create notification' },
      { status: 500 }
    )
  }
}

