const express = require('express')
const http = require('http')
const { Server } = require('socket.io')
const mongoose = require('mongoose')
const cors = require('cors')
require('dotenv').config()

// Define Message schema directly (since we can't import TypeScript files)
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
    text: {
      type: String,
      required: true
    },
    read: {
      type: Boolean,
      default: false
    },
    readAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
)

// Compound index for efficient room queries
MessageSchema.index({ roomId: 1, createdAt: 1 })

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

// REST endpoint to get previous messages of a room
app.get('/messages/:roomId', async (req, res) => {
  try {
    const { roomId } = req.params
    const limit = parseInt(req.query.limit) || 50
    const skip = parseInt(req.query.skip) || 0

    const messages = await Message.find({ roomId })
      .sort({ createdAt: 1 })
      .limit(limit)
      .skip(skip)
      .lean()

    res.json(messages)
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

  // Send a message
  socket.on('send_message', async (data) => {
    try {
      const { roomId, senderId, text } = data

      console.log(`📤 Received send_message event:`, { roomId, senderId, text: text?.substring(0, 50) })

      if (!roomId || !senderId || !text) {
        console.error('❌ Missing required fields:', { roomId, senderId, text: !!text })
        socket.emit('error', { message: 'Missing required fields' })
        return
      }

      // Create and save message
      const message = await Message.create({
        roomId,
        senderId,
        text: text.trim(),
        read: false
      })

      const messagePayload = {
        _id: message._id.toString(),
        roomId: message.roomId,
        senderId: message.senderId,
        text: message.text,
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

