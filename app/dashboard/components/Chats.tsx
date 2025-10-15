'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Search, Phone, Video, Info, Paperclip, Smile, Send, MessageSquare, Users } from 'lucide-react'

interface Message {
  id: string
  text: string
  sender: 'user' | 'other'
  timestamp: Date
  read: boolean
}

interface Chat {
  id: string
  name: string
  company?: string
  avatar: string
  lastMessage: string
  timestamp: Date
  unread: number
  online: boolean
  type: 'recruiter' | 'candidate' | 'company'
}

// Mock chat data
const mockChats: Chat[] = [
  {
    id: '1',
    name: 'Sarah Johnson',
    company: 'TechCorp',
    avatar: '👩‍💼',
    lastMessage: 'Thanks for your interest! When can you start?',
    timestamp: new Date(Date.now() - 5 * 60 * 1000),
    unread: 2,
    online: true,
    type: 'recruiter'
  },
  {
    id: '2',
    name: 'Mike Chen',
    company: 'DesignLab',
    avatar: '👨‍💻',
    lastMessage: 'I reviewed your portfolio, looks great!',
    timestamp: new Date(Date.now() - 30 * 60 * 1000),
    unread: 0,
    online: true,
    type: 'recruiter'
  },
  {
    id: '3',
    name: 'Emma Davis',
    company: 'StartupXYZ',
    avatar: '👩‍🎨',
    lastMessage: 'Can we schedule an interview for next week?',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    unread: 1,
    online: false,
    type: 'recruiter'
  },
  {
    id: '4',
    name: 'CloudTech HR',
    company: 'CloudTech',
    avatar: '🏢',
    lastMessage: 'We have an exciting opportunity for you',
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
    unread: 0,
    online: false,
    type: 'company'
  }
]

const mockMessages: { [key: string]: Message[] } = {
  '1': [
    {
      id: '1',
      text: 'Hi! I saw your application for the Senior React Developer position.',
      sender: 'other',
      timestamp: new Date(Date.now() - 60 * 60 * 1000),
      read: true
    },
    {
      id: '2',
      text: 'Hello! Yes, I\'m very interested in the position.',
      sender: 'user',
      timestamp: new Date(Date.now() - 55 * 60 * 1000),
      read: true
    },
    {
      id: '3',
      text: 'Great! Your experience looks perfect for our team. Do you have any questions about the role?',
      sender: 'other',
      timestamp: new Date(Date.now() - 50 * 60 * 1000),
      read: true
    },
    {
      id: '4',
      text: 'Yes, I\'d like to know more about the tech stack and team structure.',
      sender: 'user',
      timestamp: new Date(Date.now() - 45 * 60 * 1000),
      read: true
    },
    {
      id: '5',
      text: 'Thanks for your interest! When can you start?',
      sender: 'other',
      timestamp: new Date(Date.now() - 5 * 60 * 1000),
      read: false
    }
  ]
}

