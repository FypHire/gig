const express = require('express')
const http = require('http')
const { Server } = require('socket.io')
const mongoose = require('mongoose')
const cors = require('cors')
require('dotenv').config()

// Define Message schema directly (since we can't import TypeScript files) - OPTIMIZED
const MessageSchema = new mongoose.Schema(
  {
    roomId: {
      type: String,
      required: true,
      index: true
    },
    senderId: {
      type: String,
      required: true,
      index: true
    },
    content: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: ['text', 'image', 'video', 'file', 'document'],
      default: 'text',
      index: true
    },
    text: {
      type: String,
      // Legacy field - will be populated from content for backward compatibility
    },
    fileName: {
      type: String,
      // Original filename for file/document messages
    },
    fileSize: {
      type: Number,
      // File size in bytes
    },
    fileType: {
      type: String,
      // MIME type of the file
    },
    read: {
      type: Boolean,
      default: false,
      index: true
    },
    readAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
)

// Optimized compound indexes for efficient queries
MessageSchema.index({ roomId: 1, createdAt: -1 }) // Primary index for cursor pagination
MessageSchema.index({ senderId: 1, createdAt: -1 })
MessageSchema.index({ read: 1, createdAt: -1 })
MessageSchema.index({ roomId: 1, read: 1 }) // For unread count queries

// Middleware to populate text field from content for backward compatibility
MessageSchema.pre('save', function(next) {
  if (this.isNew && !this.text && this.content) {
    this.text = this.content
  }
  next()
})

// Get or create Message model
const Message = mongoose.models.Message || mongoose.model('Message', MessageSchema)

const MONGO_URI = process.env.MONGODB_URI || 'mongodb+srv://fyp_dev_database:fyphire@fyphire-dev.hhijlmg.mongodb.net/gig-app?retryWrites=true&w=majority&appName=FYPHire-dev'
const PORT = process.env.CHAT_SERVER_PORT || 4000
const NEXTJS_URL = process.env.NEXT_PUBLIC_URL || 'http://localhost:3000'

const app = express()
app.use(cors({
  origin: [NEXTJS_URL, 'http://localhost:3000'],
  methods: ['GET', 'POST'],
  credentials: true
}))
app.use(express.json())

const server = http.createServer(app)

const io = new Server(server, {
  cors: {
    origin: [NEXTJS_URL, 'http://localhost:3000'],
    methods: ['GET', 'POST'],
    credentials: true
  },
  transports: ['websocket', 'polling']
})

// MongoDB connection
mongoose
  .connect(MONGO_URI)
  .then(() => console.log('✅ MongoDB connected for chat server'))
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err)
    process.exit(1)
  })

// REST endpoint to get previous messages of a room - OPTIMIZED with cursor pagination
app.get('/messages/:roomId', async (req, res) => {
  try {
    const { roomId } = req.params
    const cursor = req.query.cursor // ISO date string
    const limit = Math.min(parseInt(req.query.limit) || 30, 50) // Max 50 messages per load

    // Build query with cursor for pagination
    const query = { roomId }
    if (cursor) {
      query.createdAt = { $lt: new Date(cursor) }
    }

    // Optimized query with cursor-based pagination
    const messages = await Message.find(query)
      .select('roomId senderId content type text createdAt read readAt')
      .sort({ createdAt: -1 }) // Get latest messages first
      .limit(limit)
      .lean()

    // Reverse to show oldest first in chat UI
    const sortedMessages = messages.reverse()

    // Get cursor for next page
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

    res.json({
      messages: sortedMessages,
      nextCursor,
      hasMore,
      count: sortedMessages.length
    })
  } catch (error) {
    console.error('Error fetching messages:', error)
    res.status(500).json({ error: 'Failed to fetch messages' })
  }
})

