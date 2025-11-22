'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Search, Phone, Video, Info, Paperclip, Smile, Send, MessageSquare, Users, Loader2, Plus, X, UserPlus, Download, FileText } from 'lucide-react'
import { useUser } from '../../contexts/UserContext'
import { useSocket } from '../../components/SocketProvider'
import { generateRoomId } from '@/app/utils/chatUtils'
import { userApi } from '@/app/utils/api'

interface Message {
  _id: string
  roomId: string
  senderId: string
  content?: string // Cloudinary URL for files
  text: string // Text content or legacy field
  type?: 'text' | 'image' | 'video' | 'file' | 'document' // Message type
  fileName?: string // Original filename for file/document messages
  fileSize?: number // File size in bytes
  fileType?: string // MIME type of the file
  createdAt: string | Date
  read?: boolean
  readAt?: Date
}

interface ChatRoom {
  roomId: string
  otherUser: {
    _id: string
    name: string
    email: string
    profilePicture?: string
    isProfessional: boolean
    companyName?: string | null
  } | null
  lastMessage: {
    text: string
    senderId: string
    createdAt: string | Date
  }
  unreadCount: number
}

interface SearchedUser {
  _id: string
  name: string
  email: string
  profilePicture?: string
  isProfessional: boolean
  professionalDetails?: {
    companyName?: string
  }
}

