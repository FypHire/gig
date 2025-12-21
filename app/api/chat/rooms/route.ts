import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Message from '@/models/Message'
import User from '@/models/User'
import { generateRoomId } from '@/app/utils/chatUtils'

export const dynamic = 'force-dynamic'

// Get all chat rooms for a user
export async function GET(request: NextRequest) {
  try {
    await connectDB()
    const searchParams = request.nextUrl.searchParams
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        { error: 'userId is required' },
        { status: 400 }
      )
    }

    // Find all messages where user is either sender or receiver
    const messages = await Message.find({
      $or: [
        { senderId: userId },
        { roomId: { $regex: `^${userId}_|_${userId}$` } }
      ]
    })
      .sort({ createdAt: -1 })
      .lean()

    // Group messages by roomId and get the latest message for each room
    const roomMap = new Map<string, any>()

    for (const message of messages) {
      if (!roomMap.has(message.roomId)) {
        roomMap.set(message.roomId, message)
      }
    }

    // Get unique user IDs from all rooms
    const userIds = new Set<string>()
    roomMap.forEach((message) => {
      const parts = message.roomId.split('_')
      parts.forEach((id: string) => {
        if (id !== userId) {
          userIds.add(id)
        }
      })
    })

    // Fetch user details for all participants
    const users = await User.find({
      _id: { $in: Array.from(userIds) }
    })
      .select('_id name email profilePicture isProfessional professionalDetails')
      .lean()

    const userMap = new Map(users.map((u: any) => [u._id.toString(), u]))

    // Build chat list with user info
    const chats = Array.from(roomMap.values()).map((message) => {
      const parts = message.roomId.split('_')
      const otherUserId = parts[0] === userId ? parts[1] : parts[0]
      const otherUser = userMap.get(otherUserId)

      return {
        roomId: message.roomId,
        otherUser: otherUser
          ? {
              _id: otherUser._id,
              name: otherUser.name,
              email: otherUser.email,
              profilePicture: otherUser.profilePicture,
              isProfessional: otherUser.isProfessional,
              companyName:
                otherUser.professionalDetails?.companyName || null
            }
          : null,
        lastMessage: {
          text: message.text,
          senderId: message.senderId,
          createdAt: message.createdAt
        },
        unreadCount: 0 // TODO: Calculate unread count
      }
    })

    // Sort by last message time
    chats.sort((a, b) => {
      const timeA = new Date(a.lastMessage.createdAt).getTime()
      const timeB = new Date(b.lastMessage.createdAt).getTime()
      return timeB - timeA
    })

    return NextResponse.json({ chats })
  } catch (error: any) {
    console.error('Error fetching chat rooms:', error)
    return NextResponse.json(
      { error: 'Failed to fetch chat rooms' },
      { status: 500 }
    )
  }
}

