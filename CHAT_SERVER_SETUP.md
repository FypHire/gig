# Chat Server Connection Setup

This guide explains how to connect the Next.js frontend to the separate chat-server.

## Architecture

- **Frontend (gig/)**: Next.js application running on port 3000
- **Chat Server (chat-server/)**: Separate Socket.IO server running on port 4000

## Setup Instructions

### 1. Chat Server Setup

Navigate to the `chat-server` directory and set it up:

```bash
cd chat-server
npm install
```

Create a `.env` file in the `chat-server` directory:

```env
MONGODB_URI=your_mongodb_connection_string
CHAT_SERVER_PORT=4000
NEXT_PUBLIC_URL=http://localhost:3000
```

For production, update `NEXT_PUBLIC_URL` to your production frontend URL:
```env
NEXT_PUBLIC_URL=https://your-production-domain.com
```

Start the chat server:
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

### 2. Frontend Configuration

The frontend is already configured to connect to the chat server via the `NEXT_PUBLIC_SOCKET_URL` environment variable.

Add to your `.env` file in the `gig` directory:

```env
# Socket.IO Chat Server URL
NEXT_PUBLIC_SOCKET_URL=http://localhost:4000
```

For production, update to your production chat server URL:
```env
NEXT_PUBLIC_SOCKET_URL=https://your-chat-server-domain.com
```

### 3. How It Works

The frontend uses Socket.IO client to connect to the chat server:

- **Connection**: Automatically connects when components using chat are loaded
- **Reconnection**: Automatically reconnects if connection is lost
- **Events**: Listens for real-time messages, typing indicators, etc.

The socket connection is managed in:
- `gig/app/utils/socket.ts` - Client-side socket utility
- `gig/lib/socket.ts` - Server-side socket utility (if needed)
- `gig/app/components/SocketProvider.tsx` - React context provider

### 4. Production Deployment

#### Option A: Same Domain (Recommended)
If deploying both on the same domain:
- Frontend: `https://yourdomain.com`
- Chat Server: `https://yourdomain.com:4000` or use a reverse proxy

Set environment variables:
```env
# Frontend .env
NEXT_PUBLIC_SOCKET_URL=https://yourdomain.com:4000

# Chat Server .env
NEXT_PUBLIC_URL=https://yourdomain.com
```

#### Option B: Separate Domains
If deploying on separate domains:
```env
# Frontend .env
NEXT_PUBLIC_SOCKET_URL=https://chat.yourdomain.com

# Chat Server .env
NEXT_PUBLIC_URL=https://yourdomain.com
```

Make sure CORS is properly configured in `chat-server/server.js` to allow your frontend domain.

### 5. Verifying Connection

1. Start the chat server:
   ```bash
   cd chat-server
   npm start
   ```
   You should see: `🚀 Socket.IO chat server listening on port 4000`

2. Start the frontend:
   ```bash
   cd gig
   npm run dev
   ```

3. Open the browser console and navigate to the chat page. You should see:
   ```
   ✅ Socket connected: [socket-id]
   ```

4. Test the health endpoint:
   ```bash
   curl http://localhost:4000/health
   ```
   Should return: `{"status":"ok","timestamp":"..."}`

## Troubleshooting

### Connection Issues

1. **Check if chat server is running**:
   ```bash
   curl http://localhost:4000/health
   ```

2. **Verify environment variables**:
   - Frontend: `NEXT_PUBLIC_SOCKET_URL` should point to chat server
   - Chat Server: `NEXT_PUBLIC_URL` should match frontend URL

3. **Check CORS settings**:
   - In `chat-server/server.js`, ensure CORS allows your frontend origin

4. **Check browser console**:
   - Look for connection errors or CORS errors

### Build Errors

If you see build errors related to dynamic routes, ensure all API routes that use `searchParams` or `request.url` have:
```typescript
export const dynamic = 'force-dynamic'
```

## API Endpoints

The chat server provides these REST endpoints:

- `GET /messages/:roomId` - Get messages for a room (with pagination)
- `POST /messages/:roomId/read` - Mark messages as read
- `GET /health` - Health check

## Socket.IO Events

### Client → Server
- `join_room` - Join a chat room
- `leave_room` - Leave a chat room
- `send_message` - Send a message
- `typing` - Send typing indicator
- `mark_read` - Mark messages as read

### Server → Client
- `receive_message` - Receive a new message
- `typing` - Receive typing indicator
- `messages_read` - Notify that messages were read
- `user_joined` - Notify that a user joined the room

## Notes

- The chat server uses the same MongoDB database as the frontend
- Messages are stored in a `Message` collection
- The chat server handles all real-time communication
- The frontend API routes (`/api/chat/rooms`) are still used for fetching chat lists and initial data

