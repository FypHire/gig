import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Message from '@/models/Message'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ roomId: string }> }
) {
  try {
    await connectDB()
    const { roomId } = await params
    const searchParams = request.nextUrl.searchParams
    
    // Cursor-based pagination (BEST for chat)
    const cursor = searchParams.get('cursor') // ISO date string of last message
    const limit = Math.min(parseInt(searchParams.get('limit') || '30'), 50) // Max 50 messages per load

    // Build query with cursor for pagination
    const query: any = { roomId }
    
    // If cursor exists, fetch messages older than cursor (for loading older messages)
    if (cursor) {
      query.createdAt = { $lt: new Date(cursor) }
    }

    // Optimized query with cursor-based pagination
    const messages = await Message.find(query)
      .select('roomId senderId content type text fileName fileSize fileType createdAt read readAt')
      .sort({ createdAt: -1 }) // Get latest messages first
      .limit(limit)
      .lean()

    // Reverse to show oldest first in chat UI
    const sortedMessages = messages.reverse()

    // Get cursor for next page (oldest message timestamp)
    const nextCursor = sortedMessages.length > 0 
      ? new Date(sortedMessages[0].createdAt).toISOString()
      : null

    // Check if there are more messages
    let hasMore = false
    if (sortedMessages.length === limit) {
      const olderMessage = await Message.findOne({
        roomId,
        createdAt: { $lt: new Date(sortedMessages[0].createdAt) }
      })
      .select('_id')
      .lean()
      hasMore = !!olderMessage
    }

    return NextResponse.json({
      messages: sortedMessages,
      nextCursor,
      hasMore,
      count: sortedMessages.length
    })
  } catch (error: any) {
    console.error('Error fetching messages:', error)
    return NextResponse.json(
      { error: 'Failed to fetch messages' },
      { status: 500 }
    )
  }
}

