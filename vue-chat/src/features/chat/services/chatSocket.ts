import { io, type Socket } from 'socket.io-client'

const baseUrl = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000').replace(/\/$/, '')
const namespace = '/chat'

let socket: Socket | null = null

export const getChatSocket = (userId: string) => {
  if (!socket) {
    socket = io(`${baseUrl}${namespace}`, {
      auth: { userId },
    })
    return socket
  }

  socket.auth = { userId }
  if (socket.disconnected) {
    socket.connect()
  }

  return socket
}

export const resetChatSocket = () => {
  if (socket) {
    socket.disconnect()
    socket = null
  }
}