export default function Chats() {
  const { user } = useUser()
  const { socket, isConnected } = useSocket()
  const [chats, setChats] = useState<ChatRoom[]>([])
  const [selectedChat, setSelectedChat] = useState<ChatRoom | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [userSearchQuery, setUserSearchQuery] = useState('')
  const [searchedUsers, setSearchedUsers] = useState<SearchedUser[]>([])
  const [showUserSearch, setShowUserSearch] = useState(false)
  const [searchingUsers, setSearchingUsers] = useState(false)
  const [loading, setLoading] = useState(true)
  const [messagesLoading, setMessagesLoading] = useState(false)
  const [loadingOlderMessages, setLoadingOlderMessages] = useState(false)
  const [hasMoreMessages, setHasMoreMessages] = useState(true)
  const [nextCursor, setNextCursor] = useState<string | null>(null)
  const [typingUser, setTypingUser] = useState<string | null>(null)
  const [isTyping, setIsTyping] = useState(false)
  const [previewFile, setPreviewFile] = useState<{
    url: string
    fileName?: string
    fileType?: string
    type: 'image' | 'video' | 'file' | 'document'
  } | null>(null)
  const [fileToSend, setFileToSend] = useState<{
    file: File
    preview: string
    type: 'image' | 'video' | 'file' | 'document'
  } | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const messagesContainerRef = useRef<HTMLDivElement>(null)
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const currentRoomIdRef = useRef<string | null>(null)
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const isInitialLoadRef = useRef(true)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Helper function to generate room ID
  const getRoomId = useCallback((userId1: string, userId2: string): string => {
    const sorted = [userId1, userId2].sort()
    return `${sorted[0]}_${sorted[1]}`
  }, [])

  // Load chat rooms
  useEffect(() => {
    const loadChats = async () => {
      if (!user?._id) return

      try {
        setLoading(true)
        const response = await fetch(`/api/chat/rooms?userId=${user._id}`)
        if (response.ok) {
          const data = await response.json()
          setChats(data.chats || [])
        } else {
          console.error('Failed to load chats')
        }
      } catch (error) {
        console.error('Error loading chats:', error)
      } finally {
        setLoading(false)
      }
    }

    loadChats()
  }, [user?._id])

  // Search users with debounce
  useEffect(() => {
    if (!userSearchQuery.trim()) {
      setSearchedUsers([])
      return
    }

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current)
    }

    searchTimeoutRef.current = setTimeout(async () => {
      try {
        setSearchingUsers(true)
        const response = await userApi.getUsers({
          search: userSearchQuery,
          limit: 10
        })
        
        // Filter out current user and users already in chats
        const existingUserIds = new Set(chats.map(chat => chat.otherUser?._id).filter(Boolean))
        const filtered = response.users.filter(
          (u: SearchedUser) => u._id !== user?._id && !existingUserIds.has(u._id)
        )
        setSearchedUsers(filtered)
      } catch (error) {
        console.error('Error searching users:', error)
        setSearchedUsers([])
      } finally {
        setSearchingUsers(false)
      }
    }, 300)

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current)
      }
    }
  }, [userSearchQuery, user?._id, chats])

  // Load messages for selected chat - OPTIMIZED with cursor pagination
  useEffect(() => {
    const loadMessages = async () => {
      if (!selectedChat || !user?._id) return

      try {
        setMessagesLoading(true)
        isInitialLoadRef.current = true
        
        // Load initial 30 messages (cursor-based pagination)
        const response = await fetch(`/api/chat/messages/${selectedChat.roomId}?limit=30`)
        
        if (response.ok) {
          const data = await response.json()
          
          // Handle new cursor-based response format
          const messagesList = data.messages || data || []
          
          // Sort messages by createdAt to ensure proper order
          const sortedMessages = messagesList.sort((a: Message, b: Message) => {
            const timeA = new Date(a.createdAt).getTime()
            const timeB = new Date(b.createdAt).getTime()
            return timeA - timeB
          })
          
          setMessages(sortedMessages)
          setNextCursor(data.nextCursor || null)
          setHasMoreMessages(data.hasMore !== false)
          
          // Scroll to bottom after initial load - FIXED: Wait for DOM update
          setTimeout(() => {
            scrollToBottom()
            isInitialLoadRef.current = false
          }, 300) // Wait for DOM to update
          
          // Mark messages as read
          await fetch(`/api/chat/messages/${selectedChat.roomId}/read`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: user._id })
          })
        } else {
          console.error('Failed to load messages')
        }
      } catch (error) {
        console.error('Error loading messages:', error)
      } finally {
        setMessagesLoading(false)
      }
    }

    // Reset pagination state when switching chats
    setMessages([])
    setNextCursor(null)
    setHasMoreMessages(true)
    loadMessages()
  }, [selectedChat?.roomId, user?._id]) // Only reload when roomId changes

  // Load older messages (infinite scroll) - OPTIMIZED
  const loadOlderMessages = useCallback(async () => {
    if (!selectedChat || !nextCursor || loadingOlderMessages || !hasMoreMessages) return

    try {
      setLoadingOlderMessages(true)
      
      // Save current scroll position
      const container = messagesContainerRef.current
      const scrollHeight = container?.scrollHeight || 0
      
      const response = await fetch(`/api/chat/messages/${selectedChat.roomId}?limit=30&cursor=${nextCursor}`)
      
      if (response.ok) {
        const data = await response.json()
        const olderMessages = data.messages || []
        
        if (olderMessages.length > 0) {
          // Prepend older messages to existing messages
          setMessages(prev => {
            const combined = [...olderMessages, ...prev]
            // Sort to ensure proper order
            return combined.sort((a: Message, b: Message) => {
              const timeA = new Date(a.createdAt).getTime()
              const timeB = new Date(b.createdAt).getTime()
              return timeA - timeB
            })
          })
          
          setNextCursor(data.nextCursor || null)
          setHasMoreMessages(data.hasMore !== false)
          
          // Restore scroll position after loading
          setTimeout(() => {
            if (container) {
              const newScrollHeight = container.scrollHeight
              container.scrollTop = newScrollHeight - scrollHeight
            }
          }, 50)
        } else {
          setHasMoreMessages(false)
        }
      }
    } catch (error) {
      console.error('Error loading older messages:', error)
    } finally {
      setLoadingOlderMessages(false)
    }
  }, [selectedChat, nextCursor, loadingOlderMessages, hasMoreMessages])

  // Infinite scroll handler - OPTIMIZED
  useEffect(() => {
    const container = messagesContainerRef.current
    if (!container || !selectedChat) return

    const handleScroll = () => {
      // Load more when user scrolls to top (within 200px)
      if (container.scrollTop < 200 && hasMoreMessages && !loadingOlderMessages) {
        loadOlderMessages()
      }
    }

    container.addEventListener('scroll', handleScroll)
    return () => container.removeEventListener('scroll', handleScroll)
  }, [selectedChat, hasMoreMessages, loadingOlderMessages, loadOlderMessages])

  // Stop typing helper function
  const stopTyping = useCallback(() => {
    if (!socket || !selectedChat || !user?._id) return

    setIsTyping((prev) => {
      if (prev) {
        socket.emit('typing', {
          roomId: selectedChat.roomId,
          userId: user._id,
          isTyping: false
        })
      }
      return false
    })

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current)
      typingTimeoutRef.current = null
    }
  }, [socket, selectedChat, user?._id])

  // Socket.IO: Join room when chat is selected
  useEffect(() => {
    if (!socket || !selectedChat) {
      console.log('⚠️ Cannot join room: socket or selectedChat missing')
      return
    }

    if (!isConnected) {
      console.error('❌ Socket not connected! Cannot join room.')
      return
    }

    console.log(`🔌 Joining room: ${selectedChat.roomId}`)

    // Stop typing when switching rooms
    stopTyping()

    // Leave previous room
    if (currentRoomIdRef.current) {
      console.log(`🚪 Leaving previous room: ${currentRoomIdRef.current}`)
      socket.emit('leave_room', currentRoomIdRef.current)
    }

    // Join new room
    currentRoomIdRef.current = selectedChat.roomId
    socket.emit('join_room', selectedChat.roomId)
    console.log(`✅ Emitted 'join_room' for room: ${selectedChat.roomId}`)

    // Verify join with acknowledgment
    socket.once('user_joined', (data) => {
      console.log(`✅ Confirmed joined room: ${selectedChat.roomId}`, data)
    })

    return () => {
      // Stop typing on cleanup
      stopTyping()
      if (currentRoomIdRef.current) {
        console.log(`🧹 Cleanup: Leaving room ${currentRoomIdRef.current}`)
        socket.emit('leave_room', currentRoomIdRef.current)
        currentRoomIdRef.current = null
      }
    }
  }, [socket, selectedChat, stopTyping, isConnected])

  // Use refs to access current state without causing re-renders
  const selectedChatRef = useRef(selectedChat)
  const userIdRef = useRef(user?._id)

  useEffect(() => {
    selectedChatRef.current = selectedChat
  }, [selectedChat])

  useEffect(() => {
    userIdRef.current = user?._id
  }, [user?._id])

  // Socket.IO: Listen for new messages - ALWAYS ACTIVE (Real-time updates)
  useEffect(() => {
    if (!socket) {
      console.log('⚠️ Socket not available')
      return
    }

    if (!user?._id) {
      console.log('⚠️ User not loaded yet')
      return
    }

    // Define handlers outside setupListeners so they can be cleaned up
    const handleReceiveMessage = (message: Message) => {
      console.log('📨 ===== REAL-TIME MESSAGE RECEIVED =====')
      console.log('📨 Message data:', message)

      const currentSelectedChat = selectedChatRef.current
      const currentUserId = userIdRef.current

      // Update messages for the current chat (if viewing that chat)
      if (message.roomId === currentSelectedChat?.roomId) {
        console.log('✅ Updating messages for current chat')
        setMessages((prev) => {
          // Check if message already exists (prevent duplicates)
          const exists = prev.some(m => m._id === message._id)
          if (exists) {
            console.log('⚠️ Message already exists, skipping')
            return prev
          }

          // Remove optimistic message if it exists (replace with real one)
          const withoutOptimistic = prev.filter(m => !m._id.startsWith('temp-'))
          
          // Add new message and sort by createdAt
          // Ensure message has content field (support both formats) - INCLUDES FILE METADATA
          const normalizedMessage = {
            ...message,
            content: message.content || message.text || '',
            type: message.type || 'text',
            text: message.text || message.content || '', // Legacy support
            fileName: message.fileName,
            fileSize: message.fileSize,
            fileType: message.fileType
          }
          const updated = [...withoutOptimistic, normalizedMessage].sort((a, b) => {
            const timeA = new Date(a.createdAt).getTime()
            const timeB = new Date(b.createdAt).getTime()
            return timeA - timeB
          })
          console.log('✅ Messages updated, new count:', updated.length)
          return updated
        })
        
        // Mark as read if it's the current room and not from current user
        if (message.senderId !== currentUserId) {
          fetch(`/api/chat/messages/${message.roomId}/read`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: currentUserId })
          }).catch(console.error)
        }
      } else {
        console.log('📬 Message for different chat, updating chat list only')
      }

      // ALWAYS update chat list with new last message (even if viewing different chat)
      setChats((prev) => {
        const existingChat = prev.find(c => c.roomId === message.roomId)
        
        if (existingChat) {
          // Update existing chat - move to top and update last message
          const updated = prev.map((chat) =>
            chat.roomId === message.roomId
              ? {
                  ...chat,
                  lastMessage: {
                    text: message.content || message.text || '',
                    senderId: message.senderId,
                    createdAt: message.createdAt
                  },
                  unreadCount:
                    message.senderId !== currentUserId && chat.roomId !== currentSelectedChat?.roomId
                      ? chat.unreadCount + 1
                      : chat.unreadCount
                }
              : chat
          )
          
          // Sort by last message time (most recent first)
          return updated.sort((a, b) => {
            const timeA = new Date(a.lastMessage.createdAt).getTime()
            const timeB = new Date(b.lastMessage.createdAt).getTime()
            return timeB - timeA
          })
        } else {
          // New chat - add it to the top of the list
          const newChat: ChatRoom = {
            roomId: message.roomId,
            otherUser: null, // Will be populated when we reload chats
            lastMessage: {
              text: message.content || message.text || '',
              senderId: message.senderId,
              createdAt: message.createdAt
            },
            unreadCount: message.senderId !== currentUserId ? 1 : 0
          }
          
          // Reload chats to get user details for new chat
          fetch(`/api/chat/rooms?userId=${currentUserId}`)
            .then(res => res.json())
            .then(data => {
              if (data.chats) {
                setChats(data.chats)
              }
            })
            .catch(console.error)
          
          return [newChat, ...prev]
        }
      })
    }

    const handleTyping = (data: { userId: string; isTyping: boolean }) => {
      const currentSelectedChat = selectedChatRef.current
      if (data.userId !== userIdRef.current && currentSelectedChat?.roomId) {
        if (data.isTyping) {
          setTypingUser(data.userId)
        } else {
          setTypingUser(null)
        }
      }
    }

    const handleError = (error: any) => {
      console.error('❌ Socket.IO error:', error)
    }

    // Setup function
    const setupListeners = () => {
      if (!socket?.connected) {
        console.error('❌ Socket not connected! Cannot set up listeners.')
        return
      }

      console.log('✅ Setting up Socket.IO listeners for real-time messages')
      console.log('🔌 Socket connection status:', socket.connected, 'Socket ID:', socket.id)

      // Register listeners
      socket.on('receive_message', handleReceiveMessage)
      socket.on('typing', handleTyping)
      socket.on('error', handleError)

      console.log('✅ Socket.IO listeners registered:')
      console.log('   - receive_message')
      console.log('   - typing')
      console.log('   - error')

      // Test listener registration
      console.log('🔍 Verifying listener registration...')
      const hasReceiveListener = socket.hasListeners('receive_message')
      console.log('   - receive_message listener active:', hasReceiveListener)
    }

    // Setup listeners if already connected
    if (isConnected) {
      setupListeners()
    }

    // Also setup when socket connects/reconnects
    const onConnect = () => {
      console.log('🔄 Socket connected/reconnected, setting up listeners...')
      setupListeners()
    }

    socket.on('connect', onConnect)

    // Cleanup
    return () => {
      console.log('🧹 Cleaning up Socket.IO listeners')
      socket.off('receive_message', handleReceiveMessage)
      socket.off('typing', handleTyping)
      socket.off('error', handleError)
      socket.off('connect', onConnect)
    }
  }, [socket, user?._id, isConnected]) // Include isConnected to re-setup when connection changes

  // Handle universal file upload - SUPPORTS ALL FILE TYPES
  const handleFileUpload = async (file: File) => {
    if (!selectedChat || !user?._id) return

    try {
      // Determine message type based on file type
      let messageType: 'image' | 'video' | 'file' | 'document' = 'file'
      
      if (file.type.startsWith('image/')) {
        messageType = 'image'
      } else if (file.type.startsWith('video/')) {
        messageType = 'video'
      } else if (file.type.includes('pdf') || file.type.includes('document') || 
                  file.type.includes('msword') || file.type.includes('wordprocessingml') ||
                  file.name.endsWith('.pdf') || file.name.endsWith('.doc') || 
                  file.name.endsWith('.docx') || file.name.endsWith('.txt')) {
        messageType = 'document'
      } else {
        messageType = 'file' // For all other file types
      }

      // Upload to Cloudinary
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        throw new Error('Failed to upload file')
      }

      const result = await response.json()
      
      // Send message with Cloudinary URL and file metadata
      await handleSendFileMessage(result.url, messageType, result.fileName, result.fileSize, result.fileType)
    } catch (error) {
      console.error('Error uploading file:', error)
      alert('Failed to upload file. Please try again.')
    }
  }

  // Send file message with metadata
  const handleSendFileMessage = async (
    url: string, 
    type: 'image' | 'video' | 'file' | 'document',
    fileName?: string,
    fileSize?: number,
    fileType?: string
  ) => {
    if (!selectedChat || !user?._id) return

    if (!socket || !isConnected) {
      console.error('❌ Socket not connected! Cannot send message.')
      alert('Connection lost. Please refresh the page.')
      return
    }

    const messageData = {
      roomId: selectedChat.roomId,
      senderId: user._id,
      content: url,
      type: type,
      text: fileName || url, // Legacy field
      fileName: fileName,
      fileSize: fileSize,
      fileType: fileType
    }

    console.log('📤 Sending file message via Socket.IO:', messageData)

    // Optimistic update
    const optimisticMessage: Message = {
      _id: `temp-${Date.now()}`,
      roomId: selectedChat.roomId,
      senderId: user._id,
      content: url,
      type: type,
      text: fileName || url,
      fileName: fileName,
      fileSize: fileSize,
      fileType: fileType,
      createdAt: new Date().toISOString(),
      read: false
    }

    setMessages((prev) => {
      const updated = [...prev, optimisticMessage].sort((a, b) => {
        const timeA = new Date(a.createdAt).getTime()
        const timeB = new Date(b.createdAt).getTime()
        return timeA - timeB
      })
      return updated
    })

    // Update chat list
    const previewText = type === 'image' ? '📷 Image' : 
                       type === 'video' ? '🎥 Video' : 
                       type === 'document' ? '📄 Document' : 
                       '📎 File'
    setChats((prev) => {
      const updated = prev.map((chat) =>
        chat.roomId === selectedChat.roomId
          ? {
              ...chat,
              lastMessage: {
                text: previewText,
                senderId: user._id,
                createdAt: new Date()
              }
            }
          : chat
      )
      return updated.sort((a, b) => {
        const timeA = new Date(a.lastMessage.createdAt).getTime()
        const timeB = new Date(b.lastMessage.createdAt).getTime()
        return timeB - timeA
      })
    })

    // Send via Socket.IO
    socket.emit('send_message', messageData)
    
    socket.once('error', (error) => {
      console.error('❌ Server error sending file message:', error)
    })
  }

  const handleSelectChat = (chat: ChatRoom) => {
    // Stop typing when switching chats
    stopTyping()
    setSelectedChat(chat)
    setMessages([])
    setShowUserSearch(false)
    setUserSearchQuery('')
    // Reset unread count
    setChats((prev) =>
      prev.map((c) =>
        c.roomId === chat.roomId ? { ...c, unreadCount: 0 } : c
      )
    )
  }

  const handleStartNewChat = (selectedUser: SearchedUser) => {
    if (!user?._id) return

    const roomId = getRoomId(user._id, selectedUser._id)
    
    // Check if chat already exists
    const existingChat = chats.find(c => c.roomId === roomId)
    if (existingChat) {
      handleSelectChat(existingChat)
      return
    }

    // Create new chat room
    const newChat: ChatRoom = {
      roomId,
      otherUser: {
        _id: selectedUser._id,
        name: selectedUser.name,
        email: selectedUser.email,
        profilePicture: selectedUser.profilePicture,
        isProfessional: selectedUser.isProfessional,
        companyName: selectedUser.professionalDetails?.companyName || null
      },
      lastMessage: {
        text: '',
        senderId: user._id,
        createdAt: new Date()
      },
      unreadCount: 0
    }

    setChats((prev) => [newChat, ...prev])
    setSelectedChat(newChat)
    setMessages([])
    setShowUserSearch(false)
    setUserSearchQuery('')
    setSearchedUsers([])
  }

  // Send text message - OPTIMIZED
  const handleSendMessage = async (content?: string, type: 'text' | 'image' | 'video' | 'file' | 'document' = 'text') => {
    const messageContent = content || newMessage.trim()
    
    if (!messageContent || !selectedChat || !user?._id) {
      console.log('⚠️ Cannot send message: missing requirements')
      return
    }

    if (!socket || !isConnected) {
      console.error('❌ Socket not connected! Cannot send message.')
      alert('Connection lost. Please refresh the page.')
      return
    }

    const messageData = {
      roomId: selectedChat.roomId,
      senderId: user._id,
      content: messageContent,
      type: type,
      text: messageContent // Legacy field for backward compatibility
    }

    console.log('📤 Sending message via Socket.IO:', messageData)

    // Optimistic update - add message immediately to UI
    const optimisticMessage: Message = {
      _id: `temp-${Date.now()}`,
      roomId: selectedChat.roomId,
      senderId: user._id,
      content: messageContent,
      type: type,
      text: messageContent,
      createdAt: new Date().toISOString(),
      read: false
    }

    setMessages((prev) => {
      const updated = [...prev, optimisticMessage].sort((a, b) => {
        const timeA = new Date(a.createdAt).getTime()
        const timeB = new Date(b.createdAt).getTime()
        return timeA - timeB
      })
      console.log('✅ Optimistic message added to UI')
      return updated
    })

    // Update chat list optimistically
    const previewText = type === 'text' ? messageContent : 
                       type === 'image' ? '📷 Image' : 
                       type === 'video' ? '🎥 Video' : 
                       type === 'document' ? '📄 Document' : 
                       '📎 File'
    setChats((prev) => {
      const updated = prev.map((chat) =>
        chat.roomId === selectedChat.roomId
          ? {
              ...chat,
              lastMessage: {
                text: previewText,
                senderId: user._id,
                createdAt: new Date()
              }
            }
          : chat
      )
      // Sort by last message time
      return updated.sort((a, b) => {
        const timeA = new Date(a.lastMessage.createdAt).getTime()
        const timeB = new Date(b.lastMessage.createdAt).getTime()
        return timeB - timeA
      })
    })

    // Send message via Socket.IO
    console.log('📤 Emitting send_message to Socket.IO server:', messageData)
    socket.emit('send_message', messageData)
    
    // Add acknowledgment handler
    socket.once('message_sent', () => {
      console.log('✅ Server confirmed message was sent')
    })

    socket.once('error', (error) => {
      console.error('❌ Server error sending message:', error)
    })
    
    console.log('✅ Message emitted to Socket.IO server')
    console.log('⏳ Waiting for receive_message event...')
    
    setNewMessage('')
    stopTyping()

    // The real message will replace the optimistic one when received via Socket.IO
    // NO window.location.reload() or fetchMessages() here!
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setNewMessage(value)

    if (!socket || !selectedChat || !user?._id) return

    // If input is empty, stop typing immediately
    if (!value.trim()) {
      stopTyping()
      return
    }

    // Send typing indicator if not already typing
    if (!isTyping) {
      setIsTyping(true)
      socket.emit('typing', {
        roomId: selectedChat.roomId,
        userId: user._id,
        isTyping: true
      })
    }

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current)
    }

    // Stop typing indicator after 2 seconds of inactivity
    typingTimeoutRef.current = setTimeout(() => {
      stopTyping()
    }, 2000)
  }

  const handleInputBlur = () => {
    // Stop typing when input loses focus
    stopTyping()
  }

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      if (newMessage.trim()) {
        handleSendMessage()
        setNewMessage('') // Clear input after sending
      }
    }
  }

  // Scroll to bottom helper function - IMPROVED with requestAnimationFrame
  const scrollToBottom = useCallback(() => {
    // Use requestAnimationFrame to ensure DOM is updated
    requestAnimationFrame(() => {
      if (messagesContainerRef.current) {
        messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight
      }
      if (messagesEndRef.current) {
        messagesEndRef.current.scrollIntoView({ behavior: 'auto' })
      }
    })
  }, [])

  // Auto-scroll to bottom when messages change (but not during initial load or loading older messages)
  useEffect(() => {
    if (!isInitialLoadRef.current && !loadingOlderMessages && messages.length > 0) {
      scrollToBottom()
    }
  }, [messages, loadingOlderMessages, scrollToBottom])

  // Handle file input change - Show preview BEFORE sending (WhatsApp style)
  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Determine message type based on file type
    let messageType: 'image' | 'video' | 'file' | 'document' = 'file'
    
    if (file.type.startsWith('image/')) {
      messageType = 'image'
    } else if (file.type.startsWith('video/')) {
      messageType = 'video'
    } else if (file.type.includes('pdf') || file.type.includes('document') || 
                file.type.includes('msword') || file.type.includes('wordprocessingml') ||
                file.name.endsWith('.pdf') || file.name.endsWith('.doc') || 
                file.name.endsWith('.docx') || file.name.endsWith('.txt')) {
      messageType = 'document'
    } else {
      messageType = 'file'
    }

    // Create preview URL
    let preview = ''
    if (messageType === 'image') {
      preview = URL.createObjectURL(file)
    } else if (messageType === 'video') {
      preview = URL.createObjectURL(file)
    } else {
      // For documents/files, we'll show file info in preview
      preview = ''
    }

    // Show preview modal before sending
    setFileToSend({
      file,
      preview,
      type: messageType
    })

    // Reset input so same file can be selected again
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // Confirm and send file after preview
  const confirmSendFile = async () => {
    if (!fileToSend) return
    
    // Clean up preview URL if it exists
    if (fileToSend.preview) {
      URL.revokeObjectURL(fileToSend.preview)
    }
    
    await handleFileUpload(fileToSend.file)
    setFileToSend(null)
  }

  // Cancel file send
  const cancelSendFile = () => {
    if (fileToSend?.preview) {
      URL.revokeObjectURL(fileToSend.preview)
    }
    setFileToSend(null)
  }

  const formatTime = (date: Date | string) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date
    const now = new Date()
    const diff = now.getTime() - dateObj.getTime()
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 1) return 'Just now'
    if (minutes < 60) return `${minutes}m ago`
    if (hours < 24) return `${hours}h ago`
    if (days === 1) return 'Yesterday'
    return dateObj.toLocaleDateString()
  }

  const getAvatarInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const filteredChats = chats.filter((chat) =>
    chat.otherUser?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    chat.otherUser?.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    chat.otherUser?.companyName?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (loading) {
    return (
      <div className="w-full max-w-7xl mx-auto">
        <div className="flex items-center justify-center h-64">
          <Loader2 size={32} className="animate-spin text-primary" />
          <span className="ml-2 text-text_secondary-light dark:text-text_secondary-dark">
            Loading chats...
          </span>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-7xl mx-auto">
      {/* Header Section */}
      <div className="mb-6 md:mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 md:p-3 bg-primary/10 rounded-xl">
              <MessageSquare size={24} className="md:hidden text-primary" />
              <MessageSquare size={28} className="hidden md:block text-primary" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-text_primary-light dark:text-text_primary-dark">
                Messages
              </h1>
              <p className="text-sm md:text-base text-text_secondary-light dark:text-text_secondary-dark">
                Connect with recruiters and candidates
                {isConnected && (
                  <span className="ml-2 text-green-500">● Connected</span>
                )}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              setShowUserSearch(true)
              setSelectedChat(null)
            }}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={18} />
            <span className="hidden md:inline">New Chat</span>
          </button>
        </div>
      </div>

      <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-lg border border-border-light/50 dark:border-border-dark/50 overflow-hidden h-[calc(100vh-180px)] md:h-[calc(100vh-200px)]">
        <div className="h-full flex">
          {/* Chat List Sidebar - Hidden on mobile when chat is selected */}
          <div className={`w-full md:w-80 lg:w-96 border-r-0 md:border-r border-border-light/50 dark:border-border-dark/50 flex flex-col ${selectedChat && !showUserSearch ? 'hidden md:flex' : 'flex'}`}>
            {/* Search Header */}
            <div className="p-4 md:p-6 border-b border-border-light/50 dark:border-border-dark/50">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search conversations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 md:py-3 bg-background-light dark:bg-background-dark border border-border-light/50 dark:border-border-dark/50 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-text_primary-light dark:text-text_primary-dark"
                />
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text_secondary-light dark:text-text_secondary-dark"
                />
              </div>
            </div>

            {/* User Search Modal */}
            {showUserSearch && (
              <div className="p-4 border-b border-border-light/50 dark:border-border-dark/50 bg-background-light dark:bg-background-dark">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-text_primary-light dark:text-text_primary-dark">
                    Start New Chat
                  </h3>
                  <button
                    onClick={() => {
                      setShowUserSearch(false)
                      setUserSearchQuery('')
                      setSearchedUsers([])
                    }}
                    className="p-1 rounded-lg hover:bg-surface-light dark:hover:bg-surface-dark"
                  >
                    <X size={18} className="text-text_secondary-light dark:text-text_secondary-dark" />
                  </button>
                </div>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search users by name or email..."
                    value={userSearchQuery}
                    onChange={(e) => setUserSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-surface-light dark:bg-surface-dark border border-border-light/50 dark:border-border-dark/50 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-text_primary-light dark:text-text_primary-dark"
                    autoFocus
                  />
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text_secondary-light dark:text-text_secondary-dark"
                  />
                </div>
                {searchingUsers && (
                  <div className="flex items-center justify-center py-4">
                    <Loader2 size={20} className="animate-spin text-primary" />
                  </div>
                )}
                {userSearchQuery && !searchingUsers && searchedUsers.length > 0 && (
                  <div className="mt-3 max-h-48 overflow-y-auto scrollbar-hide space-y-2">
                    {searchedUsers.map((searchedUser) => (
                      <div
                        key={searchedUser._id}
                        onClick={() => handleStartNewChat(searchedUser)}
                        className="p-3 rounded-lg hover:bg-surface-light dark:hover:bg-surface-dark cursor-pointer transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          {searchedUser.profilePicture ? (
                            <img
                              src={searchedUser.profilePicture}
                              alt={searchedUser.name}
                              className="w-10 h-10 rounded-full border-2 border-primary/20"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-sm border-2 border-primary/20">
                              {getAvatarInitials(searchedUser.name)}
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-sm text-text_primary-light dark:text-text_primary-dark truncate">
                              {searchedUser.name}
                            </p>
                            <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark truncate">
                              {searchedUser.email}
                            </p>
                            {searchedUser.professionalDetails?.companyName && (
                              <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                                {searchedUser.professionalDetails.companyName}
                              </p>
                            )}
                          </div>
                          <UserPlus size={16} className="text-primary flex-shrink-0" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {userSearchQuery && !searchingUsers && searchedUsers.length === 0 && (
                  <div className="mt-3 text-center py-4 text-text_secondary-light dark:text-text_secondary-dark text-sm">
                    No users found
                  </div>
                )}
              </div>
            )}

            {/* Chat List */}
            <div className="flex-1 overflow-y-auto scrollbar-hide min-h-0">
              {filteredChats.length === 0 && !showUserSearch ? (
                <div className="p-6 text-center text-text_secondary-light dark:text-text_secondary-dark">
                  <MessageSquare size={48} className="mx-auto mb-4 opacity-50" />
                  <p className="mb-4">No conversations yet</p>
                  <button
                    onClick={() => setShowUserSearch(true)}
                    className="btn-primary text-sm"
                  >
                    <Plus size={16} className="mr-2" />
                    Start New Chat
                  </button>
                </div>
              ) : (
                filteredChats.map((chat) => (
                  <div
                    key={chat.roomId}
                    onClick={() => handleSelectChat(chat)}
                    className={`p-3 md:p-4 cursor-pointer transition-all duration-200 hover:bg-background-light dark:hover:bg-surface-dark ${
                      selectedChat?.roomId === chat.roomId
                        ? 'bg-primary/10 border-r-0 md:border-r-4 border-r-primary'
                        : ''
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {/* Avatar */}
                      <div className="relative flex-shrink-0">
                        {chat.otherUser?.profilePicture ? (
                          <img
                            src={chat.otherUser.profilePicture}
                            alt={chat.otherUser.name}
                            className="w-10 h-10 md:w-12 md:h-12 rounded-full border-2 border-primary/20"
                          />
                        ) : (
                          <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-primary/10 flex items-center justify-center text-lg md:text-xl border-2 border-primary/20">
                            {chat.otherUser
                              ? getAvatarInitials(chat.otherUser.name)
                              : '?'}
                          </div>
                        )}
                      </div>

                      {/* Chat Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="font-semibold text-text-primary-light dark:text-text-primary-dark truncate">
                            {chat.otherUser?.name || 'Unknown User'}
                          </h3>
                          {chat.lastMessage.text && (
                            <span className="text-xs text-text-secondary-light dark:text-text-secondary-dark flex-shrink-0 ml-2">
                              {formatTime(chat.lastMessage.createdAt)}
                            </span>
                          )}
                        </div>
                        {chat.otherUser?.companyName && (
                          <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-1">
                            {chat.otherUser.companyName}
                          </p>
                        )}
                        <div className="flex items-center justify-between">
                          <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark truncate">
                            {chat.lastMessage.text ? (
                              <>
                                {chat.lastMessage.senderId === user?._id
                                  ? 'You: '
                                  : ''}
                                {chat.lastMessage.text}
                              </>
                            ) : (
                              <span className="italic">New conversation</span>
                            )}
                          </p>
                          {chat.unreadCount > 0 && (
                            <span className="ml-2 px-2 py-0.5 bg-primary text-black text-xs rounded-full flex-shrink-0">
                              {chat.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Chat Window - Show on mobile when chat is selected */}
          {selectedChat ? (
            <div className="flex flex-1 flex-col w-full">
              {/* Chat Header */}
              <div className="p-4 md:p-6 border-b border-border-light/50 dark:border-border-dark/50 bg-background-light dark:bg-background-dark">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 md:gap-4">
                    {/* Back button for mobile */}
                    <button
                      onClick={() => setSelectedChat(null)}
                      className="md:hidden p-2 rounded-lg hover:bg-surface-light dark:hover:bg-surface-dark transition-colors"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-text_primary-light dark:text-text_primary-dark">
                        <path d="M19 12H5M12 19l-7-7 7-7"/>
                      </svg>
                    </button>
                    {selectedChat.otherUser?.profilePicture ? (
                      <img
                        src={selectedChat.otherUser.profilePicture}
                        alt={selectedChat.otherUser.name}
                        className="w-12 h-12 rounded-full border-2 border-primary/20"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-xl border-2 border-primary/20">
                        {selectedChat.otherUser
                          ? getAvatarInitials(selectedChat.otherUser.name)
                          : '?'}
                      </div>
                    )}
                    <div>
                      <h3 className="font-semibold text-text_primary-light dark:text-text_primary-dark text-lg">
                        {selectedChat.otherUser?.name || 'Unknown User'}
                      </h3>
                      <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                        {selectedChat.otherUser?.companyName || 'User'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="p-2 rounded-lg hover:bg-surface-light dark:hover:bg-surface-dark transition-colors duration-200">
                      <Phone
                        size={18}
                        className="text-text_secondary-light dark:text-text_secondary-dark"
                      />
                    </button>
                    <button className="p-2 rounded-lg hover:bg-surface-light dark:hover:bg-surface-dark transition-colors duration-200">
                      <Video
                        size={18}
                        className="text-text_secondary-light dark:text-text_secondary-dark"
                      />
                    </button>
                    <button className="p-2 rounded-lg hover:bg-surface-light dark:hover:bg-surface-dark transition-colors duration-200">
                      <Info
                        size={18}
                        className="text-text_secondary-light dark:text-text_secondary-dark"
                      />
                    </button>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto scrollbar-hide bg-background-light/30 dark:bg-background-dark/30 min-h-0">
                {messagesLoading ? (
                  <div className="flex items-center justify-center h-full">
                    <Loader2 size={32} className="animate-spin text-primary" />
                  </div>
                ) : (
                  <div 
                    ref={messagesContainerRef}
                    className="p-6 space-y-4 pb-4 overflow-y-auto scrollbar-hide flex-1"
                    style={{ maxHeight: 'calc(100vh - 200px)' }}
                  >
                    {/* Load older messages indicator */}
                    {loadingOlderMessages && (
                      <div className="flex justify-center py-2">
                        <Loader2 size={20} className="animate-spin text-primary" />
                      </div>
                    )}
                    
                    {hasMoreMessages && !loadingOlderMessages && (
                      <div className="flex justify-center py-2">
                        <button
                          onClick={loadOlderMessages}
                          className="text-xs text-text_secondary-light dark:text-text_secondary-dark hover:text-primary transition-colors"
                        >
                          Load older messages
                        </button>
                      </div>
                    )}

                    {messages.length === 0 ? (
                      <div className="text-center text-text_secondary-light dark:text-text_secondary-dark py-8">
                        <MessageSquare size={48} className="mx-auto mb-4 opacity-50" />
                        <p className="font-semibold mb-2">No messages yet</p>
                        <p className="text-sm">Start the conversation by sending a message!</p>
                      </div>
                    ) : (
                      messages.map((message) => {
                        const messageContent = message.content || message.text || ''
                        const messageType = message.type || 'text'
                        const isOwnMessage = message.senderId === user?._id

                        return (
                          <div
                            key={message._id}
                            className={`flex ${
                              isOwnMessage
                                ? 'justify-end'
                                : 'justify-start'
                            }`}
                          >
                            <div
                              className={`max-w-[70%] rounded-2xl px-4 py-3 ${
                                isOwnMessage
                                  ? 'bg-surface-light dark:bg-surface-dark text-text_primary-light dark:text-text_primary-dark border border-border-light/30 dark:border-border-dark/30'
                                  : 'bg-surface-light dark:bg-surface-dark text-text_primary-light dark:text-text_primary-dark border border-border-light/30 dark:border-border-dark/30'
                              }`}
                            >
                              {/* Render based on message type - UNIVERSAL FILE SUPPORT */}
                              {messageType === 'image' ? (
                                <img
                                  src={messageContent}
                                  alt="Shared image"
                                  className="max-w-full h-auto rounded-lg mb-2 cursor-pointer hover:opacity-90 transition-opacity"
                                  onClick={() => setPreviewFile({
                                    url: messageContent,
                                    fileName: message.fileName,
                                    fileType: message.fileType,
                                    type: 'image'
                                  })}
                                />
                              ) : messageType === 'video' ? (
                                <div className="relative">
                                  <video
                                    src={messageContent}
                                    controls
                                    className="max-w-full h-auto rounded-lg mb-2"
                                  />
                                  <button
                                    onClick={() => setPreviewFile({
                                      url: messageContent,
                                      fileName: message.fileName,
                                      fileType: message.fileType,
                                      type: 'video'
                                    })}
                                    className="absolute top-2 right-2 p-2 bg-black/50 rounded-lg hover:bg-black/70 transition-colors"
                                    title="Fullscreen preview"
                                  >
                                    <Video size={16} className="text-white" />
                                  </button>
                                </div>
                              ) : messageType === 'file' || messageType === 'document' ? (
                                <div
                                  onClick={() => setPreviewFile({
                                    url: messageContent,
                                    fileName: message.fileName,
                                    fileType: message.fileType,
                                    type: messageType
                                  })}
                                  className="flex items-center gap-3 p-3 rounded-lg border border-primary/30 hover:border-primary/40 transition-colors mb-2 cursor-pointer bg-surface-light dark:bg-surface-dark"
                                  style={{ borderWidth: '0.5px' }}
                                >
                                  <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-background-light dark:bg-background-dark flex items-center justify-center border border-border-light/20 dark:border-border-dark/20">
                                    {messageType === 'document' ? (
                                      <span className="text-2xl">📄</span>
                                    ) : (
                                      <span className="text-2xl">📎</span>
                                    )}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-text_primary-light dark:text-text_primary-dark truncate">
                                      {message.fileName || 'Download file'}
                                    </p>
                                    {message.fileSize && (
                                      <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark mt-0.5">
                                        {(message.fileSize / 1024).toFixed(1)} KB
                                      </p>
                                    )}
                                  </div>
                                  <span className="text-xs text-text_secondary-light dark:text-text_secondary-dark">Tap to preview</span>
                                </div>
                              ) : (
                                <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                                  {messageContent}
                                </p>
                              )}
                              <p
                                className="text-xs mt-2 text-primary"
                              >
                                {formatTime(message.createdAt)}
                              </p>
                            </div>
                          </div>
                        )
                      })
                    )}
                    {typingUser && (
                      <div className="flex justify-start">
                        <div className="bg-surface-light dark:bg-surface-dark rounded-2xl px-4 py-3 border border-border-light/50 dark:border-border-dark/50">
                          <div className="flex gap-1">
                            <div className="w-2 h-2 bg-text_secondary-light dark:text-text_secondary-dark rounded-full animate-bounce" />
                            <div
                              className="w-2 h-2 bg-text_secondary-light dark:text-text_secondary-dark rounded-full animate-bounce"
                              style={{ animationDelay: '0.2s' }}
                            />
                            <div
                              className="w-2 h-2 bg-text_secondary-light dark:text-text_secondary-dark rounded-full animate-bounce"
                              style={{ animationDelay: '0.4s' }}
                            />
                          </div>
                        </div>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>
                )}
              </div>

              {/* Message Input */}
              <div className="p-3 md:p-6 border-t border-border-light/50 dark:border-border-dark/50 bg-background-light dark:bg-background-dark">
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  onChange={handleFileInputChange}
                  accept="*/*" // Accept all file types
                />
                <div className="flex items-center gap-2 md:gap-3">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="p-2 rounded-lg hover:bg-surface-light dark:hover:bg-surface-dark transition-colors duration-200 flex-shrink-0"
                    title="Attach file"
                  >
                    <Paperclip
                      size={18}
                      className="text-text_secondary-light dark:text-text_secondary-dark"
                    />
                  </button>
                  <input
                    type="text"
                    placeholder="Type a message..."
                    value={newMessage}
                    onChange={handleInputChange}
                    onKeyPress={handleKeyPress}
                    onBlur={handleInputBlur}
                    className="flex-1 px-3 md:px-4 py-2 md:py-3 bg-surface-light dark:bg-surface-dark border border-border-light/50 dark:border-border-dark/50 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-text_primary-light dark:text-text_primary-dark"
                  />
                  <button className="hidden md:block p-2 rounded-lg hover:bg-surface-light dark:hover:bg-surface-dark transition-colors duration-200 flex-shrink-0">
                    <Smile
                      size={18}
                      className="text-text_secondary-light dark:text-text_secondary-dark"
                    />
                  </button>
                  <button
                    onClick={() => {
                      if (newMessage.trim()) {
                        handleSendMessage()
                        setNewMessage('') // Clear input after sending
                      }
                    }}
                    disabled={!newMessage.trim() || !isConnected}
                    className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 flex-shrink-0 px-3 md:px-4"
                  >
                    <Send size={16} />
                    <span className="hidden md:inline">Send</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="hidden md:flex flex-1 items-center justify-center bg-background-light/30 dark:bg-background-dark/30">
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <MessageSquare size={32} className="text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-text_primary-light dark:text-text_primary-dark mb-2">
                  {showUserSearch ? 'Search for a user' : 'Select a conversation'}
                </h3>
                <p className="text-text_secondary-light dark:text-text_secondary-dark">
                  {showUserSearch
                    ? 'Type a name or email to find users to chat with'
                    : 'Choose a chat from the list or start a new conversation'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* File Preview Modal - WhatsApp Style */}
      {previewFile && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setPreviewFile(null)}
        >
          <div
            className="bg-background-light dark:bg-background-dark rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col border border-border-light/30 dark:border-border-dark/30"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border-light/30 dark:border-border-dark/30">
              <div className="flex items-center gap-3">
                {previewFile.type === 'document' ? (
                  <FileText size={24} className="text-primary" />
                ) : (
                  <Download size={24} className="text-primary" />
                )}
                <div>
                  <h3 className="font-semibold text-text_primary-light dark:text-text_primary-dark">
                    {previewFile.fileName || 'File Preview'}
                  </h3>
                  {previewFile.fileType && (
                    <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark">
                      {previewFile.fileType}
                    </p>
                  )}
                </div>
              </div>
              <button
                onClick={() => setPreviewFile(null)}
                className="p-2 rounded-lg hover:bg-surface-light dark:hover:bg-surface-dark transition-colors"
              >
                <X size={20} className="text-text_secondary-light dark:text-text_secondary-dark" />
              </button>
            </div>

            {/* Preview Content */}
            <div className="flex-1 overflow-auto scrollbar-hide p-4">
              {previewFile.type === 'image' ? (
                <div className="flex items-center justify-center">
                  <img
                    src={previewFile.url}
                    alt={previewFile.fileName || 'Preview'}
                    className="max-w-full max-h-[70vh] rounded-lg object-contain"
                  />
                </div>
              ) : previewFile.type === 'video' ? (
                <div className="flex items-center justify-center">
                  <video
                    src={previewFile.url}
                    controls
                    className="max-w-full max-h-[70vh] rounded-lg"
                  />
                </div>
              ) : previewFile.type === 'document' && previewFile.fileType?.includes('pdf') ? (
                <div className="w-full h-[70vh]">
                  <iframe
                    src={previewFile.url}
                    className="w-full h-full rounded-lg border border-border-light/30 dark:border-border-dark/30"
                    title={previewFile.fileName || 'Document Preview'}
                  />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-[70vh] text-center p-8">
                  <FileText size={64} className="text-text_secondary-light dark:text-text_secondary-dark mb-4" />
                  <p className="text-text_primary-light dark:text-text_primary-dark font-medium mb-2">
                    {previewFile.fileName || 'File Preview'}
                  </p>
                  <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark mb-6">
                    Preview not available for this file type
                  </p>
                  <a
                    href={previewFile.url}
                    download={previewFile.fileName}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary flex items-center gap-2"
                  >
                    <Download size={18} />
                    Download File
                  </a>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="p-4 border-t border-border-light/30 dark:border-border-dark/30 flex items-center justify-end gap-3">
              <button
                onClick={() => setPreviewFile(null)}
                className="px-4 py-2 rounded-lg bg-surface-light dark:bg-surface-dark text-text_primary-light dark:text-text_primary-dark hover:bg-surface-light/80 dark:hover:bg-surface-dark/80 transition-colors"
              >
                Close
              </button>
              <a
                href={previewFile.url}
                download={previewFile.fileName}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary flex items-center gap-2"
              >
                <Download size={18} />
                Download
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Pre-Send File Preview Modal - WhatsApp Style */}
      {fileToSend && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={cancelSendFile}
        >
          <div
            className="bg-background-light dark:bg-background-dark rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-hidden flex flex-col border border-border-light/30 dark:border-border-dark/30"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border-light/30 dark:border-border-dark/30">
              <h3 className="font-semibold text-text_primary-light dark:text-text_primary-dark">
                Preview File
              </h3>
              <button
                onClick={cancelSendFile}
                className="p-2 rounded-lg hover:bg-surface-light dark:hover:bg-surface-dark transition-colors"
              >
                <X size={20} className="text-text_secondary-light dark:text-text_secondary-dark" />
              </button>
            </div>

            {/* Preview Content */}
            <div className="flex-1 overflow-auto scrollbar-hide p-4">
              {fileToSend.type === 'image' ? (
                <div className="flex items-center justify-center">
                  <img
                    src={fileToSend.preview}
                    alt={fileToSend.file.name}
                    className="max-w-full max-h-[60vh] rounded-lg object-contain"
                  />
                </div>
              ) : fileToSend.type === 'video' ? (
                <div className="flex items-center justify-center">
                  <video
                    src={fileToSend.preview}
                    controls
                    className="max-w-full max-h-[60vh] rounded-lg"
                  />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center min-h-[40vh] text-center p-8">
                  <FileText size={64} className="text-text_secondary-light dark:text-text_secondary-dark mb-4" />
                  <p className="text-text_primary-light dark:text-text_primary-dark font-medium mb-2 text-lg">
                    {fileToSend.file.name}
                  </p>
                  <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                    {(fileToSend.file.size / 1024).toFixed(1)} KB
                  </p>
                  <p className="text-xs text-text_secondary-light dark:text-text_secondary-dark mt-4">
                    {fileToSend.file.type || 'File type not specified'}
                  </p>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="p-4 border-t border-border-light/30 dark:border-border-dark/30 flex items-center justify-end gap-3">
              <button
                onClick={cancelSendFile}
                className="px-4 py-2 rounded-lg bg-surface-light dark:bg-surface-dark text-text_primary-light dark:text-text_primary-dark hover:bg-surface-light/80 dark:hover:bg-surface-dark/80 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmSendFile}
                className="btn-primary flex items-center gap-2"
              >
                <Send size={18} />
                Send File
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