// REST endpoint to mark messages as read
app.post('/messages/:roomId/read', async (req, res) => {
  try {
    const { roomId } = req.params
    const { userId } = req.body

    await Message.updateMany(
      { roomId, senderId: { $ne: userId }, read: false },
      { $set: { read: true, readAt: new Date() } }
    )

    res.json({ success: true })
  } catch (error) {
    console.error('Error marking messages as read:', error)
    res.status(500).json({ error: 'Failed to mark messages as read' })
  }
})

// Socket.IO events
io.on('connection', (socket) => {
  console.log('👤 User connected:', socket.id)

  // Join a room
  socket.on('join_room', (roomId) => {
    socket.join(roomId)
    console.log(`📥 Socket ${socket.id} joined room: ${roomId}`)
    
    // Notify others in the room that someone joined
    socket.to(roomId).emit('user_joined', { socketId: socket.id })
  })

  // Leave a room
  socket.on('leave_room', (roomId) => {
    socket.leave(roomId)
    console.log(`📤 Socket ${socket.id} left room: ${roomId}`)
  })

  // Send a message - OPTIMIZED with content/type support
  socket.on('send_message', async (data) => {
    try {
      const { roomId, senderId, content, type, text, fileName, fileSize, fileType } = data

      // Support both new format (content/type) and legacy format (text)
      const messageContent = content || text
      const messageType = type || 'text'

      console.log(`📤 Received send_message event:`, { roomId, senderId, type: messageType, content: messageContent?.substring(0, 50), fileName })

      if (!roomId || !senderId || !messageContent) {
        console.error('❌ Missing required fields:', { roomId, senderId, content: !!messageContent })
        socket.emit('error', { message: 'Missing required fields' })
        return
      }

      // Create and save message with optimized schema - SUPPORTS ALL FILE TYPES
      const message = await Message.create({
        roomId,
        senderId,
        content: messageContent.trim(),
        type: messageType,
        text: messageContent.trim(), // Legacy field for backward compatibility
        fileName: fileName,
        fileSize: fileSize,
        fileType: fileType,
        read: false
      })

      const messagePayload = {
        _id: message._id.toString(),
        roomId: message.roomId,
        senderId: message.senderId,
        content: message.content || message.text,
        type: message.type || 'text',
        text: message.text || message.content, // Legacy field
        fileName: message.fileName,
        fileSize: message.fileSize,
        fileType: message.fileType,
        createdAt: message.createdAt,
        read: message.read
      }

      console.log(`💾 Message saved to DB:`, messagePayload._id)

      // Get all sockets in the room to verify
      const room = io.sockets.adapter.rooms.get(roomId)
      const roomSize = room ? room.size : 0
      console.log(`👥 Room ${roomId} has ${roomSize} connected socket(s)`)

      // Broadcast to ALL clients in the room (including sender)
      io.to(roomId).emit('receive_message', messagePayload)
      console.log(`📢 Broadcasted 'receive_message' to room ${roomId} with ${roomSize} socket(s)`)

      console.log(`✅ Message sent in room ${roomId} by ${senderId}`)
    } catch (error) {
      console.error('❌ Error saving message:', error)
      socket.emit('error', { message: 'Failed to send message' })
    }
  })

  // Typing indicator
  socket.on('typing', (data) => {
    const { roomId, userId, isTyping } = data
    if (roomId && userId) {
      socket.to(roomId).emit('typing', {
        userId,
        isTyping: isTyping !== false
      })
    }
  })

  // Mark messages as read
  socket.on('mark_read', async (data) => {
    try {
      const { roomId, userId } = data

      if (!roomId || !userId) return

      await Message.updateMany(
        { roomId, senderId: { $ne: userId }, read: false },
        { $set: { read: true, readAt: new Date() } }
      )

      // Notify others in the room
      io.to(roomId).emit('messages_read', { roomId, userId })
    } catch (error) {
      console.error('Error marking messages as read:', error)
    }
  })

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log('👋 User disconnected:', socket.id)
  })
})

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

server.listen(PORT, () => {
  console.log(`🚀 Socket.IO chat server listening on port ${PORT}`)
  console.log(`📡 CORS enabled for: ${NEXTJS_URL}`)
})

