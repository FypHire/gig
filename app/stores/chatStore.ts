import { create } from 'zustand'

export interface Message {
  _id: string
  roomId: string
  senderId: string
  content?: string
  text: string
  type?: 'text' | 'image' | 'video' | 'file' | 'document'
  fileName?: string
  fileSize?: number
  fileType?: string
  createdAt: string | Date
  read?: boolean
  readAt?: Date
}

export interface ChatRoom {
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

export interface SearchedUser {
  _id: string
  name: string
  email: string
  profilePicture?: string
  isProfessional: boolean
  professionalDetails?: {
    companyName?: string
  }
}

export interface PreviewFile {
  url: string
  fileName?: string
  fileType?: string
  type: 'image' | 'video' | 'file' | 'document'
}

export interface FileToSend {
  file: File
  preview: string
  type: 'image' | 'video' | 'file' | 'document'
}

interface ChatState {
  chats: ChatRoom[]
  selectedChat: ChatRoom | null
  messages: Message[]
  loading: boolean
  messagesLoading: boolean
  loadingOlderMessages: boolean
  hasMoreMessages: boolean
  nextCursor: string | null
  typingUser: string | null
  isTyping: boolean
  previewFile: PreviewFile | null
  fileToSend: FileToSend | null

  setChats: (chats: ChatRoom[] | ((prev: ChatRoom[]) => ChatRoom[])) => void
  setSelectedChat: (chat: ChatRoom | null) => void
  setMessages: (messages: Message[]) => void
  addMessage: (message: Message) => void
  prependMessages: (messages: Message[]) => void
  updateChatLastMessage: (roomId: string, lastMessage: ChatRoom['lastMessage']) => void
  setLoading: (v: boolean) => void
  setMessagesLoading: (v: boolean) => void
  setLoadingOlderMessages: (v: boolean) => void
  setPagination: (hasMore: boolean, cursor: string | null) => void
  setTypingUser: (userId: string | null) => void
  setIsTyping: (v: boolean) => void
  setPreviewFile: (file: PreviewFile | null) => void
  setFileToSend: (file: FileToSend | null) => void
  clearSelectedChat: () => void
}

export const useChatStore = create<ChatState>((set) => ({
  chats: [],
  selectedChat: null,
  messages: [],
  loading: true,
  messagesLoading: false,
  loadingOlderMessages: false,
  hasMoreMessages: true,
  nextCursor: null,
  typingUser: null,
  isTyping: false,
  previewFile: null,
  fileToSend: null,

  setChats: (chats) =>
    set((state) => ({ chats: typeof chats === 'function' ? chats(state.chats) : chats })),
  setSelectedChat: (chat) =>
    set({ selectedChat: chat, messages: [], hasMoreMessages: true, nextCursor: null }),
  setMessages: (messages) => set({ messages }),
  addMessage: (message) =>
    set((state) => {
      const exists = state.messages.some((m) => m._id === message._id)
      if (exists) return {}
      return { messages: [...state.messages, message] }
    }),
  prependMessages: (messages) =>
    set((state) => ({ messages: [...messages, ...state.messages] })),
  updateChatLastMessage: (roomId, lastMessage) =>
    set((state) => ({
      chats: state.chats.map((c) =>
        c.roomId === roomId ? { ...c, lastMessage } : c
      ),
    })),
  setLoading: (v) => set({ loading: v }),
  setMessagesLoading: (v) => set({ messagesLoading: v }),
  setLoadingOlderMessages: (v) => set({ loadingOlderMessages: v }),
  setPagination: (hasMore, cursor) =>
    set({ hasMoreMessages: hasMore, nextCursor: cursor }),
  setTypingUser: (userId) => set({ typingUser: userId }),
  setIsTyping: (v) => set({ isTyping: v }),
  setPreviewFile: (file) => set({ previewFile: file }),
  setFileToSend: (file) => set({ fileToSend: file }),
  clearSelectedChat: () =>
    set({
      selectedChat: null,
      messages: [],
      hasMoreMessages: true,
      nextCursor: null,
      typingUser: null,
      isTyping: false,
      previewFile: null,
      fileToSend: null,
    }),
}))
