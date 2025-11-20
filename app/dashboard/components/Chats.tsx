'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Search, Phone, Video, Info, Paperclip, Smile, Send, MessageSquare, Users, Loader2, Plus, X, UserPlus } from 'lucide-react'
import { useUser } from '../../contexts/UserContext'
import { useSocket } from '../../components/SocketProvider'
import { generateRoomId } from '@/app/utils/chatUtils'
import { userApi } from '@/app/utils/api'

interface Message {
  _id: string
  roomId: string
  senderId: string
  text: string
  createdAt: string | Date
  read?: boolean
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
  const [typingUser, setTypingUser] = useState<string | null>(null)
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const currentRoomIdRef = useRef<string | null>(null)
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null)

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

  // Load messages for selected chat - Initial load and refresh
  useEffect(() => {
    const loadMessages = async () => {
      if (!selectedChat || !user?._id) return

      try {
        setMessagesLoading(true)
        const response = await fetch(`/api/chat/messages/${selectedChat.roomId}`)
        if (response.ok) {
          const data = await response.json()
          
          // Sort messages by createdAt to ensure proper order
          const sortedMessages = (data || []).sort((a: Message, b: Message) => {
            const timeA = new Date(a.createdAt).getTime()
            const timeB = new Date(b.createdAt).getTime()
            return timeA - timeB
          })
          
          setMessages(sortedMessages)
          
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

    loadMessages()
  }, [selectedChat?.roomId, user?._id]) // Only reload when roomId changes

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
          const updated = [...withoutOptimistic, message].sort((a, b) => {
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
                    text: message.text,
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
              text: message.text,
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

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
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

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedChat || !user?._id) {
      console.log('⚠️ Cannot send message: missing requirements')
      return
    }

    if (!socket || !isConnected) {
      console.error('❌ Socket not connected! Cannot send message.')
      alert('Connection lost. Please refresh the page.')
      return
    }

    const messageText = newMessage.trim()
    const messageData = {
      roomId: selectedChat.roomId,
      senderId: user._id,
      text: messageText
    }

    console.log('📤 Sending message via Socket.IO:', messageData)

    // Optimistic update - add message immediately to UI (NO API CALL)
    const optimisticMessage: Message = {
      _id: `temp-${Date.now()}`,
      roomId: selectedChat.roomId,
      senderId: user._id,
      text: messageText,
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
    setChats((prev) => {
      const updated = prev.map((chat) =>
        chat.roomId === selectedChat.roomId
          ? {
              ...chat,
              lastMessage: {
                text: messageText,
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

    // Send message via Socket.IO ONLY (NO API FETCH)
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
      handleSendMessage()
    }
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
        <div className="h-full flex flex-col md:flex-row">
          {/* Chat List Sidebar */}
          <div className="w-full md:w-80 lg:w-96 border-r-0 md:border-r border-border-light/50 dark:border-border-dark/50 flex flex-col">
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
                  <div className="mt-3 max-h-48 overflow-y-auto space-y-2">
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

          {/* Chat Window */}
          {selectedChat ? (
            <div className="hidden md:flex flex-1 flex-col">
              {/* Chat Header */}
              <div className="p-6 border-b border-border-light/50 dark:border-border-dark/50 bg-background-light dark:bg-background-dark">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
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
                  <div className="p-6 space-y-4 pb-4">
                    {messages.length === 0 ? (
                      <div className="text-center text-text_secondary-light dark:text-text_secondary-dark py-8">
                        <MessageSquare size={48} className="mx-auto mb-4 opacity-50" />
                        <p className="font-semibold mb-2">No messages yet</p>
                        <p className="text-sm">Start the conversation by sending a message!</p>
                      </div>
                    ) : (
                      messages.map((message) => (
                        <div
                          key={message._id}
                          className={`flex ${
                            message.senderId === user?._id
                              ? 'justify-end'
                              : 'justify-start'
                          }`}
                        >
                          <div
                            className={`max-w-[70%] rounded-2xl px-4 py-3 ${
                              message.senderId === user?._id
                                ? 'bg-primary text-black'
                                : 'bg-surface-light dark:bg-surface-dark text-text_primary-light dark:text-text_primary-dark border border-border-light/50 dark:border-border-dark/50'
                            }`}
                          >
                            <p className="text-sm leading-relaxed">
                              {message.text}
                            </p>
                            <p
                              className={`text-xs mt-2 ${
                                message.senderId === user?._id
                                  ? 'text-black/70'
                                  : 'text-text_secondary-light dark:text-text_secondary-dark'
                              }`}
                            >
                              {formatTime(message.createdAt)}
                            </p>
                          </div>
                        </div>
                      ))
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
              <div className="p-6 border-t border-border-light/50 dark:border-border-dark/50 bg-background-light dark:bg-background-dark">
                <div className="flex items-center gap-3">
                  <button className="p-2 rounded-lg hover:bg-surface-light dark:hover:bg-surface-dark transition-colors duration-200">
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
                    className="flex-1 px-4 py-3 bg-surface-light dark:bg-surface-dark border border-border-light/50 dark:border-border-dark/50 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-text_primary-light dark:text-text_primary-dark"
                  />
                  <button className="p-2 rounded-lg hover:bg-surface-light dark:hover:bg-surface-dark transition-colors duration-200">
                    <Smile
                      size={18}
                      className="text-text_secondary-light dark:text-text_secondary-dark"
                    />
                  </button>
                  <button
                    onClick={handleSendMessage}
                    disabled={!newMessage.trim() || !isConnected}
                    className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    <Send size={16} />
                    Send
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
    </div>
  )
}