export default function Chats() {
  const [selectedChat, setSelectedChat] = useState<Chat | null>(mockChats[0])
  const [messages, setMessages] = useState<Message[]>(mockMessages['1'] || [])
  const [newMessage, setNewMessage] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const filteredChats = mockChats.filter(chat =>
    chat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    chat.company?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSelectChat = (chat: Chat) => {
    setSelectedChat(chat)
    setMessages(mockMessages[chat.id] || [])
  }

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedChat) return

    const message: Message = {
      id: Date.now().toString(),
      text: newMessage,
      sender: 'user',
      timestamp: new Date(),
      read: true
    }

    setMessages([...messages, message])
    setNewMessage('')
  }

  const formatTime = (date: Date) => {
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 1) return 'Just now'
    if (minutes < 60) return `${minutes}m ago`
    if (hours < 24) return `${hours}h ago`
    if (days === 1) return 'Yesterday'
    return date.toLocaleDateString()
  }

  return (
    <div className="w-full max-w-7xl mx-auto">
      {/* Header Section */}
      <div className="mb-6 md:mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 md:p-3 bg-primary/10 rounded-xl">
            <MessageSquare size={24} className="md:hidden text-primary" />
            <MessageSquare size={28} className="hidden md:block text-primary" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-text_primary-light dark:text-text_primary-dark">Messages</h1>
            <p className="text-sm md:text-base text-text_secondary-light dark:text-text_secondary-dark">Connect with recruiters and candidates</p>
          </div>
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
                <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text_secondary-light dark:text-text_secondary-dark" />
              </div>
            </div>

            {/* Chat List */}
            <div className="flex-1 overflow-y-auto scrollbar-hide min-h-0">
              {filteredChats.map((chat) => (
                <div
                  key={chat.id}
                  onClick={() => handleSelectChat(chat)}
                  className={`p-3 md:p-4 cursor-pointer transition-all duration-200 hover:bg-background-light dark:hover:bg-surface-dark ${
                    selectedChat?.id === chat.id
                      ? 'bg-primary/10 border-r-0 md:border-r-4 border-r-primary'
                      : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {/* Avatar */}
                    <div className="relative flex-shrink-0">
                      <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-primary/10 flex items-center justify-center text-lg md:text-2xl border-2 border-primary/20">
                        {chat.avatar}
                      </div>
                      {chat.online && (
                        <div className="absolute bottom-0 right-0 w-2.5 h-2.5 md:w-3 md:h-3 bg-accent rounded-full border-2 border-surface-light dark:border-surface-dark"></div>
                      )}
                    </div>

                {/* Chat Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-semibold text-text-primary-light dark:text-text-primary-dark truncate">
                      {chat.name}
                    </h3>
                    <span className="text-xs text-text-secondary-light dark:text-text-secondary-dark flex-shrink-0 ml-2">
                      {formatTime(chat.timestamp)}
                    </span>
                  </div>
                  {chat.company && (
                    <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-1">
                      {chat.company}
                    </p>
                  )}
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark truncate">
                      {chat.lastMessage}
                    </p>
                    {chat.unread > 0 && (
                      <span className="ml-2 px-2 py-0.5 bg-primary text-black text-xs rounded-full flex-shrink-0">
                        {chat.unread}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

          {/* Chat Window */}
          {selectedChat ? (
            <div className="hidden md:flex flex-1 flex-col">
              {/* Chat Header */}
              <div className="p-6 border-b border-border-light/50 dark:border-border-dark/50 bg-background-light dark:bg-background-dark">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-2xl border-2 border-primary/20">
                        {selectedChat.avatar}
                      </div>
                      {selectedChat.online && (
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-accent rounded-full border-2 border-surface-light dark:border-surface-dark"></div>
                      )}
                    </div>
                    <div>
                      <h3 className="font-semibold text-text_primary-light dark:text-text_primary-dark text-lg">
                        {selectedChat.name}
                      </h3>
                      <p className="text-sm text-text_secondary-light dark:text-text_secondary-dark">
                        {selectedChat.online ? 'Online' : 'Offline'} • {selectedChat.company}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="p-2 rounded-lg hover:bg-surface-light dark:hover:bg-surface-dark transition-colors duration-200">
                      <Phone size={18} className="text-text_secondary-light dark:text-text_secondary-dark" />
                    </button>
                    <button className="p-2 rounded-lg hover:bg-surface-light dark:hover:bg-surface-dark transition-colors duration-200">
                      <Video size={18} className="text-text_secondary-light dark:text-text_secondary-dark" />
                    </button>
                    <button className="p-2 rounded-lg hover:bg-surface-light dark:hover:bg-surface-dark transition-colors duration-200">
                      <Info size={18} className="text-text_secondary-light dark:text-text_secondary-dark" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto scrollbar-hide bg-background-light/30 dark:bg-background-dark/30 min-h-0">
                <div className="p-6 space-y-4 pb-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[70%] rounded-2xl px-4 py-3 ${
                          message.sender === 'user'
                            ? 'bg-primary text-black'
                            : 'bg-surface-light dark:bg-surface-dark text-text_primary-light dark:text-text_primary-dark border border-border-light/50 dark:border-border-dark/50'
                        }`}
                      >
                        <p className="text-sm leading-relaxed">{message.text}</p>
                        <p
                          className={`text-xs mt-2 ${
                            message.sender === 'user'
                              ? 'text-black/70'
                              : 'text-text_secondary-light dark:text-text_secondary-dark'
                          }`}
                        >
                          {formatTime(message.timestamp)}
                        </p>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              </div>

              {/* Message Input */}
              <div className="p-6 border-t border-border-light/50 dark:border-border-dark/50 bg-background-light dark:bg-background-dark">
                <div className="flex items-center gap-3">
                  <button className="p-2 rounded-lg hover:bg-surface-light dark:hover:bg-surface-dark transition-colors duration-200">
                    <Paperclip size={18} className="text-text_secondary-light dark:text-text_secondary-dark" />
                  </button>
                  <input
                    type="text"
                    placeholder="Type a message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    className="flex-1 px-4 py-3 bg-surface-light dark:bg-surface-dark border border-border-light/50 dark:border-border-dark/50 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-text_primary-light dark:text-text_primary-dark"
                  />
                  <button className="p-2 rounded-lg hover:bg-surface-light dark:hover:bg-surface-dark transition-colors duration-200">
                    <Smile size={18} className="text-text_secondary-light dark:text-text_secondary-dark" />
                  </button>
                  <button
                    onClick={handleSendMessage}
                    disabled={!newMessage.trim()}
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
              Select a conversation
            </h3>
            <p className="text-text_secondary-light dark:text-text_secondary-dark">
              Choose a chat from the list to start messaging
            </p>
          </div>
        </div>
      )}
        </div>
      </div>
    </div>
  )
}
