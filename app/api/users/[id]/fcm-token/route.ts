import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../../lib/mongodb'
import User from '../../../../../models/User'

// POST /api/users/[id]/fcm-token - Save FCM token for push notifications
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB()
    
    const userId = typeof params.id === 'string' ? params.id : String(params.id)
    const body = await request.json()
    const { fcmToken } = body
    
    if (!fcmToken) {
      return NextResponse.json(
        { error: 'FCM token is required' },
        { status: 400 }
      )
    }
    
    // Update user with FCM token
    // Note: You may need to add fcmToken field to User schema if not already present
    const user = await User.findByIdAndUpdate(
      userId,
      { $set: { fcmToken } },
      { new: true }
    )
    
    if (!user) {
      // Try finding by authId
      const userByAuthId = await User.findOneAndUpdate(
        { authId: userId },
        { $set: { fcmToken } },
        { new: true }
      )
      
      if (!userByAuthId) {
        return NextResponse.json(
          { error: 'User not found' },
          { status: 404 }
        )
      }
      
      return NextResponse.json({ message: 'FCM token saved successfully', user: userByAuthId })
    }
    
    return NextResponse.json({ message: 'FCM token saved successfully', user })
  } catch (error) {
    console.error('Error saving FCM token:', error)
    return NextResponse.json(
      { error: 'Failed to save FCM token' },
      { status: 500 }
    )
  }
}

