'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { Socket } from 'socket.io-client'
import { getSocket, disconnectSocket } from '@/lib/socket'

type SocketContextType = {
  socket: Socket | null
  isConnected: boolean
}

const SocketContext = createContext<SocketContextType>({ 
  socket: null,
  isConnected: false
})

export const useSocket = () => {
  const context = useContext(SocketContext)
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider')
  }
  return context
}

export default function SocketProvider({ children }: { children: ReactNode }) {
  const [socket, setSocket] = useState<Socket | null>(null)
  const [isConnected, setIsConnected] = useState(false)

  useEffect(() => {
    const s = getSocket()
    setSocket(s)

    const onConnect = () => {
      console.log('✅ Socket.IO connected in provider, ID:', s.id)
      setIsConnected(true)
    }

    const onDisconnect = (reason: string) => {
      console.log('❌ Socket.IO disconnected in provider, reason:', reason)
      setIsConnected(false)
    }

    const onConnectError = (error: Error) => {
      console.error('❌ Socket.IO connection error in provider:', error)
      setIsConnected(false)
    }

    s.on('connect', onConnect)
    s.on('disconnect', onDisconnect)
    s.on('connect_error', onConnectError)

    // Set initial connection state
    const initialConnected = s.connected
    console.log('🔌 Initial socket connection state:', initialConnected, 'ID:', s.id)
    setIsConnected(initialConnected)

    return () => {
      s.off('connect', onConnect)
      s.off('disconnect', onDisconnect)
      s.off('connect_error', onConnectError)
      // Don't disconnect here - keep connection alive across route changes
      // Only disconnect on unmount if needed
    }
  }, [])

  return (
    <SocketContext.Provider value={{ socket, isConnected }}>
      {children}
    </SocketContext.Provider>
  )
}

