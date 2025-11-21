import { NextRequest, NextResponse } from 'next/server'
import connectDB from '../../../../lib/mongodb'
import User, { IUser } from '../../../../models/User'
import Notification from '../../../../models/Notification'
import { ALL_NOTIFICATION_TYPES } from '../../../../types/notifications'

// This endpoint would typically be called from your backend to send push notifications
// You'll need to set up Firebase Admin SDK on your server for this to work
// For now, this is a placeholder that creates the notification in the database

// POST /api/notifications/send-push - Send push notification via FCM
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
    
    // Create notification in database
    const notification = await Notification.create({
      userId,
      type,
      title,
      message,
      actionUrl,
      metadata,
      read: false
    })
    
    // Get user's FCM token (explicitly select fcmToken even though it's select: false)
    const user = await User.findOne({ 
      $or: [{ _id: userId }, { authId: userId }] 
    }).select('+fcmToken').lean() as (IUser & { fcmToken?: string }) | null
    
    const fcmToken = user?.fcmToken
    
    if (user && fcmToken) {
      // TODO: Send push notification using Firebase Admin SDK
      // This requires setting up Firebase Admin SDK on your server
      // Example:
      // const admin = require('firebase-admin')
      // await admin.messaging().send({
      //   token: fcmToken,
      //   notification: {
      //     title,
      //     body: message
      //   },
      //   data: {
      //     notificationId: notification._id.toString(),
      //     type,
      //     actionUrl: actionUrl || ''
      //   }
      // })
      
      console.log('Push notification would be sent to:', fcmToken)
    }
    
    return NextResponse.json({ 
      notification,
      pushSent: !!fcmToken
    }, { status: 201 })
  } catch (error) {
    console.error('Error sending push notification:', error)
    return NextResponse.json(
      { error: 'Failed to send push notification' },
      { status: 500 }
    )
  }
}

