'use client'

import { io, Socket } from 'socket.io-client'

let socket: Socket | null = null

export const getSocket = (userId?: string): Socket | null => {
  // Only create socket on client side
  if (typeof window === 'undefined') return null

  // Reuse existing socket if available
  if (socket?.connected) {
    return socket
  }

  // Create new socket connection
  const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:4000'
  
  socket = io(socketUrl, {
    transports: ['websocket', 'polling'],
    autoConnect: true,
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionAttempts: 5,
    query: userId ? { userId } : undefined
  })

  socket.on('connect', () => {
    console.log('✅ Socket connected:', socket?.id)
    if (userId) {
      socket?.emit('join', { userId })
    }
  })

  socket.on('disconnect', () => {
    console.log('❌ Socket disconnected')
  })

  socket.on('error', (error) => {
    console.error('Socket error:', error)
  })

  return socket
}

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect()
    socket = null
  }
}

// Real-time event types
export type PostLikeEvent = {
  postId: string
  likeCount: number
  userId: string
}

export type PostCommentEvent = {
  postId: string
  commentCount: number
  comment: any
}

export type CommentLikeEvent = {
  postId: string
  commentId: string
  likeCount: number
  userId: string
}

